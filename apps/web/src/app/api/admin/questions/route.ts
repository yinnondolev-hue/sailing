import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@sailors-trivia/db'

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return false
  const key = req.headers.get('x-admin-key') ?? req.nextUrl.searchParams.get('key') ?? ''
  return key === secret
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const status = req.nextUrl.searchParams.get('status') ?? 'ai_draft'

  const where =
    status === 'ai_draft'
      ? { validatedBy: 'ai_draft' }
      : status === 'validated'
        ? { validatedBy: 'validated' }
        : {}

  const questions = await prisma.question.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  return NextResponse.json({ questions })
}
