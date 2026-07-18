'use client'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let posthog: any = null

export async function initAnalytics() {
  if (typeof window === 'undefined') return
  const consent = localStorage.getItem('consent')
  if (consent !== 'accepted') return

  const { default: PostHog } = await import('posthog-js')
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com'

  if (!key || posthog) return
  PostHog.init(key, { api_host: host, autocapture: false, persistence: 'localStorage' })
  posthog = PostHog
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (!posthog) return
  posthog.capture(event, properties)
}
