import { useEffect, useRef } from 'react'

/**
 * Executa um clock em intervalos regulares chamando onTick com o tempo
 * decorrido (ms) desde o último tick. Corrige deriva de tempo usando
 * performance.now para manter o cronômetro preciso.
 */
export function useGameClock(
  active: boolean,
  onTick: (deltaMs: number) => void,
  tickIntervalMs = 100,
): void {
  const onTickRef = useRef(onTick)
  onTickRef.current = onTick

  useEffect(() => {
    if (!active) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const delta = now - last
      last = now
      onTickRef.current(delta)
    }, tickIntervalMs)
    return () => window.clearInterval(id)
  }, [active, tickIntervalMs])
}
