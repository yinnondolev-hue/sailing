export type DifficultyLevel = 'deckhand' | 'day_skipper' | 'coastal_skipper' | 'ocean_master'

export type QuestionCategory =
  | 'rules_of_road'
  | 'basic_navigation'
  | 'safety_basics'
  | 'weather_basics'
  | 'coastal_navigation'
  | 'engine_maintenance'
  | 'advanced_weather'
  | 'passage_planning'
  | 'emergency_procedures'
  | 'celestial_navigation'
  | 'heavy_weather_tactics'
  | 'ocean_racing'

export type SubscriptionTier = 'free' | 'premium' | 'pro'

export interface Question {
  id: string
  text: string
  options: QuestionOption[]
  correctIndex: number
  explanation: string
  difficulty: DifficultyLevel
  category: QuestionCategory
  isPremium: boolean
}

export interface QuestionOption {
  id: number
  text: string
}

export interface Player {
  id: string
  username: string
  rank: DifficultyLevel
  highScore: number
  questionsAnswered: number
  correctAnswers: number
  streakCurrent: number
  streakBest: number
  lastPlayedDate: string | null
  subscriptionTier: SubscriptionTier
}

export interface GameSession {
  id: string
  playerId: string
  score: number
  correct: number
  total: number
  seed: string
  mode: 'solo' | 'regatta' | 'match'
  startedAt: string
  completedAt: string | null
}

export interface AnswerResult {
  correct: boolean
  correctIndex: number
  explanation: string
  scoreAwarded: number
  newScore: number
  rankProgress: RankProgress
}

export interface RankProgress {
  currentRank: DifficultyLevel
  nextRank: DifficultyLevel | null
  correctAnswersToNextRank: number | null
  totalCorrectAnswers: number
}

export interface RegattaChallenge {
  id: string
  shareCode: string
  seed: string
  questionIds: string[]
  expiresAt: string
}

export interface RegattaResult {
  playerId: string
  username: string
  score: number
  timeMs: number
  completedAt: string
}

export interface MatchRoom {
  id: string
  roomCode: string
  hostId: string
  status: 'waiting' | 'in_progress' | 'completed'
  players: MatchRoomPlayer[]
}

export interface MatchRoomPlayer {
  playerId: string
  username: string
  score: number
}

// Category unlock map — which rank unlocks which categories
export const CATEGORY_UNLOCKS: Record<DifficultyLevel, QuestionCategory[]> = {
  deckhand: ['rules_of_road', 'basic_navigation', 'safety_basics'],
  day_skipper: ['weather_basics', 'coastal_navigation', 'engine_maintenance'],
  coastal_skipper: ['advanced_weather', 'passage_planning', 'emergency_procedures'],
  ocean_master: ['celestial_navigation', 'heavy_weather_tactics', 'ocean_racing'],
}

export const RANK_THRESHOLDS: Record<DifficultyLevel, number> = {
  deckhand: 0,
  day_skipper: 100,
  coastal_skipper: 200,
  ocean_master: 300,
}

export interface ConsentSettings {
  analytics: boolean
  marketing: boolean
  updatedAt: string | null
}

export interface FriendRequest {
  id: string
  requesterId: string
  addresseeId: string
  status: 'pending' | 'accepted'
  createdAt: string
}

export interface FriendLeaderboardEntry {
  playerId: string
  username: string
  rank: DifficultyLevel
  correctAnswers: number
  streakCurrent: number
}
