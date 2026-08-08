import { useEffect } from 'react'

const INTERACTIVE_TAGS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'])

/**
 * Permite validar a palavra com Espaço ou Enter durante a partida.
 * Ignora quando o foco está em elementos interativos (o clique nativo
 * do botão já cuida desse caso, evitando acionamento duplo).
 */
export function useValidateShortcut(
  active: boolean,
  onValidate: () => void,
): void {
  useEffect(() => {
    if (!active) return

    const handler = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code !== 'Space' && e.key !== 'Enter') return
      const target = e.target as HTMLElement | null
      if (target && INTERACTIVE_TAGS.has(target.tagName)) return
      e.preventDefault()
      onValidate()
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [active, onValidate])
}
