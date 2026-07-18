import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

export async function GET(request: NextRequest) {
  const playerId = request.nextUrl.searchParams.get('playerId')
  if (!playerId) return NextResponse.json({ error: 'Missing playerId' }, { status: 400 })

  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [{ requesterId: playerId }, { addresseeId: playerId }],
      status: 'accepted',
    },
  })

  const friendIds = [
    playerId,
    ...friendships.map((f) =>
      f.requesterId === playerId ? f.addresseeId : f.requesterId,
    ),
  ]

  const players = await prisma.player.findMany({
    where: { id: { in: friendIds } },
    select: { id: true, username: true, rank: true, correctAnswers: true, streakCurrent: true },
    orderBy: { correctAnswers: 'desc' },
  })

  return NextResponse.json({ leaderboard: players })
}
