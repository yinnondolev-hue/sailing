import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Sign in — Skipper's Quiz" }

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-6">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="text-center">
          <div className="text-6xl mb-4">⚓</div>
          <h1 className="font-display text-4xl text-white">Skipper's Quiz</h1>
          <p className="text-slate-400 text-sm mt-2">Navigate from Deckhand to Ocean Master</p>
        </div>
        <form className="w-full flex flex-col gap-4" action="/api/auth/login" method="POST">
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm text-slate-300">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="skipper@example.com"
              className="w-full px-4 py-4 rounded-2xl bg-navy-800 border border-navy-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-ocean-500 text-base"
            />
          </div>
          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gold-400 text-navy-950 font-semibold text-lg active:scale-95 transition-transform"
          >
            Send Magic Link
          </button>
        </form>
        <p className="text-slate-500 text-xs text-center">
          We'll send you a sign-in link. No password needed.
        </p>
      </div>
    </div>
  )
}
