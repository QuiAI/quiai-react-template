import { defu } from 'defu'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useMediaQuery } from 'usehooks-ts'
import { themeSettings } from './settings/theme'
import zh from './settings/zh-cn.json'
import en from './settings/en-us.json'

export type Preferences = typeof themeSettings
function isPartialLayoutState(value: unknown): value is Partial<LayoutState> {
  return typeof value === 'object' && value !== null
}

interface LayoutState {
  settings: Preferences
  locale: 'zh' | 'en'
  collapsed: boolean
  pinMenu: boolean
  paths: string[]
  tabLocations: Record<string, string>
  setTabLocation: (id: string, href: string) => void
  scrollPositions: Record<string, { left: number; top: number }>
  drawerOpen: boolean
  refreshRequest: number
  refreshDuration: number
  setDrawerOpen: (open: boolean) => void
  refreshPage: (duration?: number) => void
  saveScrollPositions: (positions: LayoutState['scrollPositions']) => void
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
      tabLocations: {},
      setTabLocation: (id, href) =>
        set((state) => ({ tabLocations: { ...state.tabLocations, [id]: href } })),
      scrollPositions: {},
      drawerOpen: false,
      refreshRequest: 0,
      refreshDuration: 300,
      setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
      refreshPage: (duration = 300) =>
        set((state) => ({
          refreshRequest: state.refreshRequest + 1,
          refreshDuration: Math.max(0, duration),
        })),
      saveScrollPositions: (positions) =>
        set((state) => ({
          scrollPositions: Object.fromEntries(
            Object.entries(positions).filter(([id]) => state.paths.includes(id)),
          ),
        })),
      update: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggle: () => set((state) => ({ collapsed: !state.collapsed })),
      setPaths: (paths) =>
        set((state) => ({
          paths,
          scrollPositions: Object.fromEntries(
            Object.entries(state.scrollPositions).filter(([id]) => paths.includes(id)),
          ),
          tabLocations: Object.fromEntries(
            Object.entries(state.tabLocations).filter(([id]) => paths.includes(id)),
          ),
        })),
      reset: () => set({ settings: themeSettings }),
    }),
    {
      name: 'quiai-theme-v2',
      merge: (persisted, current) => {
        const saved = isPartialLayoutState(persisted) ? persisted : undefined
        return { ...current, ...saved, settings: defu(saved?.settings, current.settings) }
      },
      partialize: ({ settings, paths, locale, pinMenu, scrollPositions, tabLocations }) => ({
        pinMenu,
        settings,
        locale,
        paths: settings.tab.cache ? paths : [],
        scrollPositions: settings.tab.cache ? scrollPositions : {},
        tabLocations: settings.tab.cache ? tabLocations : {},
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
