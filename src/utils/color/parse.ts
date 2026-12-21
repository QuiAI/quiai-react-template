import { hsl2hsv, hsv2rgb, type HSV } from '@/components/theme-config/settings/color-space'
import { cssNames } from './css-names'
import { fromLab } from './lab'
import type { AnyColor, RgbaColor } from './types'

type Parsed = { rgba: RgbaColor; hsv?: HSV }
const clamp = (value: number, max = 1) => Math.max(0, Math.min(max, value))

function parseHex(value: string): Parsed | undefined {
  if (!/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(value)) return
  const digits = value.slice(1)
  const hex = digits.length <= 4 ? Array.from(digits, (c) => c + c).join('') : digits
  const byte = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16)
  const alpha = hex.length === 8 ? byte(6) : 255
  // Prefer a short alpha when it round-trips to the same byte (e.g. 80 -> 0.5).
  const short = Math.round((alpha * 100) / 255) / 100
  const a = Math.round(short * 255) === alpha ? short : alpha / 255
  return { rgba: { r: byte(0), g: byte(2), b: byte(4), a } }
}

function parseObject(color: Exclude<AnyColor, string>): Parsed | undefined {
  if (!color || typeof color !== 'object') return
  if ('l' in color && 'b' in color) {
    const alpha = color.alpha ?? 1
    if (![color.l, color.a, color.b, alpha].every(Number.isFinite)) return
    return { rgba: fromLab(color, clamp(alpha)) }
  }
  const a = clamp(color.a ?? 1)
  if (!Number.isFinite(a)) return
  if ('r' in color) {
    const { r, g, b } = color
    if (![r, g, b].every(Number.isFinite)) return
    return { rgba: { r: clamp(r, 255), g: clamp(g, 255), b: clamp(b, 255), a } }
  }
  const h = ((color.h % 360) + 360) % 360
  const s = clamp(color.s, 100)
  const hsv: HSV = 'l' in color ? hsl2hsv(h, s, clamp(color.l, 100)) : [h, s, clamp(color.v, 100)]
  if (!hsv.every(Number.isFinite)) return
  if (!hsv[2]) hsv[1] = 0
  if (!hsv[1]) hsv[0] = 0
  const [r, g, b] = hsv2rgb(...hsv)
  return { rgba: { r, g, b, a }, hsv }
}

function channel(token: string, scale: number) {
  if (!/^[+-]?(?:\d*\.)?\d+%?$/.test(token)) return NaN
  return token.endsWith('%') ? (Number.parseFloat(token) * scale) / 100 : Number(token)
}

function angle(token: string) {
  const match = /^([+-]?(?:\d*\.)?\d+)(deg|grad|rad|turn)?$/.exec(token)
  if (!match) return NaN
  const scales = { deg: 1, grad: 0.9, rad: 180 / Math.PI, turn: 360 }
  return Number(match[1]) * (scales[match[2] as keyof typeof scales] ?? 1)
}

function parseFunction(value: string) {
  const match = /^(rgba?|hsla?|lab)\(([^()]*)\)$/.exec(value)
  if (!match) return
  const body = match[2]!.trim()
  const legacy = body.includes(',')
  const parts = body.split(legacy ? ',' : '/').map((part) => part.trim())
  if (parts.length > (legacy ? 4 : 2)) return
  const channels = legacy ? parts.slice(0, 3) : parts[0]!.split(/\s+/)
  const [x, y, z] = channels
  if (!x || !y || !z || channels.length !== 3) return
  const alpha = parts[legacy ? 3 : 1]
  const a = alpha === undefined ? 1 : channel(alpha, 1)
  if (match[1] === 'lab') {
    if (legacy) return
    return parseObject({ l: channel(x, 100), a: channel(y, 125), b: channel(z, 125), alpha: a })
  }
  if (match[1]!.startsWith('hsl')) {
    if (legacy && !(y.endsWith('%') && z.endsWith('%'))) return
    return parseObject({ h: angle(x), s: channel(y, 100), l: channel(z, 100), a })
  }
  if (legacy && channels.some((c) => c.endsWith('%') !== x.endsWith('%'))) return
  return parseObject({ r: channel(x, 255), g: channel(y, 255), b: channel(z, 255), a })
}

export function parseColor(color: AnyColor): Parsed | undefined {
  if (typeof color !== 'string') return parseObject(color)
  const value = color.trim().toLowerCase()
  if (Object.hasOwn(cssNames, value)) return parseHex(cssNames[value]!)
  return value.startsWith('#') ? parseHex(value) : parseFunction(value)
}
