import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Modal } from './Modal'

function ModalHarness() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Modal open={open} title="Título" onClose={() => setOpen(false)}>
        <button type="button">Ação 1</button>
        <button type="button">Ação 2</button>
      </Modal>
    </div>
  )
}

describe('Modal', () => {
  it('expõe role dialog, aria-modal e aria-labelledby', () => {
    render(<Modal open title="Confirmação" onClose={() => {}}>x</Modal>)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    const heading = screen.getByText('Confirmação')
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id)
  })

  it('restaura o foco para o elemento que abriu o modal ao fechar', () => {
    render(<ModalHarness />)
    const trigger = screen.getByText('Abrir')
    trigger.focus()
    fireEvent.click(trigger)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Fechar'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('fecha com a tecla Escape', () => {
    render(<ModalHarness />)
    fireEvent.click(screen.getByText('Abrir'))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('trava o Tab dentro do modal (faz wrap entre extremos)', () => {
    render(<Modal open title="Título" onClose={() => {}}>
      <button type="button">Ação 1</button>
      <button type="button">Ação 2</button>
    </Modal>)
    const buttons = screen.getAllByRole('button')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(first).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
  })
})
