import { useCallback, useMemo, useSyncExternalStore } from 'react'

import type { Cue } from '@/game/sfx'
import { SfxPlayer } from '@/game/sfx'
import { createLocalStore } from '@/lib/storage'
import { AUDIO_KEY, DEFAULT_AUDIO } from '@/lib/storage.constants'

const store = createLocalStore(AUDIO_KEY, DEFAULT_AUDIO)

// One shared synth for the whole app, kept in sync with the persisted (and cross-tab) mute flag.
const player = new SfxPlayer(store.getSnapshot().muted)
store.subscribe(() => player.setMuted(store.getSnapshot().muted))

export function toggleMuted(): void {
  store.update((previous) => ({ ...previous, muted: !previous.muted }))
}

export function useGameAudio(): {
  muted: boolean
  play: (cue: Cue) => void
  toggleMuted: () => void
} {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const play = useCallback((cue: Cue) => player.play(cue), [])
  return useMemo(() => ({ muted: snapshot.muted, play, toggleMuted }), [snapshot.muted, play])
}
