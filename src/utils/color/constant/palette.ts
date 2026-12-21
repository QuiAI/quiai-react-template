import { colorPalettes as families } from '@/components/theme-config/settings/palette'
import type { ColorPaletteFamily } from '../types'

// The settings module widens the literal stop numbers to number.
export const colorPalettes = families as ColorPaletteFamily[]
