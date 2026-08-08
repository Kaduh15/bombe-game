import type { Word, WordList } from '@/core/types'

export interface SeedData {
  words: Word[]
  lists: WordList[]
}

function makeList(id: string, name: string, texts: string[]): { list: WordList; words: Word[] } {
  const words: Word[] = texts.map((text, i) => ({
    id: `${id}-w${i}`,
    text: text.toUpperCase(),
  }))
  const list: WordList = {
    id,
    name,
    wordIds: words.map((w) => w.id),
  }
  return { list, words }
}

export function buildSeedData(): SeedData {
  const result: SeedData = { words: [], lists: [] }

  const groups: Array<[string, string, string[]]> = [
    [
      'list-animais',
      'Animais',
      ['GATO', 'CACHORRO', 'PATO', 'PEIXE', 'VACA', 'GALINHA', 'TIGRE', 'LEAO', 'ELEFANTE', 'MACACO', 'CAVALO', 'PASSARO', 'SAPO', 'RATO', 'URSO', 'TARTARUGA'],
    ],
    [
      'list-frutas',
      'Frutas',
      ['BANANA', 'MACA', 'UVA', 'MELANCIA', 'MORANGO', 'LARANJA', 'ABACAXI', 'MAMAO', 'PERA', 'KIWI', 'LIMAO', 'MELAO'],
    ],
    [
      'list-simples',
      'Palavras Simples',
      ['BOLA', 'CASA', 'PATO', 'SOL', 'MAR', 'PAO', 'BOLO', 'GATO', 'DADO', 'FACA', 'JACA', 'MESA', 'TELA', 'LUZ', 'PE', 'CHA', 'BOI', 'RUA'],
    ],
    [
      'list-2-silabas',
      '2 Sílabas',
      ['BOLA', 'CASA', 'BOLO', 'PATO', 'GATO', 'JACA', 'MESA', 'PEIXE', 'CHAVE', 'BOLSA', 'FOGO', 'LUVA', 'BOTA', 'PATO', 'TIGRE'],
    ],
  ]

  for (const [id, name, texts] of groups) {
    const { list, words } = makeList(id, name, texts)
    result.lists.push(list)
    result.words.push(...words)
  }

  return result
}
