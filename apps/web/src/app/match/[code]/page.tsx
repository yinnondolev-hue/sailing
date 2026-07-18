'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getLocalPlayer } from '@/lib/player'

const MATCH_DURATION_MS = 2 * 60 * 1000

interface Question {
  id: string
  text: string
  options: Array<{ id: number; text: string }>
  category: string
  imageUrl?: string | null
}

type RoomStatus = 'waiting' | 'in_progress' | 'completed'

const LETTERS = ['A', 'B', 'C', 'D']

export default function MatchRoomPage() {
  const { code } = useParams<{ code: string }>()
  const searchParams = useSearchParams()
  const isJoining = searchParams.get('join') === '1'
  const player = getLocalPlayer()
  const supabase = createClient()

  const [status, setStatus] = useState<RoomStatus>('waiting')
  const [questions, setQuestions] = useState<Question[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [myScore, setMyScore] = useState(0)
  const [opponentScore, setOpponentScore] = useState(0)
  const [isAnswered, setIsAnswered] = useState(false)
  const [correctIndex, setCorrectIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(MATCH_DURATION_MS)
  const [matchOver, setMatchOver] = useState(false)
  const [opponentDisconnected, setOpponentDisconnected] = useState(false)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadRoom = useCallback(async () => {
    const url = isJoining
      ? `/api/matches/${code}?playerId=${player.id}`
      : `/api/matches/${code}`
    const res = await fetch(url)
    const data = await res.json()
    setStatus(data.status)
    if (data.questions?.length > 0) {
      setQuestions(data.questions)
    }
  }, [code, isJoining, player.id])

  useEffect(() => {
    loadRoom()
    if (status !== 'in_progress') {
      const interval = setInterval(loadRoom, 3000)
      return () => clearInterval(interval)
    }
  }, [loadRoom, status])

  // Supabase Realtime channel
  useEffect(() => {
    const channel = supabase.channel(`match:${code}`)
    channelRef.current = channel

    channel
      .on('broadcast', { event: 'score:update' }, ({ payload }) => {
        if (payload.playerId !== player.id) {
          setOpponentScore(payload.score)
        }
      })
      .on('broadcast', { event: 'match:end' }, () => {
        setMatchOver(true)
        if (timerRef.current) clearInterval(timerRef.current)
      })
      .on('presence', { event: 'leave' }, () => {
        setOpponentDisconnected(true)
      })
      .subscribe()

    channel.track({ playerId: player.id })

    return () => { channel.unsubscribe() }
  }, [code, player.id, supabase])

  // Timer starts when match is in progress
  useEffect(() => {
    if (status !== 'in_progress' || matchOver) return
    const start = Date.now()
    timerRef.current = setInterval(() => {
      const remaining = MATCH_DURATION_MS - (Date.now() - start)
      if (remaining <= 0) {
        setTimeLeft(0)
        setMatchOver(true)
        clearInterval(timerRef.current!)
        channelRef.current?.send({ type: 'broadcast', event: 'match:end', payload: {} })
      } else {
        setTimeLeft(remaining)
      }
    }, 100)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [status, matchOver])

  async function handleAnswer(idx: number) {
    if (isAnswered || matchOver || questionIndex >= questions.length) return
    const q = questions[questionIndex]!
    setIsAnswered(true)
    setSelectedIndex(idx)

    const res = await fetch('/api/matches/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: q.id, selectedIndex: idx }),
    })
    const { correct, correctIndex: serverCorrectIndex } = await res.json()
    setCorrectIndex(serverCorrectIndex)

    const newScore = correct ? myScore + 1 : myScore
    setMyScore(newScore)

    channelRef.current?.send({
      type: 'broadcast',
      event: 'score:update',
      payload: { playerId: player.id, score: newScore },
    })

    setTimeout(() => {
      setIsAnswered(false)
      setSelectedIndex(null)
      setCorrectIndex(null)
      setQuestionIndex((i) => Math.min(i + 1, questions.length - 1))
    }, correct ? 1000 : 1600)
  }

  const mins = Math.floor(timeLeft / 60000)
  const secs = Math.floor((timeLeft % 60000) / 1000)
  const timerStr = `${mins}:${secs.toString().padStart(2, '0')}`
  const currentQuestion = questions[questionIndex]
  const urgent = timeLeft < 30000

  // ── Waiting screen ──────────────────────────────────────────────
  if (status === 'waiting') {
    return (
      <div className="min-h-screen bg-sand-100 flex flex-col items-center justify-center gap-8 px-6">
        <div className="bg-white rounded-3xl shadow-md border border-sand-200 px-8 py-10 w-full max-w-sm text-center flex flex-col gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gold-400/15 flex items-center justify-center mx-auto">
            <svg className="animate-spin-slow" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#F5C842" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 20h20M12 3v13M12 5L5 15h7M12 8l5 7h-5" />
            </svg>
          </div>
          <div>
            <p className="text-navy-400 text-xs uppercase tracking-widest mb-2">Room code</p>
            <p className="font-bold text-5xl text-navy-800 tracking-[0.3em]">{code}</p>
          </div>
          <p className="text-navy-400 text-sm">Share this code with your opponent</p>
          <div className="flex items-center gap-2 justify-center">
            <div className="w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
            <p className="text-navy-300 text-sm">Waiting for second player…</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Match over screen ───────────────────────────────────────────
  if (matchOver) {
    const won = myScore > opponentScore
    const tied = myScore === opponentScore
    return (
      <div className="min-h-screen bg-sand-100 flex flex-col items-center justify-center gap-6 px-6">
        <div className="bg-white rounded-3xl shadow-md border border-sand-200 px-8 py-10 w-full max-w-sm flex flex-col items-center gap-5">
          <div className="text-5xl">{won ? '🏆' : tied ? '🤝' : '⚓'}</div>
          <h2 className="font-bold text-4xl text-navy-800">
            {won ? 'You win!' : tied ? "It's a tie" : 'You lose'}
          </h2>
          <div className="flex gap-10 items-center">
            <div className="text-center">
              <p className="font-bold text-5xl text-gold-500">{myScore}</p>
              <p className="text-navy-400 text-xs mt-1">You</p>
            </div>
            <p className="text-navy-300 text-xl font-bold">vs</p>
            <div className="text-center">
              <p className="font-bold text-5xl text-navy-300">{opponentScore}</p>
              <p className="text-navy-400 text-xs mt-1">Opponent</p>
            </div>
          </div>
          {opponentDisconnected && (
            <p className="text-navy-300 text-sm">Opponent disconnected</p>
          )}
          <a
            href="/match"
            className="w-full py-4 rounded-2xl bg-gold-400 text-navy-900 font-bold text-center text-base active:scale-95 transition-transform mt-2"
          >
            Play again
          </a>
          <a href="/" className="text-navy-400 text-sm">Back to solo game</a>
        </div>
      </div>
    )
  }

  // ── In-game view (dark — signals competition mode) ──────────────
  return (
    <div className="min-h-screen bg-navy-950 flex flex-col">
      {/* Match bar */}
      <div className="flex items-center justify-between px-5 h-16 bg-navy-900 border-b border-navy-800">
        <div className="text-center min-w-[52px]">
          <p className="font-bold text-3xl text-white leading-none">{myScore}</p>
          <p className="text-slate-500 text-[10px] uppercase tracking-wider mt-0.5">You</p>
        </div>

        <div className={`flex flex-col items-center gap-0.5 ${urgent ? 'text-red-400' : 'text-gold-400'}`}>
          {urgent && <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />}
          <span className="font-bold text-2xl leading-none">{timerStr}</span>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Q {questionIndex + 1}/{questions.length}
          </p>
        </div>

        <div className="text-center min-w-[52px]">
          <p className="font-bold text-3xl text-slate-400 leading-none">{opponentScore}</p>
          <p className="text-slate-500 text-[10px] uppercase tracking-wider mt-0.5">Rival</p>
        </div>
      </div>

      {/* Question */}
      {currentQuestion ? (
        <div className="flex flex-col flex-1 px-4 py-5 gap-4">
          <p className="text-[19px] font-semibold text-white leading-snug">{currentQuestion.text}</p>
          <div className="flex flex-col gap-3">
            {(currentQuestion.options as Array<{ id: number; text: string }>).map((opt, idx) => {
              let cls = 'bg-navy-800 border-navy-700 text-white'
              if (isAnswered) {
                if (correctIndex !== null && opt.id === correctIndex) cls = 'bg-green-500 border-green-500 text-white'
                else if (opt.id === selectedIndex) cls = 'bg-red-500 border-red-500 text-white'
              }
              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id)}
                  disabled={isAnswered}
                  className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 text-left text-[15px] font-medium transition-colors duration-100 flex items-center gap-3 ${cls}`}
                >
                  <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold flex-shrink-0 opacity-60">
                    {LETTERS[idx]}
                  </span>
                  {opt.text}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          All questions answered!
        </div>
      )}
    </div>
  )
}
