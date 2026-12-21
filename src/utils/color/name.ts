import { colorNameMap, colorNames } from './constant/name'
import { colord } from './shared'

function coordinates(hex: string) {
  const c = colord(hex)
  return { ...c.toRgb(), ...c.toHsl() }
}

let samples: ReturnType<typeof coordinates>[] | undefined

/** Soybean Admin v2.3.1 nearest-name score, with an exact-match fast path. */
export function getColorName(color: string) {
  const hex = colord(color).toHex().slice(0, 7)
  const exact = colorNameMap[hex]
  if (exact) return exact

  samples ??= colorNames.map(([value]) => coordinates(value))
  const target = coordinates(hex)
  let best = Infinity
  let name = ''
  for (const [index, { r, g, b, h, s, l }] of samples.entries()) {
    const rgb = (target.r - r) ** 2 + (target.g - g) ** 2 + (target.b - b) ** 2
    const hsl = (target.h - h) ** 2 + (target.s - s) ** 2 + (target.l - l) ** 2
    const distance = rgb + hsl * 2
    if (distance < best) {
      best = distance
      name = colorNames[index]![1]
    }
  }
  return name
}
