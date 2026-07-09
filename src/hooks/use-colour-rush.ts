import { useCallback, useEffect, useRef, useState } from 'react'

import { ColourRushEngine, type RoundResult } from '@/game/colour-rush'
import { gridSide, scoreForPick, STARTING_LIVES } from '@/game/difficulty'

import { useGameAudio } from './use-game-audio'
import { useReducedMotion } from './use-reduced-motion'

export type GameStatus = 'idle' | 'playing' | 'gameover'

export interface GameView {
  status: GameStatus
  score: number
  /** Difficulty level currently being played (1-indexed). */
  level: number
  lives: number
  streak: number
}

const INITIAL: GameView = {
  status: 'idle',
  score: 0,
  level: 1,
  lives: STARTING_LIVES,
  streak: 0,
}

const CORRECT_DELAY_MS = 480
const MISS_DELAY_MS = 750

export interface UseColourRush extends GameView {
  /** Host element for the Pixi canvas — attach to a sized container. */
  hostRef: React.RefObject<HTMLDivElement | null>
  /** Round clock remaining, 0–1. Isolated from `GameView` so it can update every frame. */
  remaining: number
  start: () => void
}

export function useColourRush(): UseColourRush {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const engineRef = useRef<ColourRushEngine | null>(null)
  const timerRef = useRef<number | null>(null)

  const { play } = useGameAudio()
  const reducedMotion = useReducedMotion()
  const reducedMotionRef = useRef(reducedMotion)
  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  // Authoritative game state lives in a ref so the engine callbacks never read a stale closure;
  // `view` mirrors it for rendering.
  const logic = useRef<GameView>({ ...INITIAL })
  const [view, setView] = useState<GameView>(INITIAL)
  const [remaining, setRemaining] = useState(1)

  const commit = useCallback(() => setView({ ...logic.current }), [])

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const beginRound = useCallback((level: number) => {
    engineRef.current?.startRound({ level, reducedMotion: reducedMotionRef.current })
  }, [])

  const scheduleNext = useCallback(
    (level: number, delay: number) => {
      clearTimer()
      timerRef.current = window.setTimeout(() => beginRound(level), delay)
    },
    [beginRound, clearTimer],
  )

  const onTick = useCallback((fraction: number) => setRemaining(fraction), [])

  const onResult = useCallback(
    (result: RoundResult, fraction: number) => {
      const state = logic.current
      if (result === 'correct') {
        const streak = state.streak + 1
        state.score += scoreForPick(state.level, fraction, streak)
        state.streak = streak
        const nextLevel = state.level + 1
        play(gridSide(nextLevel) > gridSide(state.level) ? 'levelUp' : 'pick')
        state.level = nextLevel
        commit()
        scheduleNext(nextLevel, CORRECT_DELAY_MS)
        return
      }

      // wrong or timeout
      state.streak = 0
      state.lives -= 1
      if (state.lives <= 0) {
        state.status = 'gameover'
        engineRef.current?.stop()
        play('gameOver')
        commit()
        return
      }
      play('wrong')
      commit()
      scheduleNext(state.level, MISS_DELAY_MS)
    },
    [play, commit, scheduleNext],
  )

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const engine = new ColourRushEngine({ onTick, onResult })
    engineRef.current = engine
    void engine.init(host)

    return () => {
      clearTimer()
      engine.destroy()
      engineRef.current = null
    }
  }, [onTick, onResult, clearTimer])

  const start = useCallback(() => {
    clearTimer()
    logic.current = { ...INITIAL, status: 'playing' }
    setRemaining(1)
    commit()
    beginRound(1)
  }, [beginRound, clearTimer, commit])

  return { hostRef, ...view, remaining, start }
}
