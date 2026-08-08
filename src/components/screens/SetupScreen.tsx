import { useEffect, useRef, useState } from 'react'
import { animate, createScope } from 'animejs'
import { playSound } from '@/audio/sounds'
import { useGameStore } from '@/store/gameStore'
import { useSetupStore, TIME_OPTIONS, BONUS_OPTIONS } from '@/store/setupStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useWordStore } from '@/store/wordStore'
import { useStudentStore } from '@/store/studentStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Bomb } from '@/components/game/Bomb'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Student } from '@/core/types'

interface SetupScreenProps {
  onOpenAdmin: () => void
}

function SegmentedOption<T extends number | string>({
  options,
  value,
  onChange,
  format,
}: {
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  format?: (v: T) => string
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {options.map((opt) => {
        const selected = opt === value
        return (
          <button
            key={String(opt)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-lg font-bold transition-colors ${
              selected
                ? 'bg-accent text-bg shadow-lg shadow-accent/30'
                : 'bg-surface-2 text-ink hover:bg-surface'
            }`}
          >
            {format ? format(opt) : String(opt)}
          </button>
        )
      })}
    </div>
  )
}

function StudentPicker() {
  const students = useStudentStore((s) => s.students)
  const addStudent = useStudentStore((s) => s.addStudent)
  const studentId = useSetupStore((s) => s.studentId)
  const setStudent = useSetupStore((s) => s.setStudent)
  const [name, setName] = useState('')

  const handleAdd = () => {
    if (!name.trim()) return
    const student = addStudent(name)
    setName('')
    setStudent(student.id)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {students.map((student: Student) => {
          const selected = student.id === studentId
          return (
            <button
              key={student.id}
              type="button"
              onClick={() => setStudent(selected ? null : student.id)}
              className={`min-h-[48px] rounded-xl px-3 py-2 font-bold transition-colors ${
                selected
                  ? 'bg-secondary text-bg ring-2 ring-secondary'
                  : 'bg-surface-2 text-ink hover:bg-surface'
              }`}
            >
              {student.name}
            </button>
          )
        })}
      </div>
      <div className="flex gap-2">
        <Input
          label="Novo aluno"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd()
          }}
          placeholder="Nome do aluno"
          aria-label="Nome do novo aluno"
        />
        <Button variant="accent" onClick={handleAdd} className="mt-auto">
          + Adicionar
        </Button>
      </div>
    </div>
  )
}

export function SetupScreen({ onOpenAdmin }: SetupScreenProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)

  const timeTotal = useSetupStore((s) => s.timeTotal)
  const bonusTime = useSetupStore((s) => s.bonusTime)
  const listId = useSetupStore((s) => s.listId)
  const rankingMode = useSetupStore((s) => s.rankingMode)
  const studentId = useSetupStore((s) => s.studentId)
  const setTime = useSetupStore((s) => s.setTime)
  const setBonus = useSetupStore((s) => s.setBonus)
  const setList = useSetupStore((s) => s.setList)
  const setRankingMode = useSetupStore((s) => s.setRankingMode)

  const lists = useWordStore((s) => s.lists)
  const getListWords = useWordStore((s) => s.getListWords)
  const startGame = useGameStore((s) => s.startGame)

  const effectiveListId = listId && lists.some((l) => l.id === listId) ? listId : lists[0]?.id ?? ''
  const listWords = effectiveListId ? getListWords(effectiveListId) : []

  useEffect(() => {
    if (reduced) return
    const scope = createScope({ root }).add(() => {
      animate('.setup-stagger', {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 0.5,
        delay: (target?: unknown) =>
          Number((target as HTMLElement | null)?.dataset.delay ?? 0) * 100,
        ease: 'out(3)',
      })
    })
    return () => scope.revert()
  }, [reduced])

  const canStart = listWords.length > 0 && (!rankingMode || studentId !== null)

  const handleStart = () => {
    if (!canStart) return
    if (soundEnabled) playSound('go')
    const student = rankingMode
      ? useStudentStore.getState().students.find((s) => s.id === studentId) ?? null
      : null
    startGame(
      {
        timeTotal,
        bonusTime,
        listId: effectiveListId,
        rankingMode,
        soundEnabled,
        reducedMotion: useSettingsStore.getState().reducedMotion,
      },
      student,
      listWords,
    )
  }

  return (
    <div ref={root} className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center gap-6 px-4 py-8">
      <div className="setup-stagger flex flex-col items-center gap-2" data-delay={0}>
        <Bomb progress={0} intensity="calm" className="scale-90" />
        <h1 className="text-center font-word text-6xl text-ink drop-shadow-[0_6px_0_rgba(0,0,0,0.3)]">
          BOMBE
        </h1>
        <p className="text-center text-lg font-semibold text-ink-muted">
          Leia as palavras antes da bomba explodir!
        </p>
      </div>

      <div className="setup-stagger flex w-full flex-col gap-5" data-delay={1}>
        {/* Lista de palavras */}
        <section className="rounded-2xl bg-surface p-5">
          <h2 className="mb-3 font-word text-2xl text-ink">📚 Lista de palavras</h2>
          <div className="flex flex-wrap gap-2">
            {lists.map((list) => {
              const selected = list.id === effectiveListId
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => setList(list.id)}
                  className={`min-h-[44px] rounded-xl px-4 py-2 text-lg font-bold transition-colors ${
                    selected
                      ? 'bg-primary text-white shadow-lg shadow-primary/30'
                      : 'bg-surface-2 text-ink hover:bg-surface'
                  }`}
                >
                  {list.name}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            {listWords.length} palavra{listWords.length === 1 ? '' : 's'} disponíveis
          </p>
        </section>

        {/* Tempo */}
        <section className="rounded-2xl bg-surface p-5">
          <h2 className="mb-3 font-word text-2xl text-ink">⏱️ Tempo da partida</h2>
          <SegmentedOption
            options={TIME_OPTIONS}
            value={timeTotal}
            onChange={setTime}
            format={(v) => `${v}s`}
          />
        </section>

        {/* Tempo extra */}
        <section className="rounded-2xl bg-surface p-5">
          <h2 className="mb-3 font-word text-2xl text-ink">⚡ Tempo extra por acerto</h2>
          <SegmentedOption
            options={BONUS_OPTIONS}
            value={bonusTime}
            onChange={setBonus}
            format={(v) => `+${v}s`}
          />
        </section>

        {/* Modo ranking */}
        <section className="rounded-2xl bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-word text-2xl text-ink">🏆 Modo ranking</h2>
            <button
              type="button"
              role="switch"
              aria-checked={rankingMode}
              aria-label="Modo ranking"
              onClick={() => {
                setRankingMode(!rankingMode)
                if (soundEnabled) playSound('click')
              }}
              className={`relative h-8 w-14 rounded-full transition-colors ${
                rankingMode ? 'bg-secondary' : 'bg-surface-2'
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${
                  rankingMode ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>
          {rankingMode && (
            <div className="mt-2">
              <p className="mb-3 text-sm text-ink-muted">
                Selecione o aluno que vai jogar:
              </p>
              <StudentPicker />
            </div>
          )}
        </section>

        {/* Ações */}
        <div className="flex flex-col items-center gap-3">
          <Button
            variant="secondary"
            size="xl"
            onClick={handleStart}
            disabled={!canStart}
            className="w-full max-w-md text-3xl"
            aria-label="Iniciar partida"
          >
            🚀 COMEÇAR!
          </Button>
          <Button variant="ghost" size="md" onClick={onOpenAdmin}>
            ⚙️ Palavras, Alunos e Ajustes
          </Button>
        </div>
      </div>
    </div>
  )
}
