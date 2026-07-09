import { Application, Container, Graphics, type Ticker } from 'pixi.js'

import { hslToHex, oddColour, randomBaseColour } from './colour'
import { colourDelta, gridSide, roundSeconds } from './difficulty'

export type RoundResult = 'correct' | 'wrong' | 'timeout'

export interface EngineCallbacks {
  /** Fired every frame while a round is running; `remaining` is 0–1 of the round clock. */
  onTick: (remaining: number) => void
  /** Fired once when the round ends. `remainingFraction` is the clock left at pick time (0–1). */
  onResult: (result: RoundResult, remainingFraction: number) => void
}

export interface RoundConfig {
  level: number
  reducedMotion: boolean
}

const TILE = 100
const GAP = 12
const RADIUS = 16
const FIT_MARGIN = 0.9

const HOVER_SCALE = 1.06
const REVEAL_SCALE = 1.14

interface Tween {
  elapsed: number
  delay: number
  duration: number
  onUpdate: (t: number) => void
  onComplete?: () => void
}

interface Particle {
  gfx: Graphics
  vx: number
  vy: number
  life: number
  maxLife: number
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeOutBack = (t: number) => {
  const c = 1.7
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
}

/**
 * PixiJS grid engine for "spot the odd colour out". React owns score/lives/level and drives one
 * round at a time via `startRound`; the engine owns rendering, the per-round countdown, pointer
 * input, and all the juice (pop-in, hover, particle burst, reveal, shake).
 */
export class ColourRushEngine {
  private app = new Application()
  private board = new Container()
  private fxLayer = new Container()
  private tiles: Graphics[] = []
  private tweens: Tween[] = []
  private particles: Particle[] = []

  private callbacks: EngineCallbacks
  private resizeObserver: ResizeObserver | null = null
  private tick = (ticker: Ticker) => this.onTick(ticker)

  private roundActive = false
  private reducedMotion = false
  private side = 2
  private oddIndex = -1
  private remaining = 0
  private duration = 1
  private shakeTime = 0
  private boardX = 0
  private boardY = 0
  private destroyed = false

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks
  }

  async init(host: HTMLElement): Promise<void> {
    await this.app.init({
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
      resizeTo: host,
    })
    // A late unmount can resolve after destroy(); bail so we don't touch a dead renderer.
    if (this.destroyed) {
      this.app.destroy({ removeView: true }, { children: true })
      return
    }

    host.appendChild(this.app.canvas)
    this.app.stage.addChild(this.board)
    this.app.stage.addChild(this.fxLayer)

    this.resizeObserver = new ResizeObserver(() => this.layout())
    this.resizeObserver.observe(host)

    this.app.ticker.add(this.tick)
  }

  startRound({ level, reducedMotion }: RoundConfig): void {
    if (this.destroyed) return
    this.reducedMotion = reducedMotion
    this.side = gridSide(level)
    this.duration = roundSeconds(level)
    this.remaining = this.duration
    this.oddIndex = Math.floor(Math.random() * this.side * this.side)

    const base = randomBaseColour()
    const baseHex = hslToHex(base)
    const oddHex = hslToHex(oddColour(base, colourDelta(level)))

    this.clearBoard()
    for (let i = 0; i < this.side * this.side; i++) {
      const tile = this.makeTile(i, i === this.oddIndex ? oddHex : baseHex)
      this.tiles.push(tile)
      this.board.addChild(tile)
    }
    this.layout()
    this.animateEntrance()

    this.roundActive = true
    this.callbacks.onTick(1)
  }

  /** End the round without a verdict (used on game over) and freeze the board. */
  stop(): void {
    this.roundActive = false
    this.tweens = []
  }

  destroy(): void {
    this.destroyed = true
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    if (this.app.renderer) {
      this.app.ticker.remove(this.tick)
      this.app.destroy({ removeView: true }, { children: true })
    }
  }

  // --- tiles & layout ---

  private makeTile(index: number, colour: number): Graphics {
    const tile = new Graphics().roundRect(0, 0, TILE, TILE, RADIUS).fill(colour)
    tile.pivot.set(TILE / 2, TILE / 2)
    tile.eventMode = 'static'
    tile.cursor = 'pointer'

    if (!this.reducedMotion) {
      tile.on('pointerover', () => {
        if (this.roundActive) tile.scale.set(HOVER_SCALE)
      })
      tile.on('pointerout', () => {
        if (this.roundActive) tile.scale.set(1)
      })
    }
    tile.on('pointertap', () => this.handlePick(index))
    return tile
  }

  private layout(): void {
    const { width, height } = this.app.screen
    const design = this.side * TILE + (this.side - 1) * GAP

    for (let i = 0; i < this.tiles.length; i++) {
      const row = Math.floor(i / this.side)
      const col = i % this.side
      this.tiles[i].position.set(col * (TILE + GAP) + TILE / 2, row * (TILE + GAP) + TILE / 2)
    }

    // Uniform scale keeps tiles square regardless of viewport aspect ratio.
    const fit = (Math.min(width, height) * FIT_MARGIN) / design
    this.board.pivot.set(design / 2)
    this.board.scale.set(fit)
    this.boardX = width / 2
    this.boardY = height / 2
    this.board.position.set(this.boardX, this.boardY)
  }

