import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'
import { getRank, getUnlockedCategories, updateStreak } from '@sailors-trivia/game-engine'
import type { DifficultyLevel } from '@sailors-trivia/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const player = await prisma.player.findUnique({ where: { id: params.id } })
    if (!player) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(player)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json()
    const { correctAnswers, score, questionsAnsweredDelta = 1 } = body as {
      correctAnswers: number
      score: number
      questionsAnsweredDelta?: number
    }

    let player = await prisma.player.findUnique({ where: { id: params.id } })
    const today = new Date().toISOString().split('T')[0]!

    const streakUpdate = updateStreak(
      player?.lastPlayedDate?.toISOString().split('T')[0] ?? null,
      player?.streakCurrent ?? 0,
      player?.streakBest ?? 0,
      today,
    )

    const rank = getRank(correctAnswers) as DifficultyLevel

    if (!player) {
      player = await prisma.player.create({
        data: {
          id: params.id,
          username: 'Sailor',
          rank,
          highScore: score,
          questionsAnswered: 1,
          correctAnswers,
          streakCurrent: streakUpdate.streakCurrent,
          streakBest: streakUpdate.streakBest,
          lastPlayedDate: new Date(today),
        },
      })
    } else {
      player = await prisma.player.update({
        where: { id: params.id },
        data: {
          rank,
          highScore: Math.max(player.highScore, score),
          questionsAnswered: { increment: questionsAnsweredDelta },
          correctAnswers,
          streakCurrent: streakUpdate.streakCurrent,
          streakBest: streakUpdate.streakBest,
          lastPlayedDate: new Date(today),
        },
      })
    }

    return NextResponse.json({
      ...player,
      unlockedCategories: getUnlockedCategories(rank),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
