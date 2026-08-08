import { describe, expect, it } from 'vitest'
import { buildWordStack, popNextWord, shuffle } from './words'
import type { Word } from './types'

const words: Word[] = Array.from({ length: 50 }, (_, i) => ({
  id: String(i),
  text: `PALAVRA${i}`,
}))

describe('shuffle', () => {
  it('não modifica o array original', () => {
    const original = [...words]
    shuffle(words)
    expect(words).toEqual(original)
  })

  it('retorna um array com os mesmos elementos', () => {
    const shuffled = shuffle(words)
    expect(new Set(shuffled.map((w) => w.id))).toEqual(
      new Set(words.map((w) => w.id)),
    )
  })
})

describe('buildWordStack', () => {
  it('embaralha a lista de palavras', () => {
    const stack = buildWordStack(words)
    expect(stack).toHaveLength(words.length)
    expect(new Set(stack.map((w) => w.id)).size).toBe(words.length)
  })

  it('limita o total quando limit é informado', () => {
    const stack = buildWordStack(words, 10)
    expect(stack).toHaveLength(10)
  })
})

describe('popNextWord', () => {
  it('retorna a primeira palavra e o restante da pilha', () => {
    const stack = buildWordStack(words, 3)
    const { next, remaining } = popNextWord(stack)
    expect(next).toBe(stack[0])
    expect(remaining).toHaveLength(2)
  })

  it('retorna null quando a pilha está vazia', () => {
    const { next, remaining } = popNextWord([])
    expect(next).toBeNull()
    expect(remaining).toEqual([])
  })
})
