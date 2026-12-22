import { themeSettings } from './settings/theme'
import standard from './settings/preset/default.json'
import compact from './settings/preset/compact.json'
import dark from './settings/preset/dark.json'
import azir from './settings/preset/azir.json'
import inset from './settings/preset/inset.json'

export const presets = { default: standard, inset, compact, dark, azir }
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

// Only merge keys in ThemeSetting. The name, version and description belong to the preset card.
function fillDefaults<T extends object>(defaults: T, preset: unknown): T {
  if (!isRecord(preset)) return defaults
  const merged = { ...defaults }
  for (const key in defaults) {
    const fallback: unknown = Reflect.get(defaults, key)
    const incoming: unknown = Reflect.get(preset, key)
    if (isRecord(fallback) && isRecord(incoming)) {
      Reflect.set(merged, key, fillDefaults(fallback, incoming))
    } else if (incoming != null) {
      Reflect.set(merged, key, incoming)
    }
  }
  return merged
}

export function presetSettings(id: keyof typeof presets) {
  return fillDefaults(themeSettings, presets[id])
}
