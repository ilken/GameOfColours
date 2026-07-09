import { createFileRoute } from '@tanstack/react-router'

import { Leaderboard } from '@/components/game/Leaderboard'

interface LeaderboardSearch {
  /** ISO date of a just-submitted run, to highlight its row. */
  highlight?: string
}

export const Route = createFileRoute('/leaderboard')({
  component: LeaderboardPage,
  validateSearch: (search: Record<string, unknown>): LeaderboardSearch =>
    typeof search.highlight === 'string' ? { highlight: search.highlight } : {},
})

function LeaderboardPage() {
  const { highlight } = Route.useSearch()

  return (
    <div className="mx-auto max-w-xl animate-fade-up space-y-4">
      <header className="py-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Leaderboard</h1>
        <p className="mt-1 text-sm text-on-surface-variant">Your top 10 Colour Rush runs.</p>
      </header>
      <Leaderboard highlightDate={highlight ?? null} />
    </div>
  )
}
