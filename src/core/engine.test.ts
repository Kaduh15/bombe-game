import { describe, expect, it } from 'vitest'
import { gameReducer, initialGameState } from './engine'
import type { GameConfig } from './types'

const config: GameConfig = {
  timeTotal: 60,
  bonusTime: 0,
  listId: 'l1',
  rankingMode: false,
  soundEnabled: true,
  reducedMotion: false,
}

const words = [
  { id: '1', text: 'BOLA' },
  { id: '2', text: 'CASA' },
  { id: '3', text: 'PATO' },
]

function startedState() {
  return gameReducer(initialGameState(), {
    type: 'START_GAME',
    config,
    words,
    studentId: 's1',
    studentName: 'Maria',
  })
}

describe('gameReducer', () => {
  it('START_GAME inicia na fase COUNTDOWN', () => {
    const state = startedState()
    expect(state.phase).toBe('COUNTDOWN')
    expect(state.timeRemainingMs).toBe(60000)
  })

  it('COUNTDOWN_COMPLETE inicia na fase PLAYING com primeira palavra', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 1000 })
    expect(state.phase).toBe('PLAYING')
    expect(state.currentWord).toBeDefined()
    expect(state.wordStartTimeMs).toBe(1000)
  })

  it('tempo esgotando → fase TIME_UP', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    state = gameReducer(state, { type: 'TICK', deltaMs: 61000 })
    expect(state.phase).toBe('TIME_UP')
    expect(state.timeRemainingMs).toBe(0)
  })

  it('acerto → próxima palavra (NEXT_WORD)', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    const firstWord = state.currentWord
    state = gameReducer(state, { type: 'VALIDATE_WORD', nowMs: 3000 })
    expect(state.feedback).toBe('correct')
    state = gameReducer(state, { type: 'NEXT_WORD', nowMs: 3500 })
    expect(state.feedback).toBe('none')
    expect(state.currentWord).not.toBe(firstWord)
  })

  it('acerto adiciona tempo extra configurado', () => {
    let state = gameReducer(initialGameState(), {
      type: 'START_GAME',
      config: { ...config, bonusTime: 2 },
      words,
      studentId: null,
      studentName: null,
    })
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    state = gameReducer(state, { type: 'TICK', deltaMs: 10000 })
    const before = state.timeRemainingMs
    state = gameReducer(state, { type: 'VALIDATE_WORD', nowMs: 15000 })
    expect(state.timeRemainingMs).toBe(before + 2000)
  })

  it('acerto acumula pontuação', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    state = gameReducer(state, { type: 'VALIDATE_WORD', nowMs: 2000 })
    expect(state.score).toBe(90) // 100 - 2s × 5
    expect(state.wordsCorrect).toEqual([state.currentWord!.text])
  })

  it('EXPLOSION_COMPLETE leva de TIME_UP para RESULT', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    state = gameReducer(state, { type: 'TICK', deltaMs: 61000 })
    state = gameReducer(state, { type: 'EXPLOSION_COMPLETE' })
    expect(state.phase).toBe('RESULT')
  })

  it('PLAY_AGAIN reinicia no COUNTDOWN mantendo configuração', () => {
    let state = startedState()
    state = gameReducer(state, { type: 'COUNTDOWN_COMPLETE', nowMs: 0 })
    state = gameReducer(state, { type: 'VALIDATE_WORD', nowMs: 1000 })
    state = gameReducer(state, { type: 'TICK', deltaMs: 61000 })
    state = gameReducer(state, { type: 'EXPLOSION_COMPLETE' })
    state = gameReducer(state, { type: 'PLAY_AGAIN', nowMs: 0 })
    expect(state.phase).toBe('COUNTDOWN')
    expect(state.score).toBe(0)
    expect(state.timeRemainingMs).toBe(60000)
  })

  it('ignora TICK fora das fases ativas', () => {
    const state = gameReducer(initialGameState(), { type: 'TICK', deltaMs: 1000 })
    expect(state.phase).toBe('IDLE')
  })
})
