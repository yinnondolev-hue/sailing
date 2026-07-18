import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

// Exact-match public pages
const publicPagePaths = ['/', '/login', '/auth/callback', '/privacy', '/terms']
// Prefix-match public paths (pages + APIs accessible to guests)
const guestPrefixes = ['/match', '/api/sessions', '/api/players', '/api/matches']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Fast-path: skip Supabase auth entirely for public and guest-accessible routes
  if (
    publicPagePaths.some((p) => pathname === p) ||
    guestPrefixes.some((p) => pathname === p || pathname.startsWith(p + '/'))
  ) {
    return NextResponse.next({ request })
  }

  // Protected routes: verify Supabase session and refresh tokens if needed
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|manifest.json).*)'],
}
