import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'
import { generateSeed, createSeededShuffle } from '@sailors-trivia/game-engine'

function generateRoomCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

export async function POST(request: NextRequest) {
  const { hostId } = await request.json() as { hostId: string }

  const seed = generateSeed()
  const shuffle = createSeededShuffle(seed)

  const questions = await prisma.question.findMany({
    where: { isPremium: false, NOT: { validatedBy: 'ai_draft' } },
    take: 50,
    select: { id: true },
  })
  const selected = shuffle(questions).slice(0, 10)
  const questionIds = selected.map((q) => q.id)

  const roomCode = generateRoomCode()

  const room = await prisma.matchRoom.create({
    data: {
      roomCode,
      hostId,
      seed,
      questionIds,
      status: 'waiting',
    },
  })

  await prisma.matchRoomPlayer.create({
    data: { roomId: room.id, playerId: hostId, score: 0 },
  })

  return NextResponse.json({ roomCode, roomId: room.id }, { status: 201 })
}
