import { PrismaClient } from '@prisma/client'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()

// A row below this many answers is dropped before export — grouping this small
// risks identifying the handful of specific players behind it. 25 is a starting
// point, not a fixed rule; raise it if a bucket is naturally small (e.g. a niche
// premium category) and could still be traced back to a known small group.
const DEFAULT_MIN_GROUP_SIZE = 25

interface AggregateRow {
  category: string
  difficulty: string
  week: Date
  total_answers: bigint
  correct_answers: bigint
}

async function main() {
  const args = process.argv.slice(2)
  const minGroupSize = parseInt(
    args.find((a) => a.startsWith('--min-group='))?.split('=')[1] ?? String(DEFAULT_MIN_GROUP_SIZE),
    10,
  )
  const outArg = args.find((a) => a.startsWith('--out='))?.split('=')[1]

  // No player_id, username, or exact timestamp in this query on purpose —
  // date_trunc('week', ...) collapses every answer's time down to the Monday
  // of that week, so no single answer's row is individually traceable.
  const rows = await prisma.$queryRaw<AggregateRow[]>`
    SELECT
      a.category::text AS category,
      q.difficulty::text AS difficulty,
      date_trunc('week', a.created_at) AS week,
      count(*)::bigint AS total_answers,
      sum(CASE WHEN a.correct THEN 1 ELSE 0 END)::bigint AS correct_answers
    FROM answers a
    JOIN questions q ON q.id = a.question_id
    GROUP BY a.category, q.difficulty, week
    ORDER BY week, a.category, q.difficulty
  `

  const kept: Record<string, unknown>[] = []
  let droppedRows = 0
  let droppedAnswers = 0

  for (const r of rows) {
    const total = Number(r.total_answers)
    if (total < minGroupSize) {
      droppedRows++
      droppedAnswers += total
      continue
    }
    kept.push({
      category: r.category,
      difficulty: r.difficulty,
      week: r.week.toISOString().slice(0, 10),
      total_answers: total,
      correct_answers: Number(r.correct_answers),
      correct_rate: Number((Number(r.correct_answers) / total).toFixed(3)),
    })
  }

  const outPath = outArg ?? path.join(process.cwd(), `aggregate-report-${new Date().toISOString().slice(0, 10)}.json`)
  writeFileSync(outPath, JSON.stringify(kept, null, 2))

  console.log(`Wrote ${kept.length} rows to ${outPath}`)
  console.log(`Dropped ${droppedRows} rows (${droppedAnswers} answers) — below the ${minGroupSize}-answer minimum group size`)
  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
