import { useEffect, useState } from 'react'
import { useSettingsStore } from '@/store/settingsStore'

/**
 * Retorna true se animações devem ser reduzidas,
 * combinando a preferência do sistema e a configuração manual.
 */
export function useReducedMotion(): boolean {
  const manual = useSettingsStore((s) => s.reducedMotion)
  const [systemPrefers, setSystemPrefers] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  )

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const onChange = () => setSystemPrefers(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return manual || systemPrefers
}
