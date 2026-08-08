import { useEffect, useRef, useState } from 'react'
import { animate, createScope } from 'animejs'
import { playSound } from '@/audio/sounds'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface CountdownProps {
  soundEnabled: boolean
  onComplete: () => void
}

const STEPS = ['3', '2', '1', 'VAI!']

/**
 * Contagem regressiva 3 → 2 → 1 → VAI!
 * Cada número entra com escala/fade e sai antes do próximo.
 */
export function Countdown({ soundEnabled, onComplete }: CountdownProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (soundEnabled) {
      playSound('tick')
    }

    const scope = createScope({ root }).add(() => {
      if (!reduced) {
        animate('.countdown-number', {
          scale: [0.3, 1.15, 1],
          opacity: [0, 1, 1],
          duration: 0.55,
          ease: 'out(3)',
        })
      }
    })
    void scope

    const timer = window.setInterval(() => {
      setIndex((prev) => {
        const next = prev + 1
        if (next >= STEPS.length) {
          window.clearInterval(timer)
          return prev
        }
        if (soundEnabled) {
          playSound(next === STEPS.length - 1 ? 'go' : 'tick')
        }
        return next
      })
    }, 800)

    const finish = window.setTimeout(() => {
      onCompleteRef.current()
    }, STEPS.length * 800)

    return () => {
      window.clearInterval(timer)
      window.clearTimeout(finish)
    }
  }, [reduced, soundEnabled])

  const current = STEPS[index]

  return (
    <div
      ref={root}
      className="flex min-h-[60vh] items-center justify-center"
      role="status"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div
        key={current}
        className="countdown-number font-word text-[12rem] leading-none text-accent drop-shadow-[0_10px_0_rgba(0,0,0,0.25)]"
      >
        {current}
      </div>
    </div>
  )
}
