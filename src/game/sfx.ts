/**
 * Tiny Web Audio synth — no asset files. Each cue is a short oscillator envelope. The AudioContext
 * is created lazily on first play (browsers require a user gesture) and cues are skipped while muted.
 */

export type Cue = 'pick' | 'wrong' | 'levelUp' | 'gameOver'

interface Note {
  freq: number
  /** seconds from the cue start */
  at: number
  duration: number
  type?: OscillatorType
  gain?: number
}

const CUES: Record<Cue, Note[]> = {
  pick: [{ freq: 660, at: 0, duration: 0.12, type: 'triangle', gain: 0.25 }],
  wrong: [
    { freq: 200, at: 0, duration: 0.18, type: 'sawtooth', gain: 0.22 },
    { freq: 140, at: 0.08, duration: 0.2, type: 'sawtooth', gain: 0.2 },
  ],
  levelUp: [
    { freq: 523, at: 0, duration: 0.1, type: 'triangle', gain: 0.22 },
    { freq: 659, at: 0.09, duration: 0.1, type: 'triangle', gain: 0.22 },
    { freq: 784, at: 0.18, duration: 0.16, type: 'triangle', gain: 0.24 },
  ],
  gameOver: [
    { freq: 392, at: 0, duration: 0.18, type: 'square', gain: 0.2 },
    { freq: 294, at: 0.16, duration: 0.22, type: 'square', gain: 0.2 },
    { freq: 196, at: 0.34, duration: 0.32, type: 'square', gain: 0.2 },
  ],
}

export class SfxPlayer {
  private context: AudioContext | null = null
  private muted: boolean

  constructor(muted = false) {
    this.muted = muted
  }

  setMuted(muted: boolean): void {
    this.muted = muted
  }

  play(cue: Cue): void {
    if (this.muted) return

    const context = this.ensureContext()
    if (!context) return
    if (context.state === 'suspended') void context.resume()

    const now = context.currentTime
    for (const note of CUES[cue]) {
      const osc = context.createOscillator()
      const gainNode = context.createGain()
      const peak = note.gain ?? 0.2
      const start = now + note.at
      const end = start + note.duration

      osc.type = note.type ?? 'sine'
      osc.frequency.value = note.freq
      // Short attack, exponential decay — reads as a clean blip rather than a click.
      gainNode.gain.setValueAtTime(0.0001, start)
      gainNode.gain.exponentialRampToValueAtTime(peak, start + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, end)

      osc.connect(gainNode).connect(context.destination)
      osc.start(start)
      osc.stop(end + 0.02)
    }
  }

  dispose(): void {
    void this.context?.close()
    this.context = null
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context
    try {
      this.context = new AudioContext()
      return this.context
    } catch {
      // Audio unavailable (e.g. autoplay policy before any gesture): fail silently.
      return null
    }
  }
}
