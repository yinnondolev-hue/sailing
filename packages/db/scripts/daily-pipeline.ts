import Anthropic from '@anthropic-ai/sdk'
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import { questionChecksum } from '../src/checksum'
import { matchDiagram } from './lib/diagram-match'
import {
  generateBatch,
  isNearDuplicate,
  validateIndependently,
  validateSchema,
  type GeneratedQuestion,
} from './lib/pipeline'

const prisma = new PrismaClient()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const CATEGORIES = [
  'rules_of_road',
  'basic_navigation',
  'safety_basics',
  'weather_basics',
  'coastal_navigation',
  'engine_maintenance',
  'advanced_weather',
  'passage_planning',
  'emergency_procedures',
  'celestial_navigation',
  'heavy_weather_tactics',
  'ocean_racing',
]

const DIFFICULTIES = ['deckhand', 'day_skipper', 'coastal_skipper', 'ocean_master']

const BATCH_SIZE = 8 // questions requested per Claude generate call

type Combo = { category: string; difficulty: string; count: number }
type ComboTarget = Combo & { target: number }

async function pickCombos(totalCount: number, backfill: boolean): Promise<ComboTarget[]> {
  const grouped = await prisma.question.groupBy({
    by: ['category', 'difficulty'],
    _count: { _all: true },
  })
  const countMap = new Map<string, number>()
  for (const g of grouped) countMap.set(`${g.category}:${g.difficulty}`, g._count._all)

  const allCombos: Combo[] = []
  for (const category of CATEGORIES) {
    for (const difficulty of DIFFICULTIES) {
      allCombos.push({ category, difficulty, count: countMap.get(`${category}:${difficulty}`) ?? 0 })
    }
  }
  allCombos.sort((a, b) => a.count - b.count) // thinnest first

  if (backfill) {
    const base = Math.floor(totalCount / allCombos.length)
    let remainder = totalCount - base * allCombos.length
    return allCombos
      .map((c, i) => ({ ...c, target: base + (i < remainder ? 1 : 0) }))
      .filter((c) => c.target > 0)
  }

  const numCombos = Math.min(5, allCombos.length)
  const chosen = allCombos.slice(0, numCombos)
  const base = Math.floor(totalCount / numCombos)
  let remainder = totalCount - base * numCombos
  return chosen.map((c, i) => ({ ...c, target: base + (i < remainder ? 1 : 0) })).filter((c) => c.target > 0)
}

type Digest = {
  published: number
  quarantined: number
  skippedDuplicate: number
  errors: number
  diagramMatched: number
  quarantineReasons: Record<string, number>
  byCombo: Record<string, { published: number; quarantined: number }>
}

function newDigest(): Digest {
  return {
    published: 0,
    quarantined: 0,
    skippedDuplicate: 0,
    errors: 0,
    diagramMatched: 0,
    quarantineReasons: {},
    byCombo: {},
  }
}

async function processQuestion(
  q: GeneratedQuestion,
  category: string,
  difficulty: string,
  existingTexts: string[],
  dryRun: boolean,
  digest: Digest,
) {
  const comboKey = `${category} / ${difficulty}`
  digest.byCombo[comboKey] ??= { published: 0, quarantined: 0 }

  const schemaErrors = validateSchema(q)
  let validatedBy: string
  let validatorNotes: string | null = null
  let reasonCode = ''

  if (schemaErrors.length > 0) {
    validatedBy = 'ai_draft'
    validatorNotes = `Schema check failed: ${schemaErrors.join('; ')}`
    reasonCode = 'schema check failed'
  } else if (isNearDuplicate(q.text, existingTexts)) {
    validatedBy = 'ai_draft'
    validatorNotes = 'Flagged as a near-duplicate of an existing question in this category.'
    reasonCode = 'near-duplicate'
  } else {
    const verdict = await validateIndependently(anthropic, category, q)
    if (verdict.agrees && !verdict.ambiguous) {
      validatedBy = 'validated'
    } else {
      validatedBy = 'ai_draft'
      validatorNotes = verdict.agrees
        ? `Validator flagged ambiguity (confidence: ${verdict.confidence}): ${verdict.reasoning}`
        : `Validator independently chose a different answer (confidence: ${verdict.confidence}): ${verdict.reasoning}`
      reasonCode = verdict.agrees ? 'validator flagged ambiguity' : 'validator disagreed on answer'
    }
  }

  const optionTexts = (q.options ?? []).map((o) => o?.text ?? '')
  const cs = questionChecksum(q.text, optionTexts, q.correctIndex)
  const diagram = matchDiagram(q.text)
  if (diagram) digest.diagramMatched++

  if (validatedBy === 'validated') {
    digest.published++
    digest.byCombo[comboKey].published++
  } else {
    digest.quarantined++
    digest.byCombo[comboKey].quarantined++
    digest.quarantineReasons[reasonCode] = (digest.quarantineReasons[reasonCode] ?? 0) + 1
  }

  if (dryRun) return

  try {
    await prisma.question.create({
      data: {
        text: q.text,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: difficulty as any,
        category: category as any,
        isPremium: false,
        diagram,
        validatedBy,
        validatorNotes,
        sourceChecksum: cs,
      },
    })
  } catch (err: any) {
    if (err?.code === 'P2002') {
      digest.skippedDuplicate++
      if (validatedBy === 'validated') digest.published--
      else digest.quarantined--
    } else {
      digest.errors++
      console.error(`    Insert error: ${err?.message ?? err}`)
    }
  }
}

