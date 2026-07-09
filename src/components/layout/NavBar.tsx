import { Link } from '@tanstack/react-router'

import { useGameAudio } from '@/hooks/use-game-audio'

import { NAV_ITEMS } from './nav.constants'

/** Sticky top bar on desktop; fixed bottom tab bar on mobile. Mute lives in the top bar. */
export function NavBar() {
  const { muted, toggleMuted } = useGameAudio()

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-outline-variant bg-void/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" aria-label="Colour Rush home">
            <Wordmark />
          </Link>

          <div className="flex items-center gap-1">
            <nav className="hidden gap-1 sm:flex" aria-label="Main">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
                  activeProps={{ className: 'text-neon-cyan bg-surface-1' }}
                  activeOptions={{ exact: item.to === '/' }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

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
        </div>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-outline-variant bg-void/95 backdrop-blur-sm sm:hidden"
        aria-label="Main"
      >
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold text-on-surface-variant"
            activeProps={{ className: 'text-neon-cyan' }}
            activeOptions={{ exact: item.to === '/' }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
              <path d={item.iconPath} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  )
}

function Wordmark() {
  return (
    <span className="text-xl font-extrabold tracking-tight text-on-surface">
      Colour{' '}
      <span className="bg-gradient-to-r from-neon-cyan via-neon-lime to-neon-pink bg-clip-text text-transparent">
        Rush
      </span>
    </span>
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
