import { describe, expect, it } from 'vitest'
import {
  SCORING_CONFIG,
  calculateWordScore,
  sumWordScores,
} from './scoring'

describe('calculateWordScore', () => {
  it('retorna pontuação máxima para resposta imediata', () => {
    expect(calculateWordScore(0)).toBe(SCORING_CONFIG.BASE_POINTS)
  })

  it('tempo menor → pontuação maior', () => {
    expect(calculateWordScore(2000)).toBeGreaterThan(calculateWordScore(8000))
  })

  it('5 segundos → 75 pontos', () => {
    expect(calculateWordScore(5000)).toBe(75)
  })

  it('10 segundos → 50 pontos', () => {
    expect(calculateWordScore(10000)).toBe(50)
  })

  it('nunca retorna abaixo do mínimo', () => {
    for (const ms of [30000, 60000, 120000]) {
      expect(calculateWordScore(ms)).toBeGreaterThanOrEqual(
        SCORING_CONFIG.MINIMUM_POINTS,
      )
    }
  })

  it('arredonda para inteiro', () => {
    expect(Number.isInteger(calculateWordScore(3333))).toBe(true)
  })
})

describe('sumWordScores', () => {
  it('soma a pontuação de várias palavras', () => {
    const total = sumWordScores([0, 5000, 10000])
    expect(total).toBe(100 + 75 + 50)
  })

  it('retorna 0 para lista vazia', () => {
    expect(sumWordScores([])).toBe(0)
  })
})
