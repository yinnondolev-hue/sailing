'use client'
import { motion } from 'framer-motion'

interface Props {
  score: number
  rank: string
  streak: number
  questionIndex: number
  totalQuestions: number
}

const RANK_LABELS: Record<string, string> = {
  deckhand: 'Deckhand',
  day_skipper: 'Day Skipper',
  coastal_skipper: 'Coastal Skipper',
  ocean_master: 'Ocean Master',
}

function WheelIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="3" x2="12" y2="6" />
      <line x1="12" y1="18" x2="12" y2="21" />
      <line x1="3" y1="12" x2="6" y2="12" />
      <line x1="18" y1="12" x2="21" y2="12" />
      <line x1="5.64" y1="5.64" x2="7.76" y2="7.76" />
      <line x1="16.24" y1="16.24" x2="18.36" y2="18.36" />
      <line x1="5.64" y1="18.36" x2="7.76" y2="16.24" />
      <line x1="16.24" y1="7.76" x2="18.36" y2="5.64" />
    </svg>
  )
}

export function ScoreBar({ score, rank, streak, questionIndex, totalQuestions }: Props) {
  const progress = totalQuestions > 0 ? (questionIndex / totalQuestions) * 100 : 0

  return (
    <div className="fixed top-0 left-0 right-0 z-40">
      <div className="bg-white shadow-sm border-b border-sand-200">
        <div className="flex items-center justify-between px-4 h-14">

          {/* Ship's wheel (settings placeholder) */}
          <button className="w-9 h-9 flex items-center justify-center rounded-xl text-navy-500 hover:bg-sand-100 transition-colors">
            <WheelIcon />
          </button>

          {/* Score with hourglass */}
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a3a6e" strokeWidth="2" strokeLinecap="round" opacity="0.5">
              <path d="M5 3h14M5 21h14M5 3l5 9-5 9M19 3l-5 9 5 9" />
            </svg>
            <motion.span
              key={score}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="font-display text-3xl text-navy-800 tabular-nums"
            >
              {score}
            </motion.span>
            <span className="text-navy-400 text-[11px] font-semibold uppercase tracking-wider">pts</span>
          </div>

          {/* Rank badge + streak */}
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <div className="flex items-center gap-0.5">
                <span className="text-base leading-none">🔥</span>
                <span className="font-bold text-sm text-navy-600">{streak}</span>
              </div>
            )}
            <div className="bg-gold-400/20 border border-gold-400/40 rounded-full px-2.5 py-1 flex items-center gap-1">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="#F5C842" stroke="#F5C842" strokeWidth="1">
                <path d="M12 2a2 2 0 100 4 2 2 0 000-4zM12 6v16M5 19c0-4 3.13-7 7-7s7 3 7 7" strokeLinecap="round" />
              </svg>
              <span className="font-display text-[11px] text-navy-700 tracking-wider uppercase leading-none">
                {RANK_LABELS[rank] ?? rank}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Gold progress bar */}
      <div className="h-1 bg-sand-200">
        <div
          className="h-full bg-gold-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
