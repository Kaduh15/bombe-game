import { create } from 'zustand'
import { readStorage, writeStorage } from '@/storage/localStorage'

export interface Settings {
  soundEnabled: boolean
  reducedMotion: boolean
}

interface SettingsState extends Settings {
  setSoundEnabled: (value: boolean) => void
  setReducedMotion: (value: boolean) => void
}

function load(): Settings {
  return readStorage<Settings>('settings', {
    soundEnabled: true,
    reducedMotion: false,
  })
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  ...load(),

  setSoundEnabled: (value) => {
    set((state) => {
      const next = { ...state, soundEnabled: value }
      writeStorage('settings', next)
      return next
    })
  },

  setReducedMotion: (value) => {
    set((state) => {
      const next = { ...state, reducedMotion: value }
      writeStorage('settings', next)
      return next
    })
  },
}))
