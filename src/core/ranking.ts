export interface RankingEntry {
  studentId: string | null
  name: string
  bestScore: number
  wordsCorrect: number
  /** Data do resultado que gerou a melhor pontuação */
  date: string
}

export interface RankResult {
  score: number
  wordsCorrect: number
}

/**
 * Atualiza o ranking com o resultado de um aluno.
 * Mantém apenas a melhor pontuação por aluno.
 *
 * Regra de empate (cronológica): em caso de pontuação igual, quem
 * registrou primeiro (data mais antiga) fica à frente.
 *
 * Retorna o novo ranking ordenado.
 */
export function upsertRankingEntry(
  ranking: RankingEntry[],
  studentId: string | null,
  name: string,
  result: RankResult,
  now: string,
  maxEntries = 10,
): RankingEntry[] {
  const existing = ranking.find((e) => e.studentId === studentId)
  let updated: RankingEntry[]

  if (existing) {
    updated =
      result.score > existing.bestScore
        ? ranking.map((e) =>
            e.studentId === studentId
              ? {
                  ...e,
                  bestScore: result.score,
                  wordsCorrect: result.wordsCorrect,
                  date: now,
                }
              : e,
          )
        : ranking
  } else {
    updated = [
      ...ranking,
      {
        studentId,
        name,
        bestScore: result.score,
        wordsCorrect: result.wordsCorrect,
        date: now,
      },
    ]
  }

  return updated
    .sort((a, b) => {
      if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore
      return a.date.localeCompare(b.date)
    })
    .slice(0, maxEntries)
}

/** Retorna a posição (1-based) de um aluno no ranking, ou null se ausente. */
export function getRankingPosition(
  ranking: RankingEntry[],
  studentId: string | null,
): number | null {
  const index = ranking.findIndex((e) => e.studentId === studentId)
  return index === -1 ? null : index + 1
}
