interface TimerBarProps {
  /** Fração de tempo restante: 1 (cheio) a 0 (vazio) */
  ratio: number
  label: string
}

/**
 * Barra de progresso do tempo com mudança de cor:
 * verde → amarelo → vermelho conforme o tempo acaba.
 */
export function TimerBar({ ratio, label }: TimerBarProps) {
  const clamped = Math.min(1, Math.max(0, ratio))
  const color =
    clamped > 0.5
      ? 'bg-secondary'
      : clamped > 0.2
        ? 'bg-warning'
        : 'bg-error'

  return (
    <div className="flex items-center gap-3" role="timer" aria-label={`Tempo restante: ${label}`}>
      <div className="h-6 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div
          className={`h-full rounded-full ${color} transition-[width] duration-150 ease-linear`}
          style={{ width: `${clamped * 100}%` }}
        />
      </div>
      <span
        className={`font-word text-3xl tabular-nums ${clamped <= 0.2 ? 'text-error' : 'text-ink'}`}
      >
        {label}
      </span>
    </div>
  )
}
