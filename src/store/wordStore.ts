import { create } from 'zustand'
import { createId, readStorage, writeStorage } from '@/storage/localStorage'
import type { Word, WordList } from '@/core/types'
import { isValidWord, normalizeWord } from '@/core/words'
import { buildSeedData } from '@/data/defaultData'

interface WordState {
  words: Word[]
  lists: WordList[]
  addWord: (text: string, listId: string) => string | null
  renameWord: (id: string, text: string) => boolean
  removeWord: (id: string) => void
  addList: (name: string) => WordList
  renameList: (id: string, name: string) => void
  removeList: (id: string) => void
  getListWords: (listId: string) => Word[]
  resolveListIds: (listId: string) => string[]
}

function load(): { words: Word[]; lists: WordList[] } {
  const seed = buildSeedData()
  const words = readStorage<Word[] | null>('words', null)
  const lists = readStorage<WordList[] | null>('lists', null)

  if (words === null || lists === null) {
    writeStorage('words', seed.words)
    writeStorage('lists', seed.lists)
    return seed
  }

  // Garante que toda lista referencie palavras que existam
  const validIds = new Set(words.map((w) => w.id))
  const sanitizedLists = lists.map((l) => ({
    ...l,
    wordIds: l.wordIds.filter((id) => validIds.has(id)),
  }))
  return { words, lists: sanitizedLists }
}

function persist(state: { words: Word[]; lists: WordList[] }) {
  writeStorage('words', state.words)
  writeStorage('lists', state.lists)
}

export const useWordStore = create<WordState>()((set, get) => ({
  ...load(),

  addWord: (text, listId) => {
    const normalized = normalizeWord(text)
    if (!isValidWord(normalized)) return null

    const word: Word = { id: createId(), text: normalized }
    let newId: string | null = null

    set((state) => {
      const exists = state.words.some(
        (w) => w.text === normalized && state.lists
          .find((l) => l.id === listId)?.wordIds.includes(w.id),
      )
      if (exists) return state

      const lists = state.lists.map((l) =>
        l.id === listId ? { ...l, wordIds: [...l.wordIds, word.id] } : l,
      )
      newId = word.id
      const next = { words: [...state.words, word], lists }
      persist(next)
      return next
    })
    return newId
  },

  renameWord: (id, text) => {
    const normalized = normalizeWord(text)
    if (!isValidWord(normalized)) return false

    let ok = true
    set((state) => {
      if (!state.words.some((w) => w.id === id)) {
        ok = false
        return state
      }
      const next = {
        words: state.words.map((w) => (w.id === id ? { ...w, text: normalized } : w)),
        lists: state.lists,
      }
      persist(next)
      return next
    })
    return ok
  },

  removeWord: (id) => {
    set((state) => {
      const next = {
        words: state.words.filter((w) => w.id !== id),
        lists: state.lists.map((l) => ({
          ...l,
          wordIds: l.wordIds.filter((wid) => wid !== id),
        })),
      }
      persist(next)
      return next
    })
  },

  addList: (name) => {
    const list: WordList = { id: createId(), name: name.trim(), wordIds: [] }
    set((state) => {
      const next = { words: state.words, lists: [...state.lists, list] }
      persist(next)
      return next
    })
    return list
  },

  renameList: (id, name) => {
    set((state) => {
      const next = {
        words: state.words,
        lists: state.lists.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)),
      }
      persist(next)
      return next
    })
  },

  removeList: (id) => {
    set((state) => {
      const next = {
        words: state.words,
        lists: state.lists.filter((l) => l.id !== id),
      }
      persist(next)
      return next
    })
  },

  getListWords: (listId) => {
    const { words, lists } = get()
    const list = lists.find((l) => l.id === listId)
    if (!list) return []
    const byId = new Map(words.map((w) => [w.id, w]))
    return list.wordIds
      .map((wid) => byId.get(wid))
      .filter((w): w is Word => w !== undefined)
  },

  resolveListIds: (listId) => {
    const { lists } = get()
    return lists.find((l) => l.id === listId)?.wordIds ?? []
  },
}))
