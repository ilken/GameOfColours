/**
 * Colour maths for the odd-tile-out grid. Each round uses a random base colour (fixed saturation
 * and lightness, random hue). The odd tile is the base nudged in hue and lightness by `delta`,
 * which shrinks per level to make the difference harder to spot.
 */

export interface Hsl {
  /** 0–360 */
  h: number
  /** 0–100 */
  s: number
  /** 0–100 */
  l: number
}

const BASE_SATURATION = 68
const BASE_LIGHTNESS = 56

function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** A random, reasonably vivid base colour for a round. */
export function randomBaseColour(): Hsl {
  return { h: Math.floor(Math.random() * 360), s: BASE_SATURATION, l: BASE_LIGHTNESS }
}

/**
 * Offset the base by `delta` to produce the odd tile. Hue moves less than lightness (hue shifts are
 * more perceptible), and the direction is randomised so players can't learn "always lighter".
 */
export function oddColour(base: Hsl, delta: number): Hsl {
  const sign = Math.random() < 0.5 ? -1 : 1
  return {
    h: wrapHue(base.h + sign * delta * 0.6),
    s: base.s,
    l: clamp(base.l + sign * delta, 18, 88),
  }
}

function rgbTriplet(h: number, c: number, x: number): [number, number, number] {
  if (h < 60) return [c, x, 0]
  if (h < 120) return [x, c, 0]
  if (h < 180) return [0, c, x]
  if (h < 240) return [0, x, c]
  if (h < 300) return [x, 0, c]
  return [c, 0, x]
}

/** HSL → 24-bit RGB integer (PixiJS fill format, e.g. 0xff4d8d). */
export function hslToHex({ h, s, l }: Hsl): number {
  const sat = s / 100
  const light = l / 100
  const c = (1 - Math.abs(2 * light - 1)) * sat
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = light - c / 2

  const [r, g, b] = rgbTriplet(h, c, x)
  const to255 = (v: number) => Math.round((v + m) * 255)
  return (to255(r) << 16) | (to255(g) << 8) | to255(b)
}
