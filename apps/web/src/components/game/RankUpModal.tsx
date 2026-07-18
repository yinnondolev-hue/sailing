'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'

interface Props {
  show: boolean
  newRank: string
  onDismiss: () => void
}

const RANK_LABELS: Record<string, string> = {
  day_skipper: 'Day Skipper',
  coastal_skipper: 'Coastal Skipper',
  ocean_master: 'Ocean Master',
}

const RANK_ICONS: Record<string, string> = {
  day_skipper: '🧭',
  coastal_skipper: '⚓',
  ocean_master: '🌊',
}

export function RankUpModal({ show, newRank, onDismiss }: Props) {
  useEffect(() => {
    if (!show) return
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([100, 50, 100])
    }
    const t = setTimeout(onDismiss, 3500)
    return () => clearTimeout(t)
  }, [show, onDismiss])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-950/95 backdrop-blur-sm cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="flex flex-col items-center gap-4 text-center px-8"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-7xl"
            >
              {RANK_ICONS[newRank] ?? '🏅'}
            </motion.span>
            <div>
              <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Rank achieved</p>
              <h2 className="font-display text-5xl text-gold-400">
                {RANK_LABELS[newRank] ?? newRank}
              </h2>
            </div>
            <p className="text-slate-300 text-sm mt-2">Tap anywhere to continue</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
