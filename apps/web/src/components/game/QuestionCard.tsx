'use client'
import { motion } from 'framer-motion'
import { useState, useRef } from 'react'
import { AnswerButton, type AnswerState } from './AnswerButton'
import { ScoreFloater } from './ScoreFloater'

interface Option {
  id: number
  text: string
}

interface Props {
  question: {
    id: string
    text: string
    options: Option[]
    category: string
    imageUrl?: string | null
  }
  questionIndex: number
  total: number
  onAnswer: (selectedIndex: number) => void
  isAnswered: boolean
  correctIndex: number | null
  selectedIndex: number | null
}

/* ── Category icon squares ─────────────────────────────── */
type CategoryMeta = { gradient: string; icon: React.ReactNode; label: string }

function CompassSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polygon points="12,5 13.8,12 12,10.5 10.2,12" fill="white" stroke="none" />
      <polygon points="12,19 13.8,12 12,13.5 10.2,12" fill="rgba(255,255,255,0.4)" stroke="none" />
      <line x1="12" y1="2" x2="12" y2="4.5" />
      <line x1="12" y1="19.5" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4.5" y2="12" />
      <line x1="19.5" y1="12" x2="22" y2="12" />
    </svg>
  )
}

function WavesSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 8c1.5 0 3-1.5 4.5-1.5S9 8 10.5 8 13 6.5 14.5 6.5 17 8 18.5 8 21 6.5 22 6.5" />
      <path d="M2 13c1.5 0 3-1.5 4.5-1.5S9 13 10.5 13 13 11.5 14.5 11.5 17 13 18.5 13 21 11.5 22 11.5" />
      <path d="M2 18c1.5 0 3-1.5 4.5-1.5S9 18 10.5 18 13 16.5 14.5 16.5 17 18 18.5 18 21 16.5 22 16.5" />
    </svg>
  )
}

function LighthouseSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="9" y1="21" x2="15" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <path d="M10 17V8l2-5 2 5v9H10z" />
      <line x1="7" y1="13" x2="10" y2="13" />
      <line x1="14" y1="13" x2="17" y2="13" />
      <line x1="5" y1="8.5" x2="8" y2="9.5" />
      <line x1="16" y1="9.5" x2="19" y2="8.5" />
    </svg>
  )
}

function LifeRingSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <line x1="5.64" y1="5.64" x2="8.46" y2="8.46" />
      <line x1="15.54" y1="15.54" x2="18.36" y2="18.36" />
      <line x1="5.64" y1="18.36" x2="8.46" y2="15.54" />
      <line x1="15.54" y1="8.46" x2="18.36" y2="5.64" />
    </svg>
  )
}

function SailboatSVG() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 20h20" />
      <path d="M12 3v13" />
      <path d="M12 5L5 15h7" />
      <path d="M12 8l5 7h-5" />
    </svg>
  )
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  basic_navigation: {
    gradient: 'from-teal-500 to-teal-700',
    icon: <CompassSVG />,
    label: 'Navigation',
  },
  weather_basics: {
    gradient: 'from-sky-500 to-sky-700',
    icon: <WavesSVG />,
    label: 'Weather',
  },
  rules_of_road: {
    gradient: 'from-indigo-500 to-indigo-800',
    icon: <LighthouseSVG />,
    label: 'Rules of the Road',
  },
  safety_basics: {
    gradient: 'from-amber-500 to-amber-700',
    icon: <LifeRingSVG />,
    label: 'Safety',
  },
}

const DEFAULT_META: CategoryMeta = {
  gradient: 'from-navy-700 to-navy-900',
  icon: <SailboatSVG />,
  label: 'Seamanship',
}

const LETTERS = ['A', 'B', 'C', 'D']

export function QuestionCard({
  question,
  questionIndex,
  total,
  onAnswer,
  isAnswered,
  correctIndex,
  selectedIndex,
}: Props) {
  const [floater, setFloater] = useState<{ x: number; y: number; key: number } | null>(null)
  const floaterKeyRef = useRef(0)

  function handleAnswer(idx: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (isAnswered) return
    if (idx === correctIndex) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      floaterKeyRef.current += 1
      setFloater({ x: rect.left + rect.width / 2 - 12, y: rect.top - 8, key: floaterKeyRef.current })
    }
    onAnswer(idx)
  }

  function getButtonState(idx: number): AnswerState {
    if (!isAnswered) return 'idle'
    if (correctIndex === null) return idx === selectedIndex ? 'selected' : 'idle'
    if (idx === correctIndex) return 'correct'
    if (idx === selectedIndex) return 'wrong'
    return 'idle'
  }

  const meta = CATEGORY_META[question.category] ?? DEFAULT_META

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.28, ease: 'easeInOut' }}
      className="flex flex-col min-h-screen pt-16 pb-24 px-4 gap-4"
    >
      {/* Question number + category label */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2 bg-white rounded-full px-3 py-1.5 shadow-sm border border-sand-200">
          <div className={`w-4 h-4 rounded-sm bg-gradient-to-br ${meta.gradient} flex items-center justify-center flex-shrink-0`}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="8" />
            </svg>
          </div>
          <span className="text-[11px] font-semibold text-navy-600 uppercase tracking-wider">{meta.label}</span>
        </div>
        <span className="text-sm font-bold text-navy-500">{questionIndex + 1} <span className="text-navy-300 font-normal">/ {total}</span></span>
      </div>

      {/* Question card */}
      <div className="bg-white rounded-3xl shadow-md border border-sand-200 overflow-hidden">
        {/* Category icon header strip */}
        <div className={`bg-gradient-to-r ${meta.gradient} px-5 py-5 flex items-center gap-4`}>
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
            {meta.icon}
          </div>
          <span className="text-white/80 text-sm font-semibold uppercase tracking-widest">{meta.label}</span>
        </div>

        {/* Question text */}
        <div className="px-5 py-5">
          <p className="text-[18px] font-semibold text-navy-800 leading-snug">
            {question.text}
          </p>
        </div>
      </div>

      {/* Answer cards */}
      <div className="flex flex-col gap-3">
        {question.options.map((opt, index) => (
          <AnswerButton
            key={index}
            letter={LETTERS[index] ?? '?'}
            text={opt.text}
            state={getButtonState(index)}
            disabled={isAnswered}
            onClick={(e) => handleAnswer(index, e)}
          />
        ))}
      </div>

      {floater && (
        <ScoreFloater key={floater.key} x={floater.x} y={floater.y} />
      )}
    </motion.div>
  )
}
