import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } },
) {
  const room = await prisma.matchRoom.findFirst({
    where: { roomCode: params.code },
    include: { players: true },
  })

  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })

  const joiningPlayerId = request.nextUrl.searchParams.get('playerId')
  if (joiningPlayerId && !room.players.find((p) => p.playerId === joiningPlayerId)) {
    if (room.players.length >= 2) {
      return NextResponse.json({ error: 'Room is full' }, { status: 409 })
    }
    await prisma.matchRoomPlayer.create({
      data: { roomId: room.id, playerId: joiningPlayerId, score: 0 },
    })
    await prisma.matchRoom.update({
      where: { id: room.id },
      data: { status: 'in_progress' },
    })
  }

  const updatedRoom = await prisma.matchRoom.findFirst({
    where: { id: room.id },
    include: { players: true },
  })!

  // Questions delivered only when both players are present
  const questions =
    updatedRoom!.players.length >= 2
      ? await prisma.question.findMany({
          where: { id: { in: updatedRoom!.questionIds as string[] } },
          select: { id: true, text: true, options: true, category: true, imageUrl: true },
        })
      : []

  return NextResponse.json({
    roomCode: room.roomCode,
    status: updatedRoom!.status,
    players: updatedRoom!.players,
    questions,
  })
}
