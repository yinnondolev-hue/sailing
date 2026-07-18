import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const { action } = await request.json() as { action: 'accept' | 'decline' }

  if (action === 'accept') {
    const updated = await prisma.friendship.update({
      where: { id: params.id },
      data: { status: 'accepted' },
    })
    return NextResponse.json(updated)
  }

  if (action === 'decline') {
    await prisma.friendship.delete({ where: { id: params.id } })
    return NextResponse.json({ deleted: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
