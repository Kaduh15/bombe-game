import { useEffect, useRef } from 'react'
import { animate, createScope } from 'animejs'
import { playSound } from '@/audio/sounds'
import { useGameStore } from '@/store/gameStore'
import { useRankingStore } from '@/store/rankingStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Button } from '@/components/ui/Button'
import { CountUp } from '@/components/game/CountUp'
import { RankingList } from '@/components/game/RankingList'

export function ResultScreen() {
  const state = useGameStore((s) => s.state)
  const dispatch = useGameStore((s) => s.dispatch)
  const ranking = useRankingStore((s) => s.ranking)
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)

  const showRanking = state.config.rankingMode
  const currentPosition = showRanking
    ? ranking.findIndex((e) => e.studentId === state.studentId) + 1
    : null

  useEffect(() => {
    if (soundEnabled) {
      playSound('gameover')
    }
    if (reduced) return
    const scope = createScope({ root }).add(() => {
      animate('.result-stagger', {
        opacity: [0, 1],
        translateY: [24, 0],
        duration: 0.5,
        delay: (target?: unknown) =>
          Number((target as HTMLElement | null)?.dataset.delay ?? 0) * 150,
        ease: 'out(3)',
      })
    })
    return () => scope.revert()
  }, [soundEnabled, reduced])

  const playAgain = () => {
    if (soundEnabled) playSound('click')
    dispatch({ type: 'PLAY_AGAIN', nowMs: performance.now() })
  }

  const goSetup = () => {
    if (soundEnabled) playSound('click')
    dispatch({ type: 'GO_TO_SETUP' })
  }

  return (
    <div ref={root} className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center gap-5 px-4 py-8">
      <div className="result-stagger" data-delay={0}>
        <div className="text-6xl" aria-hidden="true">
          💥
        </div>
        <h1 className="text-center font-word text-5xl text-ink drop-shadow-[0_4px_0_rgba(0,0,0,0.25)]">
          FIM!
        </h1>
      </div>

      {state.studentName && (
        <div className="result-stagger" data-delay={1}>
          <h2 className="text-center font-word text-4xl text-accent">
            {state.studentName}
          </h2>
        </div>
      )}

      <div className="result-stagger flex items-center gap-6" data-delay={2}>
        <div className="flex flex-col items-center rounded-2xl bg-surface p-5 shadow-lg">
          <span className="text-sm font-semibold uppercase text-ink-muted">Pontos</span>
          <CountUp value={state.score} className="font-word text-5xl text-accent" />
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-surface p-5 shadow-lg">
          <span className="text-sm font-semibold uppercase text-ink-muted">Palavras</span>
          <span className="font-word text-5xl text-secondary">
            {state.wordsCorrect.length}
          </span>
        </div>
      </div>

      {showRanking && ranking.length > 0 && (
        <div className="result-stagger w-full" data-delay={3}>
          <h3 className="mb-2 text-center font-word text-3xl text-ink">
            {currentPosition ? `${currentPosition}º lugar no ranking!` : 'Ranking'}
          </h3>
          <RankingList
            ranking={ranking}
            highlightId={currentPosition ? state.studentId : null}
          />
        </div>
      )}

      <div className="result-stagger mt-2 flex flex-wrap items-center justify-center gap-4" data-delay={4}>
        <Button variant="secondary" size="lg" onClick={playAgain}>
          🔄 JOGAR NOVAMENTE
        </Button>
        <Button variant="ghost" size="lg" onClick={goSetup}>
          ESCOLHER OUTRO ALUNO
        </Button>
      </div>
    </div>
  )
}
