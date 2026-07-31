import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Expected correct-rate range per difficulty label, based on the tier's intended
// audience (deckhand = beginner ... ocean_master = expert). A question whose real
// correct_rate falls outside its tier's band is either mislabeled or badly worded.
const EXPECTED_RATE_BAND: Record<string, [number, number]> = {
  deckhand: [0.75, 0.95],
  day_skipper: [0.6, 0.85],
  coastal_skipper: [0.45, 0.7],
  ocean_master: [0.3, 0.55],
}

async function main() {
  const args = process.argv.slice(2)
  const minSample = parseInt(args.find((a) => a.startsWith('--min='))?.split('=')[1] ?? '20', 10)

  const grouped = await prisma.answer.groupBy({
    by: ['questionId', 'correct'],
    _count: { _all: true },
  })

  const statsByQuestion = new Map<string, { total: number; correct: number }>()
  for (const row of grouped) {
    const entry = statsByQuestion.get(row.questionId) ?? { total: 0, correct: 0 }
    entry.total += row._count._all
    if (row.correct) entry.correct += row._count._all
    statsByQuestion.set(row.questionId, entry)
  }

  const questions = await prisma.question.findMany({
    select: { id: true, text: true, difficulty: true, category: true },
  })

  const belowSample: string[] = []
  const flagged: { text: string; difficulty: string; category: string; total: number; rate: string; band: string }[] = []
  const ok: { text: string; difficulty: string; total: number; rate: string }[] = []

  for (const q of questions) {
    const stat = statsByQuestion.get(q.id)
    if (!stat || stat.total < minSample) {
      belowSample.push(`  [${stat?.total ?? 0}/${minSample}] ${q.text.slice(0, 70)}`)
      continue
    }

    const rate = stat.correct / stat.total
    const band = EXPECTED_RATE_BAND[q.difficulty]
    const rateStr = `${(rate * 100).toFixed(0)}%`

    if (band && (rate < band[0] || rate > band[1])) {
      flagged.push({
        text: q.text.slice(0, 70),
        difficulty: q.difficulty,
        category: q.category,
        total: stat.total,
        rate: rateStr,
        band: `${(band[0] * 100).toFixed(0)}-${(band[1] * 100).toFixed(0)}%`,
      })
    } else {
      ok.push({ text: q.text.slice(0, 70), difficulty: q.difficulty, total: stat.total, rate: rateStr })
    }
  }

  console.log(`\nQuestions with < ${minSample} answers (not enough data to judge yet): ${belowSample.length}`)
  if (belowSample.length && belowSample.length <= 20) belowSample.forEach((l) => console.log(l))

  console.log(`\nFLAGGED — real correct-rate doesn't match the difficulty label (${flagged.length}):`)
  if (flagged.length === 0) console.log('  none')
  for (const f of flagged) {
    console.log(`  [${f.difficulty}, expected ${f.band}] got ${f.rate} over ${f.total} answers — ${f.text}`)
  }

  console.log(`\nOK — correct-rate matches the difficulty label (${ok.length}):`)
  for (const o of ok) {
    console.log(`  [${o.difficulty}] ${o.rate} over ${o.total} answers — ${o.text}`)
  }

  console.log(`\nSummary: ${ok.length} ok, ${flagged.length} flagged, ${belowSample.length} awaiting more data.`)
  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
