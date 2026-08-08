export const SCORING_CONFIG = {
  /** Pontos base por palavra */
  BASE_POINTS: 100,
  /** Pontos perdidos por segundo de espera */
  PENALTY_PER_SECOND: 5,
  /** Pontuação mínima por palavra (nunca zera) */
  MINIMUM_POINTS: 10,
} as const

/**
 * Calcula a pontuação de uma palavra com base no tempo de resposta.
 *
 * Fórmula: max(MIN, BASE - tempoEmSegundos × PENALTY)
 *
 * Exemplos:
 *   0s  → 100 pts
 *   5s  → 75 pts
 *   10s → 50 pts
 *   18s → 10 pts (mínimo)
 */
export function calculateWordScore(timeElapsedMs: number): number {
  const { BASE_POINTS, PENALTY_PER_SECOND, MINIMUM_POINTS } = SCORING_CONFIG
  const timeElapsedSeconds = timeElapsedMs / 1000
  const raw = BASE_POINTS - timeElapsedSeconds * PENALTY_PER_SECOND
  return Math.max(MINIMUM_POINTS, Math.round(raw))
}

/**
 * Soma a pontuação de todas as palavras acertadas.
 */
export function sumWordScores(timesElapsedMs: number[]): number {
  return timesElapsedMs.reduce(
    (sum, t) => sum + calculateWordScore(t),
    0,
  )
}
