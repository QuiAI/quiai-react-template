// Hue uses degrees. Saturation, lightness and brightness use percentages.
export type HSV = [number, number, number]
type RGB = [number, number, number]
type HSL = [number, number, number]

export function rgb2hsv(r: number, g: number, b: number): HSV {
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  if (!delta) return [0, 0, (max * 100) / 255]
  const sector = max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta
  return [(sector * 60 + 360) % 360, (delta * 100) / max, (max * 100) / 255]
}

export function hsv2rgb(h: number, s: number, v: number): RGB {
  function channel(offset: number) {
    const k = (offset + h / 60) % 6
    const factor = Math.max(0, Math.min(k, 4 - k, 1))
    // Match colord's nine decimal places before rounding to an 8-bit channel.
    const value = (v / 100) * (1 - (s / 100) * factor)
    return Math.round(Math.round(255e9 * value) / 1e9)
  }
  return [channel(5), channel(3), channel(1)]
}

export function hsl2hsv(h: number, s: number, l: number): HSV {
  const v = l + (s / 100) * Math.min(l, 100 - l)
  return [h, v === 0 ? 0 : (200 * (v - l)) / v, v]
}
export function hsv2hsl(h: number, s: number, v: number): HSL {
  const l = v * (1 - s / 200)
  return [h, l <= 0 || l >= 100 ? 0 : (100 * (v - l)) / Math.min(l, 100 - l), l]
}

export function toHSV(color: string): HSV {
  if (color.startsWith('#')) {
    const digits = color.slice(1)
    const hex = digits.length === 3 ? Array.from(digits, (c) => c + c).join('') : digits
    const rgb = Number.parseInt(hex, 16)
    return rgb2hsv(rgb >> 16, (rgb >> 8) & 255, rgb & 255)
  }
  const [a = 0, b = 0, c = 0] = color.match(/[\d.]+/g)?.map(Number) ?? []
  return color.startsWith('hsl') ? hsl2hsv(a, b, c) : rgb2hsv(a, b, c)
}

export function toHexString(rgb: RGB) {
  return (
    '#' +
    rgb
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}
export function toRgbString(rgb: RGB) {
  return 'rgb(' + rgb.join(', ') + ')'
}
export function toHslString([h, s, l]: HSL) {
  return 'hsl(' + Math.round(h) + ', ' + Math.round(s) + '%, ' + Math.round(l) + '%)'
}
