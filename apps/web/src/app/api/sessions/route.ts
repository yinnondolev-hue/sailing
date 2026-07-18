import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'
import { getRank, getUnlockedCategories, generateSeed, createSeededShuffle } from '@sailors-trivia/game-engine'
import type { DifficultyLevel } from '@sailors-trivia/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { playerId, correctAnswers = 0 } = body as { playerId: string; correctAnswers: number }

    const rank = getRank(correctAnswers)
    const unlockedCategories = getUnlockedCategories(rank)
    const seed = generateSeed()
    const shuffle = createSeededShuffle(seed)

    // Pull 10 questions fitting the player's rank and unlocked categories
    const questions = await prisma.question.findMany({
      where: {
        category: { in: unlockedCategories as any[] },
        difficulty: { in: getAllowedDifficulties(rank) },
        isPremium: false,
      },
      take: 50,
    })

    if (questions.length === 0) {
      return NextResponse.json({ error: 'No questions available' }, { status: 404 })
    }

    const selected = shuffle(questions).slice(0, 10)

    // Ensure player row exists (guest play: local UUID may not be in DB yet).
    // P2002 means a concurrent request already created it — safe to continue.
    try {
      await prisma.player.upsert({
        where: { id: playerId },
        create: {
          id: playerId,
          username: `sailor_${playerId.replace(/-/g, '').slice(0, 12)}`,
          rank: rank as any,
          correctAnswers,
        },
        update: {},
      })
    } catch (err: any) {
      if (err?.code !== 'P2002') throw err
    }

    const session = await prisma.gameSession.create({
      data: {
        playerId,
        seed,
        mode: 'solo',
      },
    })

    return NextResponse.json({
      sessionId: session.id,
      seed,
      questions: selected.map(sanitizeQuestion),
      questionIds: selected.map((q) => q.id),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getAllowedDifficulties(rank: DifficultyLevel): DifficultyLevel[] {
  const all: DifficultyLevel[] = ['deckhand', 'day_skipper', 'coastal_skipper', 'ocean_master']
  const idx = all.indexOf(rank)
  return all.slice(0, idx + 1)
}

function sanitizeQuestion(q: { id: string; text: string; options: unknown; correctIndex: number; difficulty: string; category: string; imageUrl?: string | null }) {
  return {
    id: q.id,
    text: q.text,
    options: q.options,
    correctIndex: q.correctIndex,
    difficulty: q.difficulty,
    category: q.category,
    imageUrl: q.imageUrl ?? null,
  }
}
