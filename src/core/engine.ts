import type { GameConfig, GamePhase, Word } from './types'
import { calculateWordScore } from './scoring'
import { buildWordStack, popNextWord } from './words'

export interface GameState {
  phase: GamePhase
  config: GameConfig
  timeRemainingMs: number
  totalTimeMs: number
  /** Todas as palavras da partida (usado para recompor a pilha) */
  pool: Word[]
  /** Pilha de palavras restantes */
  stack: Word[]
  currentWord: Word | null
  wordStartTimeMs: number
  wordsCorrect: string[]
  wordDurationsMs: number[]
  score: number
  studentId: string | null
  studentName: string | null
  /** Feedback visual do último acerto */
  feedback: 'none' | 'correct'
  lastGain: { points: number; bonusTime: number } | null
}

export type GameEvent =
  | {
      type: 'START_GAME'
      config: GameConfig
      words: Word[]
      studentId: string | null
      studentName: string | null
    }
  | { type: 'COUNTDOWN_COMPLETE'; nowMs: number }
  | { type: 'TICK'; deltaMs: number }
  | { type: 'VALIDATE_WORD'; nowMs: number }
  | { type: 'NEXT_WORD'; nowMs: number }
  | { type: 'EXPLOSION_COMPLETE' }
  | { type: 'PLAY_AGAIN'; nowMs: number }
  | { type: 'GO_TO_SETUP' }
  | { type: 'RESET' }

export function initialGameState(): GameState {
  return {
    phase: 'IDLE',
    config: {
      timeTotal: 60,
      bonusTime: 0,
      listId: '',
      rankingMode: false,
      soundEnabled: true,
      reducedMotion: false,
    },
    timeRemainingMs: 0,
    totalTimeMs: 0,
    pool: [],
    stack: [],
    currentWord: null,
    wordStartTimeMs: 0,
    wordsCorrect: [],
    wordDurationsMs: [],
    score: 0,
    studentId: null,
    studentName: null,
    feedback: 'none',
    lastGain: null,
  }
}

function pickNextWord(state: GameState, nowMs: number): GameState {
  const { next, remaining } = popNextWord(state.stack)
  if (next) {
    return { ...state, stack: remaining, currentWord: next, wordStartTimeMs: nowMs }
  }
  // Pilha esgotada: recompor com o pool embaralhado
  const rebuilt = buildWordStack(state.pool)
  const { next: rebuiltNext, remaining: rebuiltRemaining } = popNextWord(rebuilt)
  if (rebuiltNext) {
    return {
      ...state,
      stack: rebuiltRemaining,
      currentWord: rebuiltNext,
      wordStartTimeMs: nowMs,
    }
  }
  return { ...state, currentWord: null }
}

function beginPlaying(state: GameState, nowMs: number): GameState {
  return {
    ...pickNextWord(state, nowMs),
    phase: 'PLAYING',
    timeRemainingMs: state.totalTimeMs,
  }
}

function reduceTime(state: GameState, deltaMs: number): GameState {
  const next = state.timeRemainingMs - deltaMs
  if (next <= 0) {
    return { ...state, timeRemainingMs: 0, phase: 'TIME_UP' }
  }
  return { ...state, timeRemainingMs: next }
}

export function gameReducer(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'START_GAME': {
      const stack = buildWordStack(event.words)
      return {
        ...initialGameState(),
        phase: 'COUNTDOWN',
        config: event.config,
        totalTimeMs: event.config.timeTotal * 1000,
        timeRemainingMs: event.config.timeTotal * 1000,
        pool: event.words,
        stack,
        studentId: event.studentId,
        studentName: event.studentName,
      }
    }

    case 'COUNTDOWN_COMPLETE':
      if (state.phase !== 'COUNTDOWN') return state
      return beginPlaying(state, event.nowMs)

    case 'TICK':
      if (state.phase !== 'PLAYING' && state.phase !== 'COUNTDOWN') return state
      return reduceTime(state, event.deltaMs)

    case 'VALIDATE_WORD': {
      if (state.phase !== 'PLAYING' || !state.currentWord) return state
      if (state.feedback === 'correct') return state
      const durationMs = event.nowMs - state.wordStartTimeMs
      const points = calculateWordScore(durationMs)
      const bonusTime = state.config.bonusTime
      const nextTime = state.timeRemainingMs + bonusTime * 1000
      return {
        ...state,
        feedback: 'correct',
        lastGain: { points, bonusTime },
        score: state.score + points,
        wordsCorrect: [...state.wordsCorrect, state.currentWord.text],
        wordDurationsMs: [...state.wordDurationsMs, durationMs],
        timeRemainingMs: nextTime,
      }
    }

    case 'NEXT_WORD':
      if (state.phase !== 'PLAYING' || state.feedback !== 'correct') return state
      return pickNextWord({ ...state, feedback: 'none', lastGain: null }, event.nowMs)

    case 'EXPLOSION_COMPLETE':
      if (state.phase !== 'TIME_UP') return state
      return { ...state, phase: 'RESULT' }

    case 'PLAY_AGAIN': {
      const stack = buildWordStack(state.pool)
      return {
        ...initialGameState(),
        phase: 'COUNTDOWN',
        config: state.config,
        totalTimeMs: state.config.timeTotal * 1000,
        timeRemainingMs: state.config.timeTotal * 1000,
        pool: state.pool,
        stack,
        studentId: state.studentId,
        studentName: state.studentName,
      }
    }

    case 'GO_TO_SETUP':
      return { ...initialGameState(), phase: 'SETUP' }

    case 'RESET':
      return initialGameState()

    default:
      return state
  }
}
