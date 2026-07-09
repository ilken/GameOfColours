interface StartOverlayProps {
  onStart: () => void
}

export function StartOverlay({ onStart }: StartOverlayProps) {
  return (
    <div className="absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-6 rounded-2xl bg-void/80 p-6 text-center backdrop-blur-sm">
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight">Spot the odd one out</h2>
        <p className="mx-auto max-w-xs text-sm text-on-surface-variant">
          Every tile shares a colour — except one. Tap it before the clock runs out. It gets bigger,
          closer and faster the longer you last.
        </p>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="animate-pop-in rounded-xl bg-neon-cyan px-8 py-3 text-lg font-extrabold text-void shadow-glow-cyan transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
      >
        Play
      </button>
    </div>
  )
}
