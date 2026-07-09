import { Link } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'

import { qualifies, submitScore } from '@/hooks/use-leaderboard'

interface GameOverOverlayProps {
  score: number
  level: number
  onPlayAgain: () => void
}

export function GameOverOverlay({ score, level, onPlayAgain }: GameOverOverlayProps) {
  // Snapshot at mount: whether this run makes the board, before anything else is submitted.
  const [needsEntry, setNeedsEntry] = useState(() => qualifies(score))
  const [initials, setInitials] = useState('')
  const [savedDate, setSavedDate] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const clean = initials.trim().toUpperCase().slice(0, 3)
    if (!clean) return
    const date = new Date().toISOString()
    submitScore({ initials: clean, score, level, date })
    setSavedDate(date)
    setNeedsEntry(false)
  }

  return (
    <div className="absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-5 rounded-2xl bg-void/85 p-6 text-center backdrop-blur-sm">
      <div className="space-y-1">
        <h2 className="text-3xl font-extrabold tracking-tight text-neon-pink">Game over</h2>
        <p className="text-sm text-on-surface-variant">You reached level {level}.</p>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
          Final score
        </p>
        <p className="text-5xl font-extrabold tabular-nums text-on-surface">
          {score.toLocaleString()}
        </p>
      </div>

      {needsEntry ? (
        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-neon-amber">
            New high score! Enter your initials
          </p>
          <div className="flex items-center gap-2">
            <input
              value={initials}
              onChange={(e) => setInitials(e.target.value.toUpperCase().slice(0, 3))}
              maxLength={3}
              autoFocus
              aria-label="Your initials"
              placeholder="AAA"
              className="w-28 rounded-lg border border-outline bg-surface-1 px-3 py-2 text-center text-2xl font-extrabold uppercase tracking-[0.3em] text-on-surface placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={!initials.trim()}
              className="rounded-lg bg-neon-amber px-4 py-2 text-sm font-bold text-void transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-xl bg-neon-cyan px-8 py-3 text-lg font-extrabold text-void shadow-glow-cyan transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
          >
            Play again
          </button>
          <Link
            to="/leaderboard"
            search={{ highlight: savedDate ?? undefined }}
            className="text-sm font-semibold text-neon-cyan hover:underline"
          >
            View leaderboard
          </Link>
        </div>
      )}
    </div>
  )
}
