'use client'
import { useState } from 'react'
import Link from 'next/link'
import { getLocalPlayer } from '@/lib/player'

type Status = 'idle' | 'loading' | 'success' | 'not_found' | 'already_friends' | 'error'

export default function AddFriendPage() {
  const [username, setUsername] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const player = getLocalPlayer()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim()) return
    setStatus('loading')
    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requesterId: player.id, targetUsername: username.trim() }),
      })
      if (res.status === 201) { setStatus('success'); setUsername(''); return }
      if (res.status === 404) { setStatus('not_found'); return }
      if (res.status === 409) { setStatus('already_friends'); return }
      setStatus('error')
    } catch {
      setStatus('error')
    }
  }

  const statusMessages: Partial<Record<Status, { text: string; color: string }>> = {
    success: { text: '✓ Friend request sent', color: 'text-green-400' },
    not_found: { text: 'No sailor with that name found', color: 'text-red-400' },
    already_friends: { text: 'Already connected', color: 'text-slate-400' },
    error: { text: 'Something went wrong — try again', color: 'text-red-400' },
  }

  return (
    <div className="min-h-screen bg-navy-950 px-4 py-8">
      <header className="flex items-center gap-3 mb-8">
        <Link href="/friends" className="text-slate-400 text-sm">← Back</Link>
        <h1 className="font-display text-2xl text-white">Add a sailor</h1>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-300">Sailor&apos;s username</label>
          <input
            value={username}
            onChange={(e) => { setUsername(e.target.value); setStatus('idle') }}
            placeholder="e.g. SaltySailor42"
            maxLength={20}
            className="w-full px-4 py-4 rounded-2xl bg-navy-800 border border-navy-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-ocean-500 text-base"
          />
          {statusMessages[status] && (
            <p className={`text-xs px-1 ${statusMessages[status]!.color}`}>
              {statusMessages[status]!.text}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={status === 'loading' || !username.trim()}
          className="py-4 rounded-2xl bg-gold-400 text-navy-950 font-semibold text-lg disabled:opacity-40 active:scale-95 transition-transform"
        >
          {status === 'loading' ? 'Searching…' : 'Send request'}
        </button>
      </form>
    </div>
  )
}
