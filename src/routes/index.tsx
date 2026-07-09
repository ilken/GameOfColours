import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { GameCanvas } from '@/components/game/GameCanvas'
import { GameHud } from '@/components/game/GameHud'
import { GameOverOverlay } from '@/components/game/GameOverOverlay'
import { Leaderboard } from '@/components/game/Leaderboard'
import { StartOverlay } from '@/components/game/StartOverlay'
import { useColourRush } from '@/hooks/use-colour-rush'

export const Route = createFileRoute('/')({
  component: GamePage,
})

function GamePage() {
  const { hostRef, status, score, level, lives, streak, remaining, start } = useColourRush()
  const [highlightDate, setHighlightDate] = useState<string | null>(null)

  function handlePlayAgain() {
    setHighlightDate(null)
    start()
  }

  return (
    <div className="grid animate-fade-up gap-6 lg:grid-cols-[1fr_320px]">
      <section className="space-y-4">
        <GameHud
          score={score}
          level={level}
          lives={lives}
          streak={streak}
          remaining={remaining}
          active={status === 'playing'}
        />

        <div className="relative mx-auto aspect-square w-full max-w-xl overflow-hidden rounded-2xl border border-outline-variant bg-surface-1/40 shadow-card">
          <GameCanvas hostRef={hostRef} />

          {status === 'idle' && <StartOverlay onStart={start} />}
          {status === 'gameover' && (
            <GameOverOverlay
              score={score}
              level={level}
              onPlayAgain={handlePlayAgain}
              onSubmitted={setHighlightDate}
            />
          )}
        </div>
      </section>

      <aside className="lg:pt-[68px]">
        <Leaderboard highlightDate={highlightDate} />
      </aside>
    </div>
  )
}
