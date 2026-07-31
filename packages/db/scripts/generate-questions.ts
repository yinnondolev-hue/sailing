import Anthropic from '@anthropic-ai/sdk'
import { PrismaClient } from '@prisma/client'
import { questionChecksum } from '../src/checksum'
import { matchDiagram } from './lib/diagram-match'
import { generateBatch, isNearDuplicate, validateIndependently, validateSchema } from './lib/pipeline'

const prisma = new PrismaClient()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY is not set. Add it to apps/web/.env.local')
    process.exit(1)
  }

  const args = process.argv.slice(2)
  const categoryArg = args.find((a) => a.startsWith('--category='))?.split('=')[1]
  const difficultyArg = args.find((a) => a.startsWith('--difficulty='))?.split('=')[1]
  const countArg = parseInt(args.find((a) => a.startsWith('--count='))?.split('=')[1] ?? '10', 10)

  const categories = categoryArg ? [categoryArg] : ['rules_of_road', 'basic_navigation', 'safety_basics', 'weather_basics']
  const difficulties = difficultyArg ? [difficultyArg] : ['deckhand', 'day_skipper']

  console.log(`\nGenerating questions for: ${categories.join(', ')}`)
  console.log(`Difficulties: ${difficulties.join(', ')}`)
  console.log(`Batch size: ${countArg} per category/difficulty combo\n`)

  let totalPublished = 0
  let totalQuarantined = 0
  let totalSkipped = 0
  let totalErrors = 0

  for (const category of categories) {
    for (const difficulty of difficulties) {
      process.stdout.write(`  ${category} / ${difficulty} ... `)

      try {
        const existingRows = await prisma.question.findMany({
          where: { category: category as any },
          select: { text: true },
          take: 300,
        })
        const existingTexts = existingRows.map((r) => r.text)

        const questions = await generateBatch(anthropic, category, difficulty, countArg, existingTexts)

        for (const q of questions) {
          const schemaErrors = validateSchema(q)
          let validatedBy: string
          let validatorNotes: string | null = null

          if (schemaErrors.length > 0) {
            validatedBy = 'ai_draft'
            validatorNotes = `Schema check failed: ${schemaErrors.join('; ')}`
          } else if (isNearDuplicate(q.text, existingTexts)) {
            validatedBy = 'ai_draft'
            validatorNotes = 'Flagged as a near-duplicate of an existing question in this category.'
          } else {
            const verdict = await validateIndependently(anthropic, category, q)
            if (verdict.agrees && !verdict.ambiguous) {
              validatedBy = 'validated'
            } else {
              validatedBy = 'ai_draft'
              validatorNotes = verdict.agrees
                ? `Validator flagged ambiguity (confidence: ${verdict.confidence}): ${verdict.reasoning}`
                : `Validator independently chose a different answer (confidence: ${verdict.confidence}): ${verdict.reasoning}`
            }
          }

          const optionTexts = (q.options ?? []).map((o) => o?.text ?? '')
          const cs = questionChecksum(q.text, optionTexts, q.correctIndex)
          const diagram = matchDiagram(q.text)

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
            if (validatedBy === 'validated') totalPublished++
            else totalQuarantined++
            process.stdout.write(validatedBy === 'validated' ? '.' : 'q')
          } catch (err: any) {
            if (err?.code === 'P2002') {
              totalSkipped++
              process.stdout.write('s')
            } else {
              totalErrors++
              process.stdout.write('!')
              console.error(`\n    Insert error: ${err?.message ?? err}`)
            }
          }

          existingTexts.push(q.text)
        }
        process.stdout.write('\n')
      } catch (err) {
        console.error(`\n    Failed: ${err instanceof Error ? err.message : String(err)}`)
        totalErrors += countArg
      }
    }
  }

  console.log(`\nDone!`)
  console.log(`  Published (validated):   ${totalPublished}`)
  console.log(`  Quarantined (ai_draft):  ${totalQuarantined}`)
  console.log(`  Skipped (duplicate):     ${totalSkipped}`)
  console.log(`  Errors:                  ${totalErrors}`)
  console.log(`\nReview quarantined questions at: http://localhost:3000/admin/questions`)
  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
