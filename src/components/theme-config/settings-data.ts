import { defu } from 'defu'
import { themeSettings } from './settings/theme'
import standard from './settings/preset/default.json'
import compact from './settings/preset/compact.json'
import dark from './settings/preset/dark.json'
import azir from './settings/preset/azir.json'

export const presets = { default: standard, azir, compact, dark }
export const modes = [
  'vertical',
  'vertical-mix',
  'vertical-hybrid-header-first',
  'horizontal',
  'top-hybrid-sidebar-first',
  'top-hybrid-header-first',
] as const
export const timeFormats = [
  'YYYY-MM-DD HH:mm',
  'YYYY-MM-DD HH:mm:ss',
  'YYYY/MM/DD HH:mm',
  'YYYY/MM/DD HH:mm:ss',
  'HH:mm',
  'HH:mm:ss',
  'MM-DD HH:mm',
]
export const schemes = ['light', 'dark', 'auto'] as const
export const swatches = [
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#a855f7',
  '#0ea5e9',
  '#06b6d4',
  '#f43f5e',
  '#ef4444',
  '#ec4899',
  '#d946ef',
  '#f97316',
  '#f59e0b',
  '#eab308',
  '#84cc16',
  '#22c55e',
  '#10b981',
]

export function presetSettings(id: keyof typeof presets) {
  const preset = presets[id]
  const settings = Object.fromEntries(
    Object.keys(themeSettings)
      .filter((key) => key in preset)
      .map((key) => [key, preset[key as keyof typeof preset]]),
  )
  return defu(settings, themeSettings) as typeof themeSettings
}
