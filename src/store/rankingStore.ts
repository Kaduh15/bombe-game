import { create } from 'zustand'
import { readStorage, writeStorage } from '@/storage/localStorage'
import type { RankingEntry } from '@/core/ranking'
import { upsertRankingEntry } from '@/core/ranking'

interface RankingState {
  ranking: RankingEntry[]
  recordResult: (result: {
    studentId: string | null
    name: string
    score: number
    wordsCorrect: number
  }) => void
}

function load(): RankingEntry[] {
  return readStorage<RankingEntry[]>('ranking', [])
}

export const useRankingStore = create<RankingState>()((set) => ({
  ranking: load(),

  recordResult: (result) => {
    set((state) => {
      const ranking = upsertRankingEntry(
        state.ranking,
        result.studentId,
        result.name,
        { score: result.score, wordsCorrect: result.wordsCorrect },
        new Date().toISOString(),
      )
      writeStorage('ranking', ranking)
      return { ranking }
    })
  },
}))
