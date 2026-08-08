import type { Word } from './types'

/** Embaralha um array usando Fisher-Yates (não modifica o original). */
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

/**
 * Prepara a pilha de palavras da partida.
 * Retorna uma lista embaralhada; se `limit` for informado, limita o total.
 */
export function buildWordStack(
  words: readonly Word[],
  limit?: number,
): Word[] {
  const shuffled = shuffle(words)
  if (limit && limit > 0) {
    return shuffled.slice(0, limit)
  }
  return shuffled
}

/** Pega a próxima palavra e retorna a restante da pilha. */
export function popNextWord(stack: readonly Word[]): {
  next: Word | null
  remaining: Word[]
} {
  const [next, ...remaining] = stack
  return { next: next ?? null, remaining }
}

/** Normaliza texto de palavra (trim + uppercase). */
export function normalizeWord(text: string): string {
  return text.trim().toUpperCase()
}

/** Valida se um texto é uma palavra aceitável (letras, mínimo 1 caractere). */
export function isValidWord(text: string): boolean {
  const normalized = normalizeWord(text)
  return normalized.length > 0 && /^[A-ZÀ-Ú0-9'-]+$/.test(normalized)
}
