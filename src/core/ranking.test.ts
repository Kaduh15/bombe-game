import { describe, expect, it } from 'vitest'
import { getRankingPosition, upsertRankingEntry } from './ranking'

const now = () => new Date(0).toISOString()

describe('upsertRankingEntry', () => {
  it('insere novo aluno ordenado por pontuação', () => {
    let ranking = upsertRankingEntry([], '1', 'João', { score: 300, wordsCorrect: 10 }, now())
    ranking = upsertRankingEntry(ranking, '2', 'Maria', { score: 500, wordsCorrect: 15 }, now())
    ranking = upsertRankingEntry(ranking, '3', 'Pedro', { score: 200, wordsCorrect: 8 }, now())

    expect(ranking.map((e) => e.name)).toEqual(['Maria', 'João', 'Pedro'])
  })

  it('pontuação maior → posição maior', () => {
    let ranking = upsertRankingEntry([], '1', 'A', { score: 100, wordsCorrect: 5 }, now())
    ranking = upsertRankingEntry(ranking, '2', 'B', { score: 300, wordsCorrect: 9 }, now())
    expect(getRankingPosition(ranking, '2')).toBe(1)
    expect(getRankingPosition(ranking, '1')).toBe(2)
  })

  it('mantém apenas a melhor pontuação por aluno', () => {
    let ranking = upsertRankingEntry([], '1', 'João', { score: 200, wordsCorrect: 8 }, now())
    ranking = upsertRankingEntry(ranking, '1', 'João', { score: 150, wordsCorrect: 6 }, now())
    expect(ranking).toHaveLength(1)
    expect(ranking[0].bestScore).toBe(200)

    ranking = upsertRankingEntry(ranking, '1', 'João', { score: 400, wordsCorrect: 12 }, now())
    expect(ranking[0].bestScore).toBe(400)
  })

  it('empate é resolvido por ordem cronológica', () => {
    const earlier = new Date(0).toISOString()
    const later = new Date(1000).toISOString()
    let ranking = upsertRankingEntry([], '1', 'A', { score: 100, wordsCorrect: 5 }, earlier)
    ranking = upsertRankingEntry(ranking, '2', 'B', { score: 100, wordsCorrect: 5 }, later)
    expect(ranking.map((e) => e.name)).toEqual(['A', 'B'])
  })

  it('limita o número de entradas', () => {
    let ranking: ReturnType<typeof upsertRankingEntry> = []
    for (let i = 0; i < 15; i++) {
      ranking = upsertRankingEntry(
        ranking,
        String(i),
        `Aluno ${i}`,
        { score: i, wordsCorrect: 1 },
        now(),
      )
    }
    expect(ranking).toHaveLength(10)
  })
})
