import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ScoreDisplay } from './ScoreDisplay'
import { WordDisplay } from './WordDisplay'

describe('ScoreDisplay', () => {
  it('exibe pontuação e palavras corretas', () => {
    render(<ScoreDisplay score={125} wordsCorrect={3} />)
    expect(screen.getByText('125')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })
})

describe('WordDisplay', () => {
  it('exibe a palavra em destaque', () => {
    render(<WordDisplay word="BOLA" />)
    expect(screen.getByText('BOLA')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveAttribute(
      'aria-label',
      'Leia a palavra BOLA',
    )
  })
})
