import { useEffect, useRef } from 'react'
import { animate, createScope } from 'animejs'
import { playSound, playAmbient, type AmbientSound } from '@/audio/sounds'
import { useGameStore } from '@/store/gameStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useGameClock } from '@/hooks/useGameClock'
import { useValidateShortcut } from '@/hooks/useValidateShortcut'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Bomb, type BombIntensity } from '@/components/game/Bomb'
import { WordDisplay } from '@/components/game/WordDisplay'
import { ScoreDisplay } from '@/components/game/ScoreDisplay'
import { ValidateButton } from '@/components/game/ValidateButton'

function gainIntensity(ratio: number): BombIntensity {
  if (ratio <= 0.2) return 'critical'
  if (ratio <= 0.5) return 'warning'
  return 'calm'
}

function GainFeedback({ gain }: { gain: { points: number; bonusTime: number } | null }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!gain || reduced) return
    const scope = createScope({ root }).add(() => {
      animate('.gain-badge', {
        translateY: [10, -14],
        opacity: [0, 1, 1, 0],
        duration: 0.7,
        ease: 'out(3)',
      })
    })
    return () => scope.revert()
  }, [gain, reduced])

  if (!gain) return null

  return (
    <div ref={root} className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-3">
      <span className="gain-badge rounded-2xl bg-success/20 px-4 py-1 font-word text-3xl text-success">
        +{gain.points} pts
      </span>
      {gain.bonusTime > 0 && (
        <span className="gain-badge rounded-2xl bg-accent/20 px-4 py-1 font-word text-3xl text-accent">
          +{gain.bonusTime}s
        </span>
      )}
    </div>
  )
}

export function PlayingScreen() {
  const state = useGameStore((s) => s.state)
  const dispatch = useGameStore((s) => s.dispatch)
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)

  useGameClock(state.phase === 'PLAYING', (deltaMs) => {
    dispatch({ type: 'TICK', deltaMs })
  })

  const handleValidate = () => {
    dispatch({ type: 'VALIDATE_WORD', nowMs: performance.now() })
  }
  useValidateShortcut(state.phase === 'PLAYING', handleValidate)

  // Feedback sonoro de acerto
  useEffect(() => {
    if (state.feedback === 'correct' && soundEnabled) {
      playSound(state.lastGain?.bonusTime ? 'bonus' : 'correct')
    }
  }, [state.feedback, state.lastGain?.bonusTime, soundEnabled])

  // Avança para a próxima palavra após a animação de acerto
  useEffect(() => {
    if (state.phase !== 'PLAYING' || state.feedback !== 'correct') return
    const t = window.setTimeout(() => {
      dispatch({ type: 'NEXT_WORD', nowMs: performance.now() })
    }, 600)
    return () => window.clearTimeout(t)
  }, [state.phase, state.feedback, state.currentWord, dispatch])

  const remainingMs = Math.max(0, state.timeRemainingMs)
  const ratio = state.totalTimeMs > 0 ? remainingMs / state.totalTimeMs : 0
  const seconds = Math.ceil(remainingMs / 1000)
  const label = `${seconds}s`
  const intensity = gainIntensity(ratio)

  // Som ambiente do pavio queimando durante todo o jogo
  useEffect(() => {
    if (!soundEnabled) return
    const fuse = playAmbient('fuse', 0.26)
    return () => fuse?.stop(0.4)
  }, [soundEnabled])

  // Som de tremor: começa no warning e cresce até o critical
  const trembleRef = useRef<AmbientSound | null>(null)
  useEffect(() => {
    if (!soundEnabled) return
    if (intensity === 'warning' || intensity === 'critical') {
      trembleRef.current?.stop(0.1)
      trembleRef.current = playAmbient('tremble', intensity === 'critical' ? 0.35 : 0.2)
    } else {
      trembleRef.current?.stop(0.1)
      trembleRef.current = null
    }
    return () => {
      trembleRef.current?.stop(0.1)
      trembleRef.current = null
    }
  }, [soundEnabled, intensity])

  // Cresce o volume do tremor conforme o tempo esgota
  useEffect(() => {
    const t = trembleRef.current
    if (t) {
      t.setVolume(ratio <= 0.2 ? 0.45 : ratio <= 0.5 ? 0.28 : 0.16)
    }
  }, [ratio])

  return (
    <div className="relative flex h-full flex-col items-center gap-2 py-4">
      <GainFeedback gain={state.feedback === 'correct' ? state.lastGain : null} />

      <div className="flex w-full max-w-4xl items-start justify-end">
        <ScoreDisplay score={state.score} wordsCorrect={state.wordsCorrect.length} />
      </div>
      <div className="sr-only" role="timer" aria-label={`Tempo restante: ${label}`}>
        {label}
      </div>

      <div className="flex h-36 items-center justify-center md:h-52">
        <Bomb progress={1 - ratio} intensity={intensity} className="w-28 md:w-40" />
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center">
        <WordDisplay word={state.currentWord?.text ?? ''} correct={state.feedback === 'correct'} />
      </div>

      <div className="mb-2 flex w-full items-end justify-center gap-4 pb-2">
        <ValidateButton onClick={handleValidate} disabled={state.feedback === 'correct'} />
      </div>
    </div>
  )
}
