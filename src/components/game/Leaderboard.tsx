import { useLeaderboard } from '@/hooks/use-leaderboard'
import type { LeaderboardEntry } from '@/lib/storage.types'

interface LeaderboardProps {
  /** ISO date of the entry just submitted, to highlight it. */
  highlightDate: string | null
}

const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })

const RANK_ACCENT = ['text-neon-amber', 'text-on-surface', 'text-neon-pink'] as const

export function Leaderboard({ highlightDate }: LeaderboardProps) {
  const entries = useLeaderboard()

  return (
    <section
      aria-label="Leaderboard"
      className="rounded-2xl border border-outline-variant bg-surface-1/60 p-4 shadow-card"
    >
      <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-on-surface-variant">
        Top 10
      </h2>
      {entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">
          No scores yet. Be the first on the board.
        </p>
      ) : (
        <ol className="space-y-1">
          {entries.map((entry, i) => (
            <Row
              key={`${entry.date}-${i}`}
              rank={i + 1}
              entry={entry}
              highlighted={entry.date === highlightDate}
            />
          ))}
        </ol>
      )}
    </section>
  )
}

function Row({
  rank,
  entry,
  highlighted,
}: {
  rank: number
  entry: LeaderboardEntry
  highlighted: boolean
}) {
  const accent = RANK_ACCENT[rank - 1] ?? 'text-on-surface-variant'
  return (
    <li
      className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors ${
        highlighted ? 'bg-neon-cyan/15 ring-1 ring-neon-cyan/40' : ''
      }`}
    >
      <span className={`w-5 shrink-0 text-right font-extrabold tabular-nums ${accent}`}>
        {rank}
      </span>
      <span className="w-12 shrink-0 font-bold tracking-widest text-on-surface">
        {entry.initials}
      </span>
      <span className="flex-1 text-right font-extrabold tabular-nums text-on-surface">
        {entry.score.toLocaleString()}
      </span>
      <span className="w-12 shrink-0 text-right text-xs text-muted">Lv {entry.level}</span>
      <span className="w-12 shrink-0 text-right text-xs text-muted">
        {dateFormat.format(new Date(entry.date))}
      </span>
    </li>
  )
}
