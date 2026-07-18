// 1 point per correct answer regardless of difficulty
export function calculateScore(_difficulty: unknown, correct: boolean): number {
  return correct ? 1 : 0
}

// Speed bonus still applies for match racing (max 1 bonus point)
export function calculateSpeedBonus(_difficulty: unknown, elapsedMs: number): number {
  const cutoffMs = 10_000
  if (elapsedMs >= cutoffMs) return 0
  return 1
}
