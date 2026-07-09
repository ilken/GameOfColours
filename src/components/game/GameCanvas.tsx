import { memo } from 'react'

interface GameCanvasProps {
  hostRef: React.RefObject<HTMLDivElement | null>
}

/**
 * Host element for the PixiJS canvas. Memoised so the 60fps timer updates upstream never re-render
 * it — the engine owns everything inside this div.
 */
function GameCanvasComponent({ hostRef }: GameCanvasProps) {
  return (
    <div
      ref={hostRef}
      className="absolute inset-0 touch-none select-none"
      role="application"
      aria-label="Colour Rush game board — tap the tile whose colour is different"
    />
  )
}

export const GameCanvas = memo(GameCanvasComponent)
