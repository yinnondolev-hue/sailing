import Anthropic from '@anthropic-ai/sdk'
import fs from 'node:fs'
import path from 'node:path'
import { REFERENCE_FILES, pickSubtopics } from './subtopics'

export const CATEGORY_PROMPTS: Record<string, string> = {
  rules_of_road: 'COLREGS — International Regulations for Preventing Collisions at Sea (right of way, lights, shapes, sound signals, Rule numbers)',
  basic_navigation: 'Basic maritime navigation: chart reading, compass, buoyage systems (IALA A and B), distance-speed-time, variation and deviation',
  safety_basics: 'Maritime safety: life-saving equipment, distress signals, MAYDAY calls, EPIRBs, flares, life rafts, life jackets',
  weather_basics: 'Marine meteorology: Beaufort scale, reading weather forecasts, sea breezes, fronts, barometric pressure trends',
  coastal_navigation: 'Coastal navigation: tides (springs/neaps, HW/LW), pilotage, transits, bearings, dead reckoning, GPS waypoints',
  engine_maintenance: 'Marine diesel engine maintenance: cooling systems, fuel systems, impeller, zincs, troubleshooting overheating and no-start',
  advanced_weather: 'Advanced marine weather: tropical cyclones, frontal systems, weather routing, grib files, synoptic charts',
  passage_planning: 'Offshore passage planning: waypoints, routing, watch systems, provisioning, customs and immigration, fuel planning',
  emergency_procedures: 'Maritime emergency procedures: man overboard recovery (Quick Stop, Williamson Turn), fire fighting, flooding, Mayday relay, medical',
  celestial_navigation: 'Celestial navigation: sun sights, noon latitude, star sights, reduction tables, the nautical almanac, fix plotting',
  heavy_weather_tactics: 'Heavy weather sailing: heaving to, lying ahull, running before, storm trysail, sea anchors and drogues, wave theory',
  ocean_racing: 'Ocean racing: IRC and ORC rating systems, handicap calculations, weather routing strategy, sail trim for VMG, watch systems',
}

export const DIFFICULTY_CONTEXT: Record<string, string> = {
  deckhand: 'beginner level — questions a first-year sailor or RYA Day Skipper theory student should know',
  day_skipper: 'intermediate level — questions for someone with coastal cruising experience preparing for Yachtmaster Coastal theory',
  coastal_skipper: 'advanced level — questions testing offshore passage-making knowledge, Yachtmaster Offshore standard',
  ocean_master: 'expert level — questions at Yachtmaster Ocean / professional mariner standard, including celestial navigation and offshore routing',
}

export type GeneratedQuestion = {
  text: string
  options: { id: number; text: string }[]
  correctIndex: number
  explanation: string
}

const REFERENCE_DIR = path.join(__dirname, '..', 'reference')

export function loadReference(category: string): string {
  const files = REFERENCE_FILES[category] ?? []
  return files
    .map((f) => {
      try {
        return fs.readFileSync(path.join(REFERENCE_DIR, `${f}.md`), 'utf-8')
      } catch {
        return ''
      }
    })
    .filter(Boolean)
    .join('\n\n')
}

export async function generateBatch(
  anthropic: Anthropic,
  category: string,
  difficulty: string,
  count: number,
  existingTexts: string[],
): Promise<GeneratedQuestion[]> {
  const reference = loadReference(category)
  const focusSubtopics = pickSubtopics(category, existingTexts, 3)

  const prompt = `You are an expert maritime training instructor and author of sailing certification courses.

Generate ${count} multiple-choice trivia questions about: ${CATEGORY_PROMPTS[category] ?? category}.
Difficulty: ${difficulty} — ${DIFFICULTY_CONTEXT[difficulty] ?? difficulty}.

${reference ? `Ground your questions and explanations in these reference facts — do not contradict them:\n${reference}\n` : ''}
${focusSubtopics.length ? `This category already has good coverage of the obvious basics. Favor these under-covered angles where they fit the difficulty level: ${focusSubtopics.join('; ')}.\n` : ''}
Return ONLY a valid JSON array with no other text, no markdown code fences. Each element must be:
{
  "text": "The question text ending with a question mark",
  "options": [
    {"id": 0, "text": "First option"},
    {"id": 1, "text": "Second option"},
    {"id": 2, "text": "Third option"},
    {"id": 3, "text": "Fourth option"}
  ],
  "correctIndex": 2,
  "explanation": "A clear 1-2 sentence explanation of why the correct answer is right, citing specific rules, regulations, or standards where relevant."
}

Requirements:
- Exactly 4 options per question, ids 0–3
- correctIndex is the 0-based index of the correct option
- Questions must be factually accurate and based on official maritime regulations, RYA/USCG/IMO standards
- Wrong options must be plausible but clearly wrong to a knowledgeable sailor — not silly or obviously absurd
- Only one option may be defensibly correct — avoid wording where two options could both be argued as right
- No double-negatives or trick wording — a knowledgeable sailor reading once should not be confused about what's being asked
- Each question must be distinct from the others in this batch, and from this list of questions the bank already has for this category (don't repeat these facts):
${existingTexts.slice(0, 40).map((t) => `  - ${t}`).join('\n') || '  (none yet)'}
- For COLREGS questions, cite the Rule number in the explanation
- No trick questions — test genuine maritime knowledge`

  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 8000,
    messages: [{ role: 'user', content: prompt }],
  })

  // claude-sonnet-5 returns an extended-thinking block before the text block,
  // so the text content is not necessarily content[0] — find it explicitly.
  const raw = message.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text ?? ''
  const stripped = raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim()

  let parsed: unknown
  try {
    parsed = JSON.parse(stripped)
  } catch {
    const match = stripped.match(/\[[\s\S]*\]/)
    if (match) parsed = JSON.parse(match[0])
    else throw new Error(`JSON parse failed. Response started with: ${raw.slice(0, 200)}`)
  }

  const arr = Array.isArray(parsed) ? parsed : (parsed as any)?.questions
  if (!Array.isArray(arr)) throw new Error('Response was not an array')

  return arr.map((q: any) => ({ ...q, correctIndex: Number(q.correctIndex) })) as GeneratedQuestion[]
}