  private clearBoard(): void {
    for (const tile of this.tiles) tile.destroy()
    this.tiles = []
    for (const particle of this.particles) particle.gfx.destroy()
    this.particles = []
    this.tweens = []
    this.shakeTime = 0
  }

  // --- input & verdicts ---

  private handlePick(index: number): void {
    if (!this.roundActive) return
    this.roundActive = false
    const remainingFraction = this.remaining / this.duration

    if (index === this.oddIndex) {
      this.playCorrect(index)
      this.callbacks.onResult('correct', remainingFraction)
    } else {
      this.playWrong(index)
      this.callbacks.onResult('wrong', remainingFraction)
    }
  }

  private playCorrect(index: number): void {
    const winner = this.tiles[index]
    this.burst(winner)
    this.tiles.forEach((tile, i) => {
      if (i === index) {
        this.tweenScale(tile, REVEAL_SCALE, easeOutBack)
      } else if (!this.reducedMotion) {
        this.tween(tile.alpha, 0.15, 260, (v) => (tile.alpha = v))
      }
    })
  }

  private playWrong(index: number): void {
    const wrong = this.tiles[index]
    wrong.tint = 0xff4d4d
    this.revealOdd()
    this.shake()
  }

  private revealOdd(): void {
    const odd = this.tiles[this.oddIndex]
    if (odd) this.tweenScale(odd, REVEAL_SCALE, easeOutBack)
  }

  private timeout(): void {
    this.roundActive = false
    this.revealOdd()
    this.shake()
    this.callbacks.onResult('timeout', 0)
  }

  // --- animation primitives, all driven by the single ticker ---

  private onTick(ticker: Ticker): void {
    const dt = ticker.deltaMS / 1000

    if (this.roundActive) {
      this.remaining = Math.max(0, this.remaining - dt)
      this.callbacks.onTick(this.remaining / this.duration)
      if (this.remaining <= 0) this.timeout()
    }

    this.updateTweens(ticker.deltaMS)
    this.updateParticles(dt)
    this.updateShake(ticker.deltaMS)
  }

  private updateTweens(dtMS: number): void {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i]
      tw.elapsed += dtMS
      if (tw.elapsed < tw.delay) continue
      const p = Math.min(1, (tw.elapsed - tw.delay) / tw.duration)
      tw.onUpdate(p)
      if (p >= 1) {
        tw.onComplete?.()
        this.tweens.splice(i, 1)
      }
    }
  }

  private animateEntrance(): void {
    if (this.reducedMotion) return
    this.tiles.forEach((tile, i) => {
      tile.alpha = 0
      tile.scale.set(0.6)
      this.tweens.push({
        elapsed: 0,
        delay: i * 26,
        duration: 260,
        onUpdate: (p) => {
          const e = easeOutBack(p)
          tile.alpha = Math.min(1, p * 1.4)
          tile.scale.set(0.6 + 0.4 * e)
        },
      })
    })
  }

  private tween(from: number, to: number, duration: number, onUpdate: (v: number) => void): void {
    this.tweens.push({
      elapsed: 0,
      delay: 0,
      duration,
      onUpdate: (p) => onUpdate(from + (to - from) * easeOutCubic(p)),
    })
  }

  private tweenScale(target: Graphics, to: number, ease: (t: number) => number): void {
    if (this.reducedMotion) {
      target.scale.set(to)
      return
    }
    const from = target.scale.x
    this.tweens.push({
      elapsed: 0,
      delay: 0,
      duration: 260,
      onUpdate: (p) => target.scale.set(from + (to - from) * ease(p)),
    })
  }

  private burst(source: Graphics): void {
    if (this.reducedMotion) return
    const count = 16
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
      const speed = 120 + Math.random() * 160
      const gfx = new Graphics().circle(0, 0, 4 + Math.random() * 4).fill(0xffffff)
      gfx.position.set(source.getGlobalPosition().x, source.getGlobalPosition().y)
      gfx.alpha = 0.9
      this.fxLayer.addChild(gfx)
      this.particles.push({
        gfx,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.7,
        maxLife: 0.7,
      })
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.life -= dt
      if (p.life <= 0) {
        p.gfx.destroy()
        this.particles.splice(i, 1)
        continue
      }
      p.vy += 420 * dt // gravity
      p.gfx.x += p.vx * dt
      p.gfx.y += p.vy * dt
      p.gfx.alpha = p.life / p.maxLife
      p.gfx.scale.set(p.life / p.maxLife)
    }
  }

  private shake(): void {
    if (this.reducedMotion) return
    this.shakeTime = 400
  }

  private updateShake(dtMS: number): void {
    if (this.shakeTime <= 0) return
    this.shakeTime = Math.max(0, this.shakeTime - dtMS)
    const magnitude = 10 * (this.shakeTime / 400)
    this.board.x = this.boardX + Math.sin(this.shakeTime * 0.06) * magnitude
    if (this.shakeTime === 0) this.board.x = this.boardX
  }
}
