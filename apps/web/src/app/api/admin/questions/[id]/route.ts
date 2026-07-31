import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return false
  const key = req.headers.get('x-admin-key') ?? req.nextUrl.searchParams.get('key') ?? ''
  return key === secret
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { validatedBy } = (await req.json()) as { validatedBy: string }

  const question = await prisma.question.update({
    where: { id: params.id },
    data: { validatedBy },
  })

  return NextResponse.json({ question })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.question.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
