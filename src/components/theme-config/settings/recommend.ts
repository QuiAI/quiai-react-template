import { colorPalettes } from './palette'
import { hsl2hsv, hsv2rgb, hsv2hsl, toHSV, toHexString } from './color-space'

const labCurve = (v: number) => (v > 216 / 24389 ? Math.cbrt(v) : (v * 841) / 108 + 4 / 29)
const weight = (c: number) => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7))

function linear(channel: number) {
  const v = channel / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

export function lab(rgb: { r: number; g: number; b: number }) {
  const r = linear(rgb.r)
  const g = linear(rgb.g)
  const b = linear(rgb.b)
  const x = labCurve((0.4360747 * r + 0.3850649 * g + 0.1430804 * b) / 0.96422)
  const y = labCurve(0.2225045 * r + 0.7168786 * g + 0.0606169 * b)
  const z = labCurve((0.0139322 * r + 0.0971045 * g + 0.7141733 * b) / 0.82521)
  const grey = r === g && g === b
  return { l: 116 * y - 16, a: grey ? 0 : 500 * (x - y), b: grey ? 0 : 200 * (y - z) }
}

type LabColor = ReturnType<typeof lab>

// CIEDE2000. Soybean compares distances rounded to three decimals on a 0..1 scale.
export function delta({ l: l1, a: a1, b: b1 }: LabColor, { l: l2, a: a2, b: b2 }: LabColor) {
  const rad = Math.PI / 180
  const scale = 1 + 0.5 * (1 - weight((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2))
  const c1 = Math.hypot(a1 * scale, b1),
    c2 = Math.hypot(a2 * scale, b2)
  const hue = (a: number, b: number) => (Math.atan2(b, a * scale) / rad + 360) % 360
  const h1 = hue(a1, b1),
    h2 = hue(a2, b2)
  const d = h2 - h1
  const dh = c1 * c2 === 0 ? 0 : d > 180 ? d - 360 : d < -180 ? d + 360 : d
  const sum = h1 + h2
  const h =
    c1 * c2 === 0 ? sum : Math.abs(d) <= 180 ? sum / 2 : (sum + (sum < 360 ? 360 : -360)) / 2
  const c = (c1 + c2) / 2
  const l = ((l1 + l2) / 2 - 50) ** 2
  const cos = (x: number) => Math.cos(x * rad)
  const t =
    1 - 0.17 * cos(h - 30) + 0.24 * cos(2 * h) + 0.32 * cos(3 * h + 6) - 0.2 * cos(4 * h - 63)
  const dl = (l2 - l1) / (1 + (0.015 * l) / Math.sqrt(20 + l))
  const dc = (c2 - c1) / (1 + 0.045 * c)
  const hueDist = (2 * Math.sqrt(c1 * c2) * Math.sin((dh * rad) / 2)) / (1 + 0.015 * c * t)
  const rotation = -2 * weight(c) * Math.sin(60 * rad * Math.exp(-(((h - 275) / 25) ** 2)))
  return (
    Math.min(
      1000,
      Math.round(10 * Math.sqrt(dl ** 2 + dc ** 2 + hueDist ** 2 + rotation * dc * hueDist)),
    ) / 1000
  )
}

const round = (n: number) => Math.round(n * 100) / 100

function roundedLab(color: string) {
  const [r, g, b] = hsv2rgb(...toHSV(color))
  const value = lab({ r, g, b })
  return { l: round(value.l), a: round(value.a), b: round(value.b) }
}

function hsl(color: string) {
  const [h, s, l] = hsv2hsl(...toHSV(color))
  return { h: Math.round(h + 1e-9) % 360, s: Math.round(s + 1e-9), l: Math.round(l) }
}
const families = colorPalettes.map((f) =>
  f.palettes.map((p) => ({ ...p, ...hsl(p.hex), lab: roundedLab(p.hex) })),
)

// packages/color/src/palette/recommend.ts — select the nearest family, then
// transfer the hue and saturation difference from its lightness match to 500.
function recommendedPalette(color: string) {
  const target = roundedLab(color)
  const { h, s, l } = hsl(color)
  let best = Infinity
  let nearest = families[0]!
  for (const family of families) {
    for (const p of family) {
      const score = delta(target, p.lab)
      if (score <= best) {
        best = score
        nearest = family
      }
    }
  }
  const match = nearest.reduce((a, b) => (Math.abs(a.l - l) < Math.abs(b.l - l) ? a : b))
  return nearest.map((p) => {
    if (p.number === match.number) return color
    const hue = (p.h - Math.abs(h - match.h) + 360) % 360
    const sat = match.s === 0 ? 0 : Math.min(100, p.s * (s / match.s))
    return toHexString(hsv2rgb(...hsl2hsv(hue, sat, p.l))).toLowerCase()
  })
}

// Soybean packages/color/src/palette/antd.ts，主色对应第 6 项。
const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export function getColorPalette(color: string, recommended = false) {
  const [rawH, rawS, rawV] = toHSV(color)
  const h = Math.round(rawH + 1e-9) % 360
  const s = Math.round(rawS + 1e-9)
  const v = Math.round(rawV)
  const family = recommended ? recommendedPalette(color) : undefined
  return new Map(
    stops.map((stop, index) => {
      if (family) return [stop, family[index]!] as const
      const distance = index - 5
      if (distance === 0) return [stop, color] as const
      const hue = (h + (h >= 60 && h <= 240 ? 2 : -2) * distance + 360) % 360
      const saturationDelta = distance < 0 ? 16 * distance : distance === 4 ? 16 : 5 * distance
      const saturation =
        h === 0 && s === 0
          ? 0
          : Math.min(distance === -5 ? 10 : 100, Math.max(6, s + saturationDelta))
      const value = Math.max(0, Math.min(100, v - distance * (distance < 0 ? 5 : 15)))
      return [stop, toHexString(hsv2rgb(hue, saturation, value)).toLowerCase()] as const
    }),
  )
}

export function recommend(color: string) {
  return getColorPalette(color, true).get(500)!
}
