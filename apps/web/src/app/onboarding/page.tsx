'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const [username, setUsername] = useState('')
  const [status, setStatus] = useState<'idle' | 'checking' | 'taken' | 'available' | 'error'>('idle')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function checkUsername(value: string) {
    if (value.length < 3) {
      setStatus('idle')
      return
    }
    setStatus('checking')
    // Check availability via API (to be wired up in auth step)
    await new Promise((r) => setTimeout(r, 400))
    setStatus('available') // placeholder until API exists
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status !== 'available') return
    setLoading(true)
    // Submit to API (to be wired up in auth step)
    router.push('/')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-6">
      <div className="w-full max-w-sm flex flex-col gap-8">
        <div className="text-center">
          <div className="text-5xl mb-3">🧭</div>
          <h1 className="font-display text-3xl text-white">Choose your captain's name</h1>
          <p className="text-slate-400 text-sm mt-2">This is how you'll appear on the leaderboard</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <input
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                checkUsername(e.target.value)
              }}
              placeholder="e.g. SaltySailor42"
              maxLength={20}
              className="w-full px-4 py-4 rounded-2xl bg-navy-800 border border-navy-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-ocean-500 text-base"
            />
            {status === 'checking' && <p className="text-slate-400 text-xs px-1">Checking…</p>}
            {status === 'taken' && <p className="text-red-400 text-xs px-1">Name taken — try another</p>}
            {status === 'available' && <p className="text-green-400 text-xs px-1">✓ Available</p>}
          </div>
          <button
            type="submit"
            disabled={status !== 'available' || loading}
            className="w-full py-4 rounded-2xl bg-gold-400 text-navy-950 font-semibold text-lg disabled:opacity-40 active:scale-95 transition-transform"
          >
            {loading ? 'Setting sail…' : 'Set sail'}
          </button>
        </form>
      </div>
    </div>
  )
}
