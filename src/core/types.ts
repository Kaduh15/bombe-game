export type GamePhase =
  | 'IDLE'
  | 'SETUP'
  | 'COUNTDOWN'
  | 'PLAYING'
  | 'TIME_UP'
  | 'EXPLOSION'
  | 'RESULT'

export interface GameConfig {
  /** Tempo total da partida em segundos */
  timeTotal: number
  /** Segundos adicionados por palavra acertada */
  bonusTime: number
  /** Lista de palavras selecionada */
  listId: string
  /** Modo ranking ativo */
  rankingMode: boolean
  /** Som ativado */
  soundEnabled: boolean
  /** Animações reduzidas */
  reducedMotion: boolean
}

export interface Word {
  id: string
  /** Texto da palavra em maiúsculas */
  text: string
}

export interface WordList {
  id: string
  name: string
  wordIds: string[]
}

export interface Student {
  id: string
  name: string
}

export interface GameResult {
  id: string
  studentId: string | null
  studentName: string | null
  score: number
  wordsCorrect: number
  timeRemaining: number
  words: string[]
  date: string
}
