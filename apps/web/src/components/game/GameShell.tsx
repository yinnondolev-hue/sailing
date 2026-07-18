'use client'
import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { LoadingScreen } from './LoadingScreen'
import { QuestionCard } from './QuestionCard'
import { ScoreBar } from './ScoreBar'
import { RankUpModal } from './RankUpModal'
import { ResultsScreen } from './ResultsScreen'
import { getLocalPlayer, saveLocalPlayer } from '@/lib/player'
import { BottomNav } from '@/components/BottomNav'

type GameState = 'loading' | 'question' | 'answered' | 'results'

interface Question {
  id: string
  text: string
  options: Array<{ id: number; text: string }>
  category: string
  imageUrl?: string | null
  correctIndex: number
}

interface SessionData {
  sessionId: string
  questionIds: string[]
  questions: Question[]
}

interface AnswerData {
  correct: boolean
  correctIndex: number
  explanation: string
  scoreAwarded: number
  newScore: number
  rankProgress: {
    currentRank: string
    nextRank: string | null
    correctAnswersToNextRank: number | null
    totalCorrectAnswers: number
  }
}

export function GameShell() {
  const [gameState, setGameState] = useState<GameState>('loading')
  const [session, setSession] = useState<SessionData | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [rank, setRank] = useState('deckhand')
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [correctIndex, setCorrectIndex] = useState<number | null>(null)
  const [showRankUp, setShowRankUp] = useState(false)
  const [newRank, setNewRank] = useState('')
  const [rankProgress, setRankProgress] = useState<AnswerData['rankProgress'] | null>(null)

  const [player] = useState(() => getLocalPlayer())

  const startSession = useCallback(async () => {
    setGameState('loading')
    setScore(0)
    setQuestionIndex(0)
    setSessionCorrect(0)
    setSelectedIndex(null)
    setCorrectIndex(null)

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: player.id, correctAnswers: player.correctAnswers }),
      })
      const data = await res.json()
      setSession(data)
      setCurrentQuestion(data.questions[0])
      setGameState('question')
    } catch {
      setGameState('loading')
    }
  }, [player.id, player.correctAnswers])

  useEffect(() => {
    startSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAnswer = useCallback(
    (selectedIdx: number) => {
      if (!session || !currentQuestion || gameState !== 'question') return

      const isCorrect = selectedIdx === currentQuestion.correctIndex
      const newScore = isCorrect ? score + 1 : score
      const newCorrectAnswers = isCorrect ? correctAnswers + 1 : correctAnswers

      // Instant visual feedback — no API wait
      setSelectedIndex(selectedIdx)
      setCorrectIndex(currentQuestion.correctIndex)
      setGameState('answered')
      if (isCorrect) {
        setScore(newScore)
        setSessionCorrect((n) => n + 1)
      }

      // Fire-and-forget scoring — updates score/rank when server responds
      fetch(`/api/sessions/${session.sessionId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          selectedIndex: selectedIdx,
          currentScore: score,
          correctAnswers,
        }),
      })
        .then((r) => r.json())
        .then((data: AnswerData) => {
          setScore(data.newScore)
          setRankProgress(data.rankProgress)
          if (data.correct) {
            const nextRankValue = data.rankProgress.currentRank
            if (nextRankValue !== rank) {
              setNewRank(nextRankValue)
              setShowRankUp(true)
            }
            setCorrectAnswers(data.rankProgress.totalCorrectAnswers)
            setRank(nextRankValue)
            saveLocalPlayer({
              ...player,
              correctAnswers: data.rankProgress.totalCorrectAnswers,
              rank: nextRankValue as any,
              highScore: Math.max(player.highScore, data.newScore),
            })
          }
        })
        .catch(() => {/* non-fatal */})

      // Advance after feedback delay — independent of API
      const delay = isCorrect ? 1200 : 1800
      setTimeout(() => {
        const nextIdx = questionIndex + 1
        if (nextIdx >= session.questions.length) {
          fetch(`/api/players/${player.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              correctAnswers: newCorrectAnswers,
              score: newScore,
              questionsAnsweredDelta: session.questions.length,
            }),
          }).catch(() => {})
          setGameState('results')
        } else {
          setQuestionIndex(nextIdx)
          setCurrentQuestion(session.questions[nextIdx]!)
          setSelectedIndex(null)
          setCorrectIndex(null)
          setGameState('question')
        }
      }, delay)
    },
    [session, currentQuestion, gameState, questionIndex, score, correctAnswers, rank, player],
  )

  if (gameState === 'loading' || !currentQuestion || !session) return <LoadingScreen />

  if (gameState === 'results') {
    return (
      <>
        <ResultsScreen
          score={score}
          correct={sessionCorrect}
          total={session.questions.length}
          rank={rank}
          correctAnswersToNextRank={rankProgress?.correctAnswersToNextRank ?? null}
          nextRank={rankProgress?.nextRank ?? null}
          onPlayAgain={startSession}
        />
        <BottomNav />
      </>
    )
  }

  return (
    <>
      <BottomNav />
      <ScoreBar
        score={score}
        rank={rank}
        streak={player.streakCurrent}
        questionIndex={questionIndex}
        totalQuestions={session.questions.length}
      />
      <AnimatePresence mode="wait">
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          questionIndex={questionIndex}
          total={session.questions.length}
          onAnswer={handleAnswer}
          isAnswered={gameState === 'answered'}
          correctIndex={correctIndex}
          selectedIndex={selectedIndex}
        />
      </AnimatePresence>
      <RankUpModal
        show={showRankUp}
        newRank={newRank}
        onDismiss={() => setShowRankUp(false)}
      />
    </>
  )
}
