/**
 * Difficulty curve. Everything the game tunes per level lives here as pure functions so the ramp is
 * easy to reason about and adjust. Levels are 1-indexed.
 */

export const STARTING_LIVES = 3
export const MAX_STREAK_MULTIPLIER = 5

const MIN_GRID_SIDE = 2
const MAX_GRID_SIDE = 6

const MIN_COLOUR_DELTA = 4
const START_COLOUR_DELTA = 26
const COLOUR_DELTA_DECAY = 1.6

const MIN_ROUND_SECONDS = 2.2
const START_ROUND_SECONDS = 6.5
const ROUND_SECONDS_DECAY = 0.35

/** Grid grows from 2×2, one step every two levels, capped at 6×6. */
export function gridSide(level: number): number {
  return Math.min(MIN_GRID_SIDE + Math.floor(level / 2), MAX_GRID_SIDE)
}

/** Perceptual gap between the odd tile and the rest — shrinks as levels rise. */
export function colourDelta(level: number): number {
  return Math.max(MIN_COLOUR_DELTA, START_COLOUR_DELTA - (level - 1) * COLOUR_DELTA_DECAY)
}

/** Seconds allowed for the round; shrinks as levels rise. */
export function roundSeconds(level: number): number {
  return Math.max(MIN_ROUND_SECONDS, START_ROUND_SECONDS - (level - 1) * ROUND_SECONDS_DECAY)
}

/**
 * Points for a correct pick. Rewards higher levels and quick reactions, scaled by the current
 * streak so chaining answers is worth chasing.
 *
 * @param remainingFraction time left when picked, 0–1
 * @param streak number of consecutive correct picks including this one
 */
export function scoreForPick(level: number, remainingFraction: number, streak: number): number {
  const base = 50 + level * 10
  const timeBonus = Math.floor(Math.max(0, Math.min(1, remainingFraction)) * 40)
  const multiplier = Math.min(streak, MAX_STREAK_MULTIPLIER)
  return (base + timeBonus) * multiplier
}
