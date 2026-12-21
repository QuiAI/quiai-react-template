import {
  hsv2hsl,
  rgb2hsv,
  toHexString,
  type HSV,
} from '@/components/theme-config/settings/color-space'
import { cssNames } from './css-names'
import { lab, delta, mix } from './lab'
import { parseColor } from './parse'
import type { AnyColor, HslaColor, HsvaColor, LabaColor, RgbaColor } from './types'

type Input = AnyColor | Color
type Space = 'lab' | 'rgb'
type Options = { relative?: boolean }
const round = (n: number, scale = 1) => Math.round(n * scale + 1e-10) / scale
const keyword = new Map(Object.entries(cssNames).map(([name, hex]) => [hex, name]))

// Small immutable adapter for the colord calls used by @sa/color.
class Color {
  readonly rgba: RgbaColor
  private readonly valid: boolean
  private readonly hsv: HSV

  constructor(input: AnyColor) {
    const parsed = parseColor(input)
    this.valid = Boolean(parsed)
    this.rgba = parsed?.rgba ?? { r: 0, g: 0, b: 0, a: 1 }
    const { r, g, b } = this.rgba
    this.hsv = parsed?.hsv ?? rgb2hsv(r, g, b)
  }

  isValid() {
    return this.valid
  }
  isEqual(other: Input) {
    return this.toHex() === colord(other).toHex()
  }

  toRgb(): RgbaColor {
    const { r, g, b, a } = this.rgba
    return { r: round(r), g: round(g), b: round(b), a: round(a, 1000) }
  }

  toHex() {
    const { r, g, b, a } = this.toRgb()
    const suffix =
      a < 1
        ? round(255 * a)
            .toString(16)
            .padStart(2, '0')
        : ''
    return toHexString([r, g, b]).toLowerCase() + suffix
  }

  toHsv(): HsvaColor {
    const [h, s, v] = this.hsv
    return { h: round(h) % 360, s: round(s), v: round(v), a: this.alpha() }
  }

  toHsl(): HslaColor {
    const [h, s, l] = hsv2hsl(...this.hsv)
    return { h: round(h) % 360, s: round(s), l: round(l), a: this.alpha() }
  }

  toRgbString() {
    const { r, g, b, a } = this.toRgb()
    const channels = [r, g, b].join(', ')
    return a < 1 ? `rgba(${channels}, ${a})` : `rgb(${channels})`
  }

  toHslString() {
    const { h, s, l, a } = this.toHsl()
    const channels = `${h}, ${s}%, ${l}%`
    return a < 1 ? `hsla(${channels}, ${a})` : `hsl(${channels})`
  }

  toLab(): LabaColor {
    const { l, a, b } = lab(this.rgba)
    return { l: round(l, 100), a: round(a, 100), b: round(b, 100), alpha: this.alpha() }
  }

  toLabString() {
    const { l, a, b, alpha } = this.toLab()
    return `lab(${l} ${a} ${b}${alpha < 1 ? ' / ' + alpha : ''})`
  }

  toName(options?: { closest?: boolean }) {
    const exact = keyword.get(this.toHex())
    if (exact || !options?.closest) return exact
    const { r, g, b } = this.toRgb()
    let best = Infinity
    let closest = ''
    for (const [hex, name] of keyword) {
      if (name === 'transparent') continue
      const rgb = colord(hex).toRgb()
      const distance = (r - rgb.r) ** 2 + (g - rgb.g) ** 2 + (b - rgb.b) ** 2
      if (distance < best) {
        closest = name
        best = distance
      }
    }
    return closest
  }

  delta(other: Input = '#ffffff') {
    return delta(this.toLab(), colord(other).toLab())
  }

  mix(other: Input, ratio = 0.5, space: Space = 'lab') {
    return colord(mix(this.toRgb(), colord(other).toRgb(), ratio, space))
  }

  private gradient(target: string, count: number, space: Space) {
    return Array.from({ length: count }, (_, i) =>
      this.mix(target, i / Math.max(1, count - 1), space),
    )
  }
  tints(count = 5, space: Space = 'lab') {
    return this.gradient('#fff', count, space)
  }
  shades(count = 5, space: Space = 'lab') {
    return this.gradient('#000', count, space)
  }
  tones(count = 5, space: Space = 'lab') {
    return this.gradient('#808080', count, space)
  }

  alpha(): number
  alpha(value: number): Color
  alpha(value?: number) {
    return value === undefined ? round(this.rgba.a, 1000) : colord({ ...this.rgba, a: value })
  }

  hue(): number
  hue(value: number): Color
  hue(value?: number) {
    return value === undefined ? this.toHsv().h : this.adjust('h', value - this.hsv[0])
  }

  private adjust(key: 'h' | 's' | 'l', amount: number, options?: Options) {
    const [h, s, l] = hsv2hsl(...this.hsv)
    const hsl = { h, s, l, a: this.rgba.a }
    hsl[key] += amount * (key === 'h' ? 1 : options?.relative ? hsl[key] : 100)
    return colord(hsl)
  }
  rotate(amount = 15) {
    return this.adjust('h', amount)
  }
  saturate(amount = 0.1, options?: Options) {
    return this.adjust('s', amount, options)
  }
  desaturate(amount = 0.1, options?: Options) {
    return this.saturate(-amount, options)
  }
  grayscale() {
    return this.desaturate(1)
  }
  lighten(amount = 0.1, options?: Options) {
    return this.adjust('l', amount, options)
  }
  darken(amount = 0.1, options?: Options) {
    return this.lighten(-amount, options)
  }

  invert() {
    const { r, g, b, a } = this.rgba
    return colord({ r: 255 - r, g: 255 - g, b: 255 - b, a })
  }

  private intensity() {
    const { r, g, b } = this.rgba
    return (299 * r + 587 * g + 114 * b) / 255000
  }
  brightness() {
    return round(this.intensity(), 100)
  }
  isDark() {
    return this.intensity() < 0.5
  }
  isLight() {
    return !this.isDark()
  }
}

export function colord(input: Input): Color {
  return input instanceof Color ? input : new Color(input)
}
