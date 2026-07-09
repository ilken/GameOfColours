import { createFileRoute } from '@tanstack/react-router'

import { GameCanvas } from '@/components/game/GameCanvas'
import { GameHud } from '@/components/game/GameHud'
import { GameOverOverlay } from '@/components/game/GameOverOverlay'
import { StartOverlay } from '@/components/game/StartOverlay'
import { useColourRush } from '@/hooks/use-colour-rush'

export const Route = createFileRoute('/')({
  component: GamePage,
})

function GamePage() {
  const { hostRef, status, score, level, lives, streak, remaining, start } = useColourRush()

  return (
    <div className="mx-auto max-w-xl animate-fade-up space-y-4">
      <GameHud
        score={score}
        level={level}
        lives={lives}
        streak={streak}
        remaining={remaining}
        active={status === 'playing'}
      />

      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-1/40 shadow-card">
        <GameCanvas hostRef={hostRef} />

        {status === 'idle' && <StartOverlay onStart={start} />}
        {status === 'gameover' && (
          <GameOverOverlay score={score} level={level} onPlayAgain={start} />
        )}
      </div>
    </div>
  )
}
