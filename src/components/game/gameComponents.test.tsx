import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TimerBar } from './TimerBar'
import { ScoreDisplay } from './ScoreDisplay'
import { WordDisplay } from './WordDisplay'

describe('TimerBar', () => {
  it('exibe o rótulo de tempo', () => {
    render(<TimerBar ratio={1} label="60s" />)
    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      'Tempo restante: 60s',
    )
    expect(screen.getByText('60s')).toBeInTheDocument()
  })

  it('preenche a barra proporcionalmente ao tempo restante', () => {
    const { container } = render(<TimerBar ratio={0.5} label="30s" />)
    const bar = container.querySelector('.bg-secondary, .bg-warning, .bg-error')
    expect(bar).toHaveStyle({ width: '50%' })
  })
})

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
