import { hsv2hsl } from '@/components/theme-config/settings/color-space'
import { getColorPalette as themePalette } from '@/components/theme-config/settings/recommend'
import { getColorName } from './name'
import { colord, mixColor } from './shared'
import type {
  AnyColor,
  ColorIndex,
  ColorPaletteFamily,
  ColorPaletteMatch,
  ColorPaletteNumber,
} from './types'

/** Ant Design by default. Recommended palettes may put the input at a stop other than 500. */
export function getColorPalette(
  color: AnyColor,
  recommended = false,
): Map<ColorPaletteNumber, string> {
  const source = colord(color)
  if (!source.isValid()) {
    throw new Error(
      recommended ? 'Invalid color, please check color value!' : 'invalid input color value',
    )
  }
  const hex = source.toHex()
  if (!recommended) {
    // Ant Design steps start from rounded HSV. Going through hex first loses
    // precision for HSL, HSV and fractional RGB inputs.
    const { h, s, v } = source.toHsv()
    const [, saturation, lightness] = hsv2hsl(h, s, v)
    const palette = themePalette(`hsl(${h}, ${saturation}%, ${lightness}%)`)
    palette.set(500, hex)
    return palette
  }

  // Settings parses six-digit hex only. Its result preserves the original input
  // at the matched stop, so RGBA can mark that stop without losing its alpha.
  if (hex.length === 7) return themePalette(hex, true)
  const rgba = source.toRgbString()
  const palette = themePalette(rgba, true)
  for (const [stop, value] of palette) {
    if (value === rgba) palette.set(stop, hex)
  }
  return palette
}

export function getPaletteColorByNumber(
  color: AnyColor,
  number: ColorPaletteNumber,
  recommended = false,
) {
  return getColorPalette(color, recommended).get(number)!
}

// Soybean Admin v2.3.1 · packages/color/src/palette/antd.ts
const darkColorMap = [
  { index: 7, opacity: 0.15 },
  { index: 6, opacity: 0.25 },
  { index: 5, opacity: 0.3 },
  { index: 5, opacity: 0.45 },
  { index: 5, opacity: 0.65 },
  { index: 5, opacity: 0.85 },
  { index: 5, opacity: 0.9 },
  { index: 4, opacity: 0.93 },
  { index: 3, opacity: 0.95 },
  { index: 2, opacity: 0.97 },
  { index: 1, opacity: 0.98 },
]

export function getAntDColorPalette(
  color: AnyColor,
  darkTheme = false,
  darkThemeMixColor = '#141414',
) {
  const colors = Array.from(getColorPalette(color).values())
  if (!darkTheme) return colors
  return darkColorMap.map(({ index, opacity }) =>
    mixColor(darkThemeMixColor, colors[index]!, opacity),
  )
}

export function getAntDPaletteColorByIndex(color: AnyColor, index: ColorIndex) {
  return getAntDColorPalette(color)[index - 1]!
}

export function getRecommendedColorPaletteFamily(color: string): ColorPaletteFamily {
  const colors = getColorPalette(color, true)
  return {
    name: getColorName(color).toLowerCase().replace(/\s/g, '-'),
    palettes: Array.from(colors, ([number, hex]) => ({ number, hex })),
  }
}

export function getRecommendedColorPalette(color: string): ColorPaletteMatch {
  const family = getRecommendedColorPaletteFamily(color)
  const colorMap = new Map(family.palettes.map((p) => [p.number, p]))
  const hex = colord(color).toHex()
  return {
    ...family,
    colorMap,
    main: colorMap.get(500)!,
    match: family.palettes.find((p) => p.hex === hex)!,
  }
}

export function getRecommendedPaletteColorByNumber(color: string, number: ColorPaletteNumber) {
  return getPaletteColorByNumber(color, number, true)
}
