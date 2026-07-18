import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

export async function POST(request: NextRequest) {
  try {
    const { questionId, selectedIndex } = await request.json() as {
      questionId: string
      selectedIndex: number
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { correctIndex: true },
    })

    if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 })

    const correct = question.correctIndex === selectedIndex

    return NextResponse.json({ correct, correctIndex: question.correctIndex })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
