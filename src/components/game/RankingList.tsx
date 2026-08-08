import type { RankingEntry } from '@/core/ranking'

const MEDALS = ['🥇', '🥈', '🥉']

interface RankingListProps {
  ranking: RankingEntry[]
  highlightId: string | null
}

/**
 * Lista de classificação com medalhas para os 3 primeiros
 * e destaque para o aluno da partida atual.
 */
export function RankingList({ ranking, highlightId }: RankingListProps) {
  return (
    <ol className="flex w-full flex-col gap-2">
      {ranking.map((entry, i) => {
        const isHighlight = highlightId !== null && entry.studentId === highlightId
        return (
          <li
            key={entry.studentId ?? i}
            className={`flex items-center justify-between rounded-xl px-4 py-3 ${
              isHighlight
                ? 'bg-accent/25 ring-2 ring-accent'
                : 'bg-surface-2'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="w-10 text-center text-2xl" aria-hidden="true">
                {MEDALS[i] ?? `${i + 1}º`}
              </span>
              <span className="font-bold text-ink">
                {entry.name}
                {isHighlight && (
                  <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-bg">
                    VOCÊ
                  </span>
                )}
              </span>
            </div>
            <span className="font-word text-xl text-accent">{entry.bestScore}</span>
          </li>
        )
      })}
    </ol>
  )
}
