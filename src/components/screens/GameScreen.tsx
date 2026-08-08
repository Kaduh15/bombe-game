import { useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'
import { Countdown } from '@/components/game/Countdown'
import { PlayingScreen } from '@/components/game/PlayingScreen'
import { Explosion } from '@/components/game/Explosion'
import { ResultScreen } from '@/components/screens/ResultScreen'

/**
 * Orquestra o fluxo da partida conforme a fase do estado.
 */
export function GameScreen() {
  const phase = useGameStore((s) => s.state.phase)
  const dispatch = useGameStore((s) => s.dispatch)
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)

  switch (phase) {
    case 'COUNTDOWN':
      return (
        <Countdown
          soundEnabled={soundEnabled}
          onComplete={() =>
            dispatch({ type: 'COUNTDOWN_COMPLETE', nowMs: performance.now() })
          }
        />
      )

    case 'PLAYING':
      return <PlayingScreen />

    case 'TIME_UP':
      return (
        <Explosion
          soundEnabled={soundEnabled}
          onComplete={() => dispatch({ type: 'EXPLOSION_COMPLETE' })}
        />
      )

    case 'RESULT':
      return <ResultScreen />

    default:
      return null
  }
}
