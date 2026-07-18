'use client'
import { useEffect, useState } from 'react'

interface Props {
  x: number
  y: number
}

export function ScoreFloater({ x, y }: Props) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 600)
    return () => clearTimeout(t)
  }, [])

  if (!visible) return null

  return (
    <span
      className="pointer-events-none fixed z-50 font-display text-2xl text-gold-400 animate-float-up"
      style={{ left: x, top: y }}
    >
      +1
    </span>
  )
}
