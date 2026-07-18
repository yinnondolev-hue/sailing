'use client'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface Props {
  score: number
  correct: number
  total: number
  rank: string
  correctAnswersToNextRank: number | null
  nextRank: string | null
  onPlayAgain: () => void
}

const RANK_LABELS: Record<string, string> = {
  deckhand: 'Deckhand',
  day_skipper: 'Day Skipper',
  coastal_skipper: 'Coastal Skipper',
  ocean_master: 'Ocean Master',
}

export function ResultsScreen({
  score,
  correct,
  total,
  rank,
  correctAnswersToNextRank,
  nextRank,
  onPlayAgain,
}: Props) {
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
  const circumference = 2 * Math.PI * 40

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col min-h-screen bg-sand-100 items-center px-6 pt-16 pb-28 gap-6"
    >
      {/* Header */}
      <p className="text-navy-400 text-xs uppercase tracking-widest font-semibold">Session Complete</p>

      {/* Score card */}
      <div className="w-full bg-navy-800 rounded-3xl px-6 py-8 text-center shadow-lg">
        <p className="text-navy-100/60 text-sm uppercase tracking-widest mb-1">Your score</p>
        <span className="font-display text-8xl text-gold-400 leading-none">{score}</span>
        <p className="text-navy-100/70 text-sm mt-2 font-medium">
          {correct} of {total} correct
        </p>
      </div>

      {/* Accuracy ring */}
      <div className="bg-white rounded-3xl shadow-sm border border-sand-200 px-6 py-5 w-full flex items-center gap-6">
        <div className="relative flex items-center justify-center w-24 h-24 flex-shrink-0">
          <svg className="-rotate-90" width="96" height="96">
            <circle cx="48" cy="48" r="40" stroke="#EFE5D0" strokeWidth="7" fill="none" />
            <circle
              cx="48" cy="48" r="40"
              stroke="#F5C842"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (accuracy / 100) * circumference}
              style={{ transition: 'stroke-dashoffset 1s ease-out' }}
            />
          </svg>
          <div className="absolute text-center">
            <span className="font-display text-xl text-navy-800">{accuracy}%</span>
          </div>
        </div>
        <div>
          <p className="text-navy-800 font-semibold text-lg">Accuracy</p>
          <p className="text-navy-400 text-sm">{correct} correct answers</p>
        </div>
      </div>

      {/* Rank progress card */}
      <div className="w-full bg-white rounded-3xl shadow-sm border border-sand-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-400/20 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#F5C842" stroke="#F5C842" strokeWidth="0.5">
              <path d="M12 2a2 2 0 100 4 2 2 0 000-4zM12 6v16M5 19c0-4 3.13-7 7-7s7 3 7 7" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-navy-800">{RANK_LABELS[rank] ?? rank}</p>
            {nextRank && correctAnswersToNextRank != null ? (
              <p className="text-navy-400 text-sm">
                {correctAnswersToNextRank} more to <span className="text-navy-600 font-medium">{RANK_LABELS[nextRank]}</span>
              </p>
            ) : (
              <p className="text-navy-400 text-sm">Maximum rank achieved 🏆</p>
            )}
          </div>
        </div>
      </div>

      {/* CTAs */}
      <div className="w-full flex flex-col gap-3 mt-2">
        <button
          onClick={onPlayAgain}
          className="w-full py-4 rounded-2xl bg-gold-400 text-navy-900 font-bold text-lg active:scale-95 transition-transform shadow-md"
        >
          Play Again
        </button>
        <Link
          href="/friends"
          className="w-full py-4 rounded-2xl border-2 border-navy-200 text-navy-600 text-center font-semibold active:scale-95 transition-transform block"
        >
          View Leaderboard
        </Link>
      </div>
    </motion.div>
  )
}
