import { getColorPalette } from './color'

export { getColorPalette }

export function recommend(color: string) {
  return getColorPalette(color, true).get(500)!
}
