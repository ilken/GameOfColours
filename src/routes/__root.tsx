import { createRootRoute, Outlet } from '@tanstack/react-router'

import { useGameAudio } from '@/hooks/use-game-audio'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-void">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}

function Header() {
  const { muted, toggleMuted } = useGameAudio()
  return (
    <header className="border-b border-outline-variant bg-void/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <span className="text-xl font-extrabold tracking-tight">
          Colour{' '}
          <span className="bg-gradient-to-r from-neon-cyan via-neon-lime to-neon-pink bg-clip-text text-transparent">
            Rush
          </span>
        </span>
        <button
          type="button"
          onClick={toggleMuted}
          aria-pressed={muted}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="rounded-lg p-2 text-on-surface-variant transition-colors hover:text-on-surface"
        >
          <MuteIcon muted={muted} />
        </button>
      </div>
    </header>
  )
}

function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <path d="M4 9v6h4l5 4V5L8 9H4z" strokeLinejoin="round" />
      {muted ? (
        <path d="M17 9l4 6M21 9l-4 6" strokeLinecap="round" />
      ) : (
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" strokeLinecap="round" />
      )}
    </svg>
  )
}
