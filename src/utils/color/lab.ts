import type { LabColor, RgbaColor } from './types'
import { lab } from '@/components/theme-config/settings/recommend'
export { lab, delta } from '@/components/theme-config/settings/recommend'

function srgb(v: number) {
  const channel = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
  return 255 * Math.min(1, Math.max(0, channel))
}

const inverse = (v: number) => (v > 6 / 29 ? v ** 3 : (v - 4 / 29) * (108 / 841))

export function fromLab({ l, a, b }: LabColor, alpha: number): RgbaColor {
  const fy = (Math.max(0, Math.min(100, l)) + 16) / 116
  const x = inverse(fy + a / 500) * 0.96422
  const y = inverse(fy)
  const z = inverse(fy - b / 200) * 0.82521
  const g = srgb(-0.9787684 * x + 1.9161415 * y + 0.033454 * z)
  if (!a && !b) return { r: g, g, b: g, a: alpha }
  return {
    r: srgb(3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
    g,
    b: srgb(0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
    a: alpha,
  }
}

export function mix(first: RgbaColor, second: RgbaColor, ratio: number, space: 'lab' | 'rgb') {
  if (ratio === 0) return first
  if (ratio === 1) return second
  const blend = (x: number, y: number) => x + (y - x) * ratio
  const alpha = blend(first.a, second.a)
  if (space === 'rgb') {
    return {
      r: blend(first.r, second.r),
      g: blend(first.g, second.g),
      b: blend(first.b, second.b),
      a: alpha,
    }
  }
  const x = lab(first)
  const y = lab(second)
  return fromLab({ l: blend(x.l, y.l), a: blend(x.a, y.a), b: blend(x.b, y.b) }, alpha)
}
