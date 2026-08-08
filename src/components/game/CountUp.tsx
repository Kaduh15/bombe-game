import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface CountUpProps {
  value: number
  duration?: number
  className?: string
}

/**
 * Número que anima de 0 até `value` ao montar (contagem).
 */
export function CountUp({ value, duration = 1200, className = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.textContent = String(value)
      return
    }
    const obj = { n: 0 }
    animate(obj, {
      n: value,
      duration,
      ease: 'out(3)',
      onUpdate: () => {
        el.textContent = String(Math.round(obj.n))
      },
    })
  }, [value, duration, reduced])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      0
    </span>
  )
}
