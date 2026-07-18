import type { DifficultyLevel, QuestionCategory, RankProgress } from '@sailors-trivia/types'
import { CATEGORY_UNLOCKS, RANK_THRESHOLDS } from '@sailors-trivia/types'

const RANK_ORDER: DifficultyLevel[] = [
  'deckhand',
  'day_skipper',
  'coastal_skipper',
  'ocean_master',
]

export function getRank(correctAnswers: number): DifficultyLevel {
  let rank: DifficultyLevel = 'deckhand'
  for (const r of RANK_ORDER) {
    if (correctAnswers >= RANK_THRESHOLDS[r]) rank = r
  }
  return rank
}

export function getRankProgress(correctAnswers: number): RankProgress {
  const currentRank = getRank(correctAnswers)
  const currentIdx = RANK_ORDER.indexOf(currentRank)
  const nextRank = RANK_ORDER[currentIdx + 1] ?? null

  return {
    currentRank,
    nextRank,
    correctAnswersToNextRank: nextRank ? RANK_THRESHOLDS[nextRank] - correctAnswers : null,
    totalCorrectAnswers: correctAnswers,
  }
}

export function getUnlockedCategories(rank: DifficultyLevel): QuestionCategory[] {
  const unlocked: QuestionCategory[] = []
  for (const r of RANK_ORDER) {
    unlocked.push(...CATEGORY_UNLOCKS[r])
    if (r === rank) break
  }
  return unlocked
}
