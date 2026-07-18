import type { Player } from '@sailors-trivia/types'

const STORAGE_KEY = 'sailors_trivia_player'

export function getLocalPlayer(): Player {
  if (typeof window === 'undefined') return defaultPlayer()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return defaultPlayer()
  try {
    return JSON.parse(raw) as Player
  } catch {
    return defaultPlayer()
  }
}

export function saveLocalPlayer(player: Player): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(player))
}

function defaultPlayer(): Player {
  return {
    id: crypto.randomUUID(),
    username: 'Sailor',
    rank: 'deckhand',
    highScore: 0,
    questionsAnswered: 0,
    correctAnswers: 0,
    streakCurrent: 0,
    streakBest: 0,
    lastPlayedDate: null,
    subscriptionTier: 'free',
  }
}
