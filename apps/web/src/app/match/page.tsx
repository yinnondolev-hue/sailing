'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getLocalPlayer } from '@/lib/player'
import { BottomNav } from '@/components/BottomNav'

export default function MatchPage() {
  const [roomCode, setRoomCode] = useState('')
  const [creating, setCreating] = useState(false)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const player = getLocalPlayer()

  async function createRoom() {
    setCreating(true)
    setError('')
    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostId: player.id }),
      })
      const data = await res.json()
      router.push(`/match/${data.roomCode}`)
    } catch {
      setError('Failed to create room. Try again.')
      setCreating(false)
    }
  }

  async function joinRoom(e: React.FormEvent) {
    e.preventDefault()
    if (!roomCode.trim()) return
    setJoining(true)
    setError('')
    router.push(`/match/${roomCode.trim().toUpperCase()}?join=1`)
  }

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white border-b border-sand-200 px-5">
        <div className="flex items-center gap-3 h-14">
          <div className="w-8 h-8 rounded-xl bg-gold-400/20 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F5C842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <h1 className="font-semibold text-navy-800 text-lg">Match Mode</h1>
        </div>
      </div>

      <div className="flex flex-col flex-1 px-5 py-6 gap-6">
        {/* Hero card */}
        <div className="bg-white rounded-3xl shadow-sm border border-sand-200 px-6 py-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gold-400/15 flex items-center justify-center mx-auto mb-4">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#F5C842" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <h2 className="font-bold text-navy-800 text-xl mb-1">Head-to-Head Duel</h2>
          <p className="text-navy-400 text-sm leading-relaxed">
            Race a friend on the same 10 questions.<br />2 minutes on the clock — most correct wins.
          </p>
        </div>

        {/* Create room */}
        <div className="bg-white rounded-3xl shadow-sm border border-sand-200 px-5 py-5 flex flex-col gap-4">
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wider">Start a duel</p>
          <button
            onClick={createRoom}
            disabled={creating}
            className="w-full py-4 rounded-2xl bg-gold-400 text-navy-900 font-bold text-base disabled:opacity-60 active:scale-95 transition-transform shadow-md"
          >
            {creating ? 'Creating room…' : 'Create a room'}
          </button>
          <p className="text-navy-300 text-xs text-center">A 6-letter code will be shared with your opponent</p>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-sand-300" />
          <span className="text-navy-300 text-sm font-medium">or join one</span>
          <div className="flex-1 h-px bg-sand-300" />
        </div>

        {/* Join room */}
        <div className="bg-white rounded-3xl shadow-sm border border-sand-200 px-5 py-5 flex flex-col gap-4">
          <p className="text-navy-600 font-semibold text-sm uppercase tracking-wider">Join a duel</p>
          <form onSubmit={joinRoom} className="flex flex-col gap-3">
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-letter code"
              maxLength={6}
              className="w-full px-4 py-4 rounded-2xl bg-sand-50 border border-sand-200 text-navy-800 placeholder:text-navy-300 focus:outline-none focus:border-gold-400 text-base tracking-widest text-center font-bold text-xl uppercase"
            />
            <button
              type="submit"
              disabled={joining || roomCode.length < 6}
              className="w-full py-4 rounded-2xl border-2 border-navy-200 text-navy-600 font-semibold text-base disabled:opacity-40 active:scale-95 transition-transform"
            >
              {joining ? 'Joining…' : 'Join room'}
            </button>
          </form>
        </div>

        {error && (
          <p className="text-red-500 text-sm text-center font-medium">{error}</p>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
