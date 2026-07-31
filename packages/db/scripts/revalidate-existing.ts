import Anthropic from '@anthropic-ai/sdk'
import { PrismaClient } from '@prisma/client'
import { matchDiagram } from './lib/diagram-match'
import { validateIndependently, validateSchema } from './lib/pipeline'

const prisma = new PrismaClient()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Retroactively runs the independent-validator gate against questions that
// were bulk-approved by the old approve-all-drafts.ts (a blanket
// validatedBy: 'ai_draft' -> 'validated' flip with zero content checking).
// Anything the validator disagrees with or flags moves to quarantine
// (ai_draft) for human review in /admin/questions; everything else is left
// untouched and stays live.
async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY is not set. Add it to apps/web/.env.local')
    process.exit(1)
  }

  const args = process.argv.slice(2)
  const cutoff = args.find((a) => a.startsWith('--before='))?.split('=')[1] ?? '2026-07-29T00:00:00.000Z'

  const rows = await prisma.question.findMany({
    where: { validatedBy: 'validated', createdAt: { lt: new Date(cutoff) } },
    orderBy: { createdAt: 'asc' },
  })

  console.log(`\nRe-validating ${rows.length} previously bulk-approved questions (created before ${cutoff})\n`)

  let kept = 0
  let quarantined = 0
  let diagramsFilled = 0
  let errors = 0

  for (const row of rows) {
    process.stdout.write(`  [${row.category}/${row.difficulty}] ${row.text.slice(0, 50)}... `)

    try {
      const q = {
        text: row.text,
        options: row.options as { id: number; text: string }[],
        correctIndex: row.correctIndex,
        explanation: row.explanation,
      }

      const schemaErrors = validateSchema(q)
      let shouldQuarantine = false
      let notes: string | null = null

      if (schemaErrors.length > 0) {
        shouldQuarantine = true
        notes = `Schema check failed on re-validation: ${schemaErrors.join('; ')}`
      } else {
        const verdict = await validateIndependently(anthropic, row.category, q)
        if (!verdict.agrees || verdict.ambiguous) {
          shouldQuarantine = true
          notes = verdict.agrees
            ? `Retroactive validator flagged ambiguity (confidence: ${verdict.confidence}): ${verdict.reasoning}`
            : `Retroactive validator independently chose a different answer (confidence: ${verdict.confidence}): ${verdict.reasoning}`
        }
      }

      const diagram = row.diagram ?? matchDiagram(row.text)
      if (!row.diagram && diagram) diagramsFilled++

      if (shouldQuarantine) {
        await prisma.question.update({
          where: { id: row.id },
          data: { validatedBy: 'ai_draft', validatorNotes: notes, diagram },
        })
        quarantined++
        process.stdout.write('QUARANTINED\n')
      } else {
        if (diagram !== row.diagram) {
          await prisma.question.update({ where: { id: row.id }, data: { diagram } })
        }
        kept++
        process.stdout.write('ok\n')
      }
    } catch (err) {
      errors++
      process.stdout.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`)
    }
  }

  console.log(`\nDone.`)
  console.log(`  Kept live:              ${kept}`)
  console.log(`  Quarantined for review: ${quarantined}`)
  console.log(`  Diagrams backfilled:    ${diagramsFilled}`)
  console.log(`  Errors:                 ${errors}`)
  if (quarantined > 0) console.log(`\nReview quarantined questions at: http://localhost:3000/admin/questions`)

  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