function renderDigestMarkdown(digest: Digest, dryRun: boolean): string {
  const lines: string[] = []
  lines.push(`## Nautiq daily question generation${dryRun ? ' (dry run)' : ''}`)
  lines.push('')
  lines.push(`- **Published**: ${digest.published}`)
  lines.push(`- **Quarantined for review**: ${digest.quarantined}`)
  lines.push(`- **Skipped (exact duplicate)**: ${digest.skippedDuplicate}`)
  lines.push(`- **Errors**: ${digest.errors}`)
  const totalAttempted = digest.published + digest.quarantined
  lines.push(
    `- **Diagram match rate**: ${totalAttempted ? Math.round((digest.diagramMatched / totalAttempted) * 100) : 0}%`,
  )
  lines.push('')
  if (Object.keys(digest.quarantineReasons).length > 0) {
    lines.push('### Quarantine reasons')
    for (const [reason, count] of Object.entries(digest.quarantineReasons)) {
      lines.push(`- ${reason}: ${count}`)
    }
    lines.push('')
  }
  lines.push('### By category / difficulty')
  lines.push('| Combo | Published | Quarantined |')
  lines.push('|---|---|---|')
  for (const [combo, stats] of Object.entries(digest.byCombo)) {
    lines.push(`| ${combo} | ${stats.published} | ${stats.quarantined} |`)
  }
  if (digest.quarantined > 0) {
    lines.push('')
    lines.push(`Review quarantined questions at \`/admin/questions\` (Pending review tab).`)
  }
  return lines.join('\n')
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY is not set. Add it to apps/web/.env.local')
    process.exit(1)
  }

  const args = process.argv.slice(2)
  const totalCount = parseInt(args.find((a) => a.startsWith('--count='))?.split('=')[1] ?? '50', 10)
  const dryRun = args.includes('--dry-run')
  const backfill = args.includes('--backfill')

  const combos = await pickCombos(totalCount, backfill)

  console.log(`\nNautiq daily pipeline${dryRun ? ' (DRY RUN — no writes)' : ''}${backfill ? ' [backfill mode]' : ''}`)
  console.log(`Target: ${totalCount} questions across ${combos.length} category/difficulty combos\n`)

  const digest = newDigest()

  for (const combo of combos) {
    process.stdout.write(`  ${combo.category} / ${combo.difficulty} (target ${combo.target}, currently ${combo.count}) ... `)

    const existingRows = await prisma.question.findMany({
      where: { category: combo.category as any },
      select: { text: true },
      take: 300,
    })
    const existingTexts = existingRows.map((r) => r.text)

    let generated: GeneratedQuestion[] = []
    try {
      const batches = Math.ceil(combo.target / BATCH_SIZE)
      for (let i = 0; i < batches; i++) {
        const n = Math.min(BATCH_SIZE, combo.target - generated.length)
        if (n <= 0) break
        const batch = await generateBatch(anthropic, combo.category, combo.difficulty, n, existingTexts)
        generated = generated.concat(batch)
      }
    } catch (err) {
      console.error(`\n    Generation failed: ${err instanceof Error ? err.message : String(err)}`)
      digest.errors += combo.target
      continue
    }

    for (const q of generated) {
      try {
        await processQuestion(q, combo.category, combo.difficulty, existingTexts, dryRun, digest)
        process.stdout.write('.')
      } catch (err) {
        digest.errors++
        process.stdout.write('!')
        console.error(`\n    Question processing error: ${err instanceof Error ? err.message : String(err)}`)
      }
      existingTexts.push(q.text) // avoid duplicates within the same run
    }
    process.stdout.write('\n')
  }

  const markdown = renderDigestMarkdown(digest, dryRun)
  console.log(`\n${markdown}\n`)

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${markdown}\n`)
  }

  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
