'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getLocalPlayer } from '@/lib/player'

interface LeaderboardEntry {
  id: string
  username: string
  rank: string
  correctAnswers: number
  streakCurrent: number
}

const RANK_LABELS: Record<string, string> = {
  deckhand: 'Deckhand',
  day_skipper: 'Day Skipper',
  coastal_skipper: 'Coastal Skipper',
  ocean_master: 'Ocean Master',
}

const RANK_ICONS: Record<string, string> = {
  deckhand: '⚓',
  day_skipper: '🧭',
  coastal_skipper: '🌊',
  ocean_master: '🏆',
}

export default function FriendsPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const player = getLocalPlayer()

  useEffect(() => {
    fetch(`/api/friends/leaderboard?playerId=${player.id}`)
      .then((r) => r.json())
      .then((d) => { setLeaderboard(d.leaderboard ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [player.id])

  return (
    <div className="min-h-screen bg-navy-950 px-4 py-8">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-slate-400 text-sm">← Back</Link>
          <h1 className="font-display text-2xl text-white">Leaderboard</h1>
        </div>
        <Link
          href="/friends/add"
          className="px-4 py-2 rounded-xl bg-gold-400 text-navy-950 font-semibold text-sm"
        >
          + Add friend
        </Link>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">Loading…</div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🧭</p>
          <p className="text-white font-semibold">No friends yet</p>
          <p className="text-slate-400 text-sm mt-1">Add a friend to see the leaderboard</p>
        </div>
      ) : (
        <ol className="flex flex-col gap-3">
          {leaderboard.map((entry, idx) => (
            <li
              key={entry.id}
              className={`flex items-center gap-4 p-4 rounded-2xl ${
                entry.id === player.id ? 'bg-navy-700 border border-gold-400/30' : 'bg-navy-900'
              }`}
            >
              <span className="font-display text-2xl text-gold-400 w-7 text-center">
                {idx + 1}
              </span>
              <span className="text-2xl">{RANK_ICONS[entry.rank] ?? '⚓'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">
                  {entry.username}{entry.id === player.id ? ' (you)' : ''}
                </p>
                <p className="text-slate-400 text-xs">{RANK_LABELS[entry.rank] ?? entry.rank}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl text-white">{entry.correctAnswers}</p>
                <p className="text-slate-400 text-xs">correct</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
