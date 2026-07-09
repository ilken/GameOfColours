import { STARTING_LIVES } from '@/game/difficulty'

interface GameHudProps {
  score: number
  level: number
  lives: number
  streak: number
  /** Round clock remaining, 0–1. */
  remaining: number
  /** Whether a round is currently in play (drives the timer bar colour/visibility). */
  active: boolean
}

function timerColour(remaining: number): string {
  if (remaining < 0.2) return 'bg-error'
  if (remaining < 0.45) return 'bg-neon-amber'
  return 'bg-neon-cyan'
}

export function GameHud({ score, level, lives, streak, remaining, active }: GameHudProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            Score
          </p>
          <p className="text-4xl font-extrabold tabular-nums leading-none text-on-surface">
            {score.toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Stat label="Level" value={level} />
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
              Lives
            </p>
            <div className="mt-1 flex justify-end gap-1" aria-label={`${lives} lives remaining`}>
              {Array.from({ length: STARTING_LIVES }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < lives ? 'text-neon-pink drop-shadow-[0_0_6px_#ff4d8d]' : 'text-outline'
                  }
                  aria-hidden
                >
                  ♥
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Time remaining"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(remaining * 100)}
        >
          <div
            className={`h-full rounded-full transition-[background-color] duration-200 ${timerColour(remaining)}`}
            style={{ width: `${(active ? remaining : 0) * 100}%` }}
          />
        </div>
        {streak > 1 && (
          <span className="shrink-0 text-sm font-bold text-neon-amber">×{Math.min(streak, 5)}</span>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-right">
      <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
        {label}
      </p>
      <p className="text-2xl font-extrabold tabular-nums leading-tight text-on-surface">{value}</p>
    </div>
  )
}
