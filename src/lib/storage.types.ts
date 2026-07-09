export interface LeaderboardEntry {
  /** Up to 3 uppercase characters, arcade-style. */
  initials: string
  score: number
  /** Highest level reached in the run. */
  level: number
  /** ISO timestamp of when the run ended. */
  date: string
}

export interface LeaderboardStore {
  version: 1
  entries: LeaderboardEntry[]
}

export interface AudioStore {
  version: 1
  muted: boolean
}
