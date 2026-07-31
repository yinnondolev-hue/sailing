import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const result = await prisma.question.updateMany({
    where: { validatedBy: 'ai_draft' },
    data: { validatedBy: 'validated' },
  })
  console.log(`\nApproved ${result.count} questions. They are now live in the game.\n`)
  await prisma.$disconnect()
}

main().catch(async (err) => {
  console.error(err)
  await prisma.$disconnect()
  process.exit(1)
})
