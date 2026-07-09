import type { AudioStore, LeaderboardStore } from './storage.types'

export const LEADERBOARD_KEY = 'colour-rush/leaderboard'
export const AUDIO_KEY = 'colour-rush/audio'

export const LEADERBOARD_SIZE = 10

export const EMPTY_LEADERBOARD: LeaderboardStore = { version: 1, entries: [] }

export const DEFAULT_AUDIO: AudioStore = { version: 1, muted: false }
