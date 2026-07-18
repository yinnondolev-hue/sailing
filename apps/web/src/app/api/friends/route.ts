import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

export async function GET(request: NextRequest) {
  const playerId = request.nextUrl.searchParams.get('playerId')
  if (!playerId) return NextResponse.json({ error: 'Missing playerId' }, { status: 400 })

  const [accepted, pending] = await Promise.all([
    prisma.friendship.findMany({
      where: {
        OR: [{ requesterId: playerId }, { addresseeId: playerId }],
        status: 'accepted',
      },
    }),
    prisma.friendship.findMany({
      where: { addresseeId: playerId, status: 'pending' },
    }),
  ])

  const friendIds = accepted.map((f) =>
    f.requesterId === playerId ? f.addresseeId : f.requesterId,
  )

  const friends = await prisma.player.findMany({
    where: { id: { in: friendIds } },
    select: { id: true, username: true, rank: true, correctAnswers: true, streakCurrent: true },
  })

  return NextResponse.json({ friends, pendingRequests: pending })
}

export async function POST(request: NextRequest) {
  const { requesterId, targetUsername } = await request.json() as { requesterId: string; targetUsername: string }

  const target = await prisma.player.findUnique({ where: { username: targetUsername } })
  if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  if (target.id === requesterId) return NextResponse.json({ error: 'Cannot add yourself' }, { status: 400 })

  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { requesterId, addresseeId: target.id },
        { requesterId: target.id, addresseeId: requesterId },
      ],
    },
  })
  if (existing) return NextResponse.json({ error: 'Request already exists' }, { status: 409 })

  const friendship = await prisma.friendship.create({
    data: { requesterId, addresseeId: target.id },
  })

  return NextResponse.json(friendship, { status: 201 })
}
