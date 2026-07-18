'use client'
import { motion } from 'framer-motion'

export type AnswerState = 'idle' | 'selected' | 'correct' | 'wrong' | 'reveal'

interface Props {
  text: string
  letter: string
  state: AnswerState
  disabled: boolean
  onClick: React.MouseEventHandler<HTMLButtonElement>
}

const containerStyles: Record<AnswerState, string> = {
  idle:     'bg-white border-slate-200 shadow-sm',
  selected: 'bg-amber-50 border-gold-400 shadow-sm',
  correct:  'bg-green-50 border-green-400 shadow-md',
  wrong:    'bg-red-50 border-red-400 shadow-sm',
  reveal:   'bg-green-50 border-green-400 shadow-sm',
}

const badgeStyles: Record<AnswerState, string> = {
  idle:     'bg-navy-50 text-navy-500 border border-slate-200',
  selected: 'bg-gold-400 text-white border-gold-400',
  correct:  'bg-green-500 text-white border-green-500',
  wrong:    'bg-red-400 text-white border-red-400',
  reveal:   'bg-green-500 text-white border-green-500',
}

const textStyles: Record<AnswerState, string> = {
  idle:     'text-navy-800',
  selected: 'text-navy-800',
  correct:  'text-green-800',
  wrong:    'text-red-700',
  reveal:   'text-green-800',
}

const badgeContent: Record<AnswerState, (l: string) => string> = {
  idle:     (l) => l,
  selected: (l) => l,
  correct:  () => '✓',
  wrong:    () => '✗',
  reveal:   () => '✓',
}

export function AnswerButton({ text, letter, state, disabled, onClick }: Props) {
  return (
    <motion.button
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      transition={{ duration: 0.08 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full min-h-[56px] px-4 py-3.5 rounded-2xl border-2
        flex items-center gap-3 text-left
        transition-all duration-150
        ${containerStyles[state]}
        ${disabled && state === 'idle' ? 'opacity-60' : ''}
        ${!disabled ? '' : 'cursor-default'}
      `}
    >
      {/* Letter badge */}
      <div className={`
        w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0
        text-sm font-bold transition-all duration-150
        ${badgeStyles[state]}
      `}>
        {badgeContent[state](letter)}
      </div>

      {/* Answer text */}
      <span className={`
        flex-1 text-[15px] font-medium leading-snug
        transition-colors duration-150
        ${textStyles[state]}
      `}>
        {text}
      </span>
    </motion.button>
  )
}
