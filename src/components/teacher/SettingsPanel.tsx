import { useSettingsStore } from '@/store/settingsStore'
import { playSound } from '@/audio/sounds'

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-surface-2 px-4 py-3">
      <div>
        <p className="font-bold text-ink">{label}</p>
        <p className="text-sm text-ink-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => {
          onChange(!checked)
          if (checked) playSound('click')
        }}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-secondary' : 'bg-surface'
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${
            checked ? 'left-7' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export function SettingsPanel() {
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled)
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <h2 className="font-word text-2xl text-ink">Ajustes</h2>
      <Toggle
        label="Som"
        description="Efeitos sonoros da partida"
        checked={soundEnabled}
        onChange={setSoundEnabled}
      />
      <Toggle
        label="Reduzir animações"
        description="Menos movimento para conforto visual"
        checked={reducedMotion}
        onChange={setReducedMotion}
      />
    </div>
  )
}
