export interface StreakUpdate {
  streakCurrent: number
  streakBest: number
  maintained: boolean
}

export function updateStreak(
  lastPlayedDate: string | null,
  streakCurrent: number,
  streakBest: number,
  todayIso: string,
): StreakUpdate {
  if (!lastPlayedDate) {
    // First time playing
    return { streakCurrent: 1, streakBest: Math.max(1, streakBest), maintained: true }
  }

  const last = new Date(lastPlayedDate)
  const today = new Date(todayIso)
  const diffDays = Math.round((today.getTime() - last.getTime()) / 86_400_000)

  if (diffDays === 0) {
    // Already played today — no change
    return { streakCurrent, streakBest, maintained: true }
  }

  if (diffDays === 1) {
    // Consecutive day
    const next = streakCurrent + 1
    return { streakCurrent: next, streakBest: Math.max(next, streakBest), maintained: true }
  }

  // Missed day(s) — streak broken
  return { streakCurrent: 1, streakBest, maintained: false }
}
