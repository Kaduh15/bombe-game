import { useEffect, useRef } from 'react'
import { animate, createScope } from 'animejs'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface WordDisplayProps {
  word: string
  /** true após um acerto: destaca verde e prepara saída */
  correct?: boolean
  onEntered?: () => void
}

/**
 * Exibição da palavra atual, bem grande no centro.
 * Entrada com bounce; quando `correct`, fica verde.
 */
export function WordDisplay({ word, correct = false, onEntered }: WordDisplayProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const enteredRef = useRef(false)

  useEffect(() => {
    enteredRef.current = false
    if (reduced) {
      onEntered?.()
      return
    }
    const scope = createScope({ root }).add(() => {
      animate('.word-text', {
        scale: [0.4, 1.08, 1],
        opacity: [0, 1, 1],
        duration: 0.45,
        ease: 'out(3)',
        onComplete: () => {
          if (!enteredRef.current) {
            enteredRef.current = true
            onEntered?.()
          }
        },
      })
    })
    return () => scope.revert()
  }, [word, reduced, onEntered])

  return (
    <div ref={root} className="flex items-center justify-center">
      <div
        className={`word-text font-word text-[clamp(3.75rem,15vw,12.5rem)] leading-none tracking-wide text-ink drop-shadow-[0_8px_0_rgba(0,0,0,0.25)] transition-colors duration-200 [overflow-wrap:anywhere] ${
          correct ? 'text-success' : ''
        }`}
        role="status"
        aria-live="polite"
        aria-label={correct ? `Palavra ${word} acertada` : `Leia a palavra ${word}`}
      >
        {word}
      </div>
    </div>
  )
}
