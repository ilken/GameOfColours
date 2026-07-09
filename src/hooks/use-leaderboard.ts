import { useMemo, useSyncExternalStore } from 'react'

import { createLocalStore } from '@/lib/storage'
import { EMPTY_LEADERBOARD, LEADERBOARD_KEY, LEADERBOARD_SIZE } from '@/lib/storage.constants'
import type { LeaderboardEntry } from '@/lib/storage.types'

const store = createLocalStore(LEADERBOARD_KEY, EMPTY_LEADERBOARD)

function sortedTop(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => b.score - a.score).slice(0, LEADERBOARD_SIZE)
}

/** Would this score make the top 10 (list not yet full, or beats the current lowest)? */
export function qualifies(score: number): boolean {
  if (score <= 0) return false
  const { entries } = store.getSnapshot()
  if (entries.length < LEADERBOARD_SIZE) return true
  return entries.some((entry) => score > entry.score)
}

/** Insert a run and keep only the top 10. Returns the stored, sorted list. */
export function submitScore(entry: LeaderboardEntry): void {
  store.update((previous) => ({
    ...previous,
    entries: sortedTop([...previous.entries, entry]),
  }))
}

export function useLeaderboard(): LeaderboardEntry[] {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return useMemo(() => sortedTop(snapshot.entries), [snapshot])
}
