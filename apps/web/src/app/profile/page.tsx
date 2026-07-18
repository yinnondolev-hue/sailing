import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Profile — Skipper's Quiz" }

// Server component — fetches player data server-side
export default async function ProfilePage() {
  // Player data will be fetched from Supabase session in auth step
  // For now render the shell
  return (
    <div className="min-h-screen bg-navy-950 px-4 py-8">
      <header className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-slate-400 text-sm">
          ← Back
        </Link>
        <h1 className="font-display text-2xl text-white">Profile</h1>
      </header>

      {/* Rank hero */}
      <div className="bg-navy-900 rounded-3xl p-6 text-center mb-6">
        <span className="text-5xl">⚓</span>
        <h2 className="font-display text-3xl text-gold-400 mt-2">Deckhand</h2>
        <p className="text-slate-400 text-sm mt-1">Your current rank</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { label: 'Correct answers', value: '0' },
          { label: 'High score', value: '0' },
          { label: 'Current streak', value: '0 days' },
          { label: 'Best streak', value: '0 days' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-navy-900 rounded-2xl p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{label}</p>
            <p className="font-display text-2xl text-white">{value}</p>
          </div>
        ))}
      </div>

      <Link
        href="/"
        className="block w-full py-4 rounded-2xl bg-gold-400 text-navy-950 font-semibold text-lg text-center active:scale-95 transition-transform"
      >
        Play
      </Link>
    </div>
  )
}
