import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'
import { getRankProgress } from '@sailors-trivia/game-engine'

interface AnswerBody {
  questionId: string
  selectedIndex: number
  currentScore: number
  correctAnswers: number
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = (await req.json()) as AnswerBody
    const { questionId, selectedIndex, currentScore, correctAnswers } = body
    const sessionId = params.id

    const question = await prisma.question.findUnique({ where: { id: questionId } })
    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    }

    const correct = question.correctIndex === selectedIndex
    const points = correct ? 1 : 0
    const newScore = currentScore + points
    const newCorrect = correct ? correctAnswers + 1 : correctAnswers
    const rankProgress = getRankProgress(newCorrect)

    // Update session totals
    await prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        score: newScore,
        correct: { increment: correct ? 1 : 0 },
        total: { increment: 1 },
      },
    })

    return NextResponse.json({
      correct,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      scoreAwarded: points,
      newScore,
      rankProgress,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
