import { create } from 'zustand'
import type { GameConfig, Student, Word } from '@/core/types'
import { gameReducer, initialGameState, type GameEvent, type GameState } from '@/core/engine'
import { useRankingStore } from './rankingStore'

interface GameStore {
  state: GameState
  dispatch: (event: GameEvent) => void
  startGame: (config: GameConfig, student: Student | null, words: Word[]) => void
  resetToIdle: () => void
  goToSetup: () => void
}

function onGameFinished(prev: GameState, next: GameState) {
  if (prev.phase === 'TIME_UP' && next.phase === 'RESULT') {
    const { config, studentId, studentName, score, wordsCorrect } = next
    if (config.rankingMode && studentId) {
      useRankingStore
        .getState()
        .recordResult({
          studentId,
          name: studentName ?? 'Aluno',
          score,
          wordsCorrect: wordsCorrect.length,
        })
    }
  }
}

export const useGameStore = create<GameStore>()((set, get) => ({
  state: initialGameState(),

  dispatch: (event) => {
    const prev = get().state
    const next = gameReducer(prev, event)
    if (next !== prev) {
      set({ state: next })
      onGameFinished(prev, next)
    }
  },

  startGame: (config, student, words) => {
    get().dispatch({
      type: 'START_GAME',
      config,
      words,
      studentId: student?.id ?? null,
      studentName: student?.name ?? null,
    })
  },

  resetToIdle: () => set({ state: initialGameState() }),

  goToSetup: () => get().dispatch({ type: 'GO_TO_SETUP' }),
}))