/** Deterministic, no-API-call schema checks. Catches malformed model output. */
export function validateSchema(q: GeneratedQuestion): string[] {
  const errors: string[] = []
  if (!q.text || q.text.trim().length < 10) errors.push('question text missing or too short')
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    errors.push('must have exactly 4 options')
  } else {
    const texts = q.options.map((o) => (o?.text ?? '').trim().toLowerCase())
    if (texts.some((t) => t.length === 0)) errors.push('an option has empty text')
    if (new Set(texts).size !== texts.length) errors.push('duplicate option text')
  }
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) {
    errors.push('correctIndex out of range 0-3')
  }
  if (!q.explanation || q.explanation.trim().length < 10) errors.push('explanation missing or too short')
  return errors
}

function wordSet(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 3),
  )
}

/** Word-overlap heuristic to catch reworded near-duplicates that would produce a different checksum. */
export function isNearDuplicate(text: string, existingTexts: string[], threshold = 0.6): boolean {
  const a = wordSet(text)
  if (a.size === 0) return false
  for (const existing of existingTexts) {
    const b = wordSet(existing)
    if (b.size === 0) continue
    const intersectionSize = [...a].filter((w) => b.has(w)).length
    const unionSize = new Set([...a, ...b]).size
    if (unionSize > 0 && intersectionSize / unionSize >= threshold) return true
  }
  return false
}

export type IndependentValidation = {
  agrees: boolean
  validatorIndex: number
  ambiguous: boolean
  confidence: 'high' | 'medium' | 'low'
  reasoning: string
}

/**
 * Independent second opinion: shown the question and options WITHOUT the
 * generator's claimed correctIndex, asked to solve it blind. Comparing its
 * answer against the generator's is a real check, not the model grading its
 * own work.
 */
export async function validateIndependently(
  anthropic: Anthropic,
  category: string,
  q: GeneratedQuestion,
): Promise<IndependentValidation> {
  const reference = loadReference(category)
  const letters = ['A', 'B', 'C', 'D']

  const prompt = `You are an independent, skeptical maritime examiner reviewing a trivia question for factual correctness and clarity. You have NOT been told which answer the question's author intended — work it out yourself from the reference facts and your own knowledge.

${reference ? `Reference facts (treat as ground truth where relevant):\n${reference}\n` : ''}
Question: ${q.text}
A. ${q.options[0]?.text}
B. ${q.options[1]?.text}
C. ${q.options[2]?.text}
D. ${q.options[3]?.text}

Respond with ONLY JSON, no other text:
{
  "correctLetter": "A" | "B" | "C" | "D",
  "confidence": "high" | "medium" | "low",
  "ambiguous": true or false,
  "reasoning": "1-2 sentences"
}

Set "ambiguous": true if more than one option could reasonably be defended as correct, or if the question wording is confusing. Set "confidence" to "high" only if you are certain.`

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 1000,
    // claude-sonnet-5 defaults to adaptive extended thinking, which can
    // silently consume the entire max_tokens budget on redacted thinking
    // and never emit the JSON answer (stop_reason: 'max_tokens', empty text).
    // This is a bounded classification task, not open-ended reasoning, so
    // thinking is switched off for predictable, cheap output.
    thinking: { type: 'disabled' },
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = message.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text ?? ''

  try {
    const stripped = raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim()
    const match = stripped.match(/\{[\s\S]*\}/)
    const parsed = JSON.parse(match ? match[0] : stripped)

    const validatorIndex = letters.indexOf(String(parsed.correctLetter).toUpperCase())
    const confidence: 'high' | 'medium' | 'low' = ['high', 'medium', 'low'].includes(parsed.confidence)
      ? parsed.confidence
      : 'low'
    const ambiguous = Boolean(parsed.ambiguous) || confidence !== 'high'

    return {
      agrees: validatorIndex === q.correctIndex,
      validatorIndex,
      ambiguous,
      confidence,
      reasoning: String(parsed.reasoning ?? ''),
    }
  } catch {
    // A malformed/truncated validator response should quarantine the question
    // for human review, not crash the whole batch.
    return {
      agrees: false,
      validatorIndex: -1,
      ambiguous: true,
      confidence: 'low',
      reasoning: `Validator response could not be parsed: ${raw.slice(0, 200)}`,
    }
  }
}
