interface ScoreDisplayProps {
  score: number
  wordsCorrect: number
}

export function ScoreDisplay({ score, wordsCorrect }: ScoreDisplayProps) {
  return (
    <div className="flex items-center gap-6" role="status" aria-live="polite">
      <div className="flex flex-col items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Pontos
        </span>
        <span className="font-word text-3xl text-accent">{score}</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Palavras
        </span>
        <span className="font-word text-3xl text-secondary">{wordsCorrect}</span>
      </div>
    </div>
  )
}
