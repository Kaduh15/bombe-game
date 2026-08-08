import { create } from 'zustand'
import { readStorage, writeStorage } from '@/storage/localStorage'

export const TIME_OPTIONS = [10, 15, 30, 45, 60, 90, 120] as const
export const BONUS_OPTIONS = [0, 1, 2, 3, 5] as const

interface SetupState {
  timeTotal: number
  bonusTime: number
  listId: string
  rankingMode: boolean
  studentId: string | null
  setTime: (time: number) => void
  setBonus: (bonus: number) => void
  setList: (listId: string) => void
  setRankingMode: (value: boolean) => void
  setStudent: (studentId: string | null) => void
}

function load() {
  return readStorage<{
    timeTotal: number
    bonusTime: number
    listId: string
    rankingMode: boolean
  }>('setup', {
    timeTotal: 60,
    bonusTime: 2,
    listId: '',
    rankingMode: false,
  })
}

function persistDraft(state: {
  timeTotal: number
  bonusTime: number
  listId: string
  rankingMode: boolean
}) {
  writeStorage('setup', {
    timeTotal: state.timeTotal,
    bonusTime: state.bonusTime,
    listId: state.listId,
    rankingMode: state.rankingMode,
  })
}

const initial = load()

export const useSetupStore = create<SetupState>()((set) => ({
  timeTotal: initial.timeTotal,
  bonusTime: initial.bonusTime,
  listId: initial.listId,
  rankingMode: initial.rankingMode,
  studentId: null,

  setTime: (timeTotal) => {
    set((state) => {
      const next = { ...state, timeTotal }
      persistDraft(next)
      return next
    })
  },

  setBonus: (bonusTime) => {
    set((state) => {
      const next = { ...state, bonusTime }
      persistDraft(next)
      return next
    })
  },

  setList: (listId) => {
    set((state) => {
      const next = { ...state, listId }
      persistDraft(next)
      return next
    })
  },

  setRankingMode: (rankingMode) => {
    set((state) => {
      const next = { ...state, rankingMode }
      persistDraft(next)
      return next
    })
  },

  setStudent: (studentId) => set({ studentId }),
}))
