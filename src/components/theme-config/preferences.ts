import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useMediaQuery } from 'usehooks-ts'
import { themeSettings } from './settings/theme'
import zh from './settings/zh-cn.json'
import en from './settings/en-us.json'

export type Preferences = typeof themeSettings
interface LayoutState {
  settings: Preferences
  locale: 'zh' | 'en'
  collapsed: boolean
  pinMenu: boolean
  paths: string[]
  update: (patch: Partial<Preferences>) => void
  toggle: () => void
  setPaths: (paths: string[]) => void
  reset: () => void
}

export const useThemeConfig = create<LayoutState>()(
  persist(
    (set) => ({
      settings: themeSettings,
      locale: 'zh',
      collapsed: false,
      pinMenu: false,
      paths: [],
      update: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggle: () => set((state) => ({ collapsed: !state.collapsed })),
      setPaths: (paths) => set({ paths }),
      reset: () => set({ settings: themeSettings }),
    }),
    {
      name: 'quiai-theme-v2',
      partialize: ({ settings, paths, locale, pinMenu }) => ({
        pinMenu,
        settings,
        locale,
        paths: settings.tab.cache ? paths : [],
      }),
    },
  ),
)
export function useLabels() {
  return useThemeConfig((state) => (state.locale === 'zh' ? zh : en))
}
export function useDarkMode() {
  const system = useMediaQuery('(prefers-color-scheme: dark)')
  const scheme = useThemeConfig((state) => state.settings.themeScheme)
  return scheme === 'auto' ? system : scheme === 'dark'
}
export function themeColors(s: Preferences) {
  return {
    primary: s.themeColor,
    ...s.otherColor,
    info: s.isInfoFollowPrimary ? s.themeColor : s.otherColor.info,
  }
}
