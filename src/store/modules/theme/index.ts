import { overrideThemeSettings, themeSettings } from '@/theme/settings'
import { createThemeToken, addThemeVarsToGlobal } from './shared'
import { useLayout, themeColors, type Preferences } from '@/layouts/preferences'
import { localStg } from '@/utils/storage'
import { merge } from 'es-toolkit'

function syncThemeVars(settings: Preferences) {
  const { themeTokens, darkThemeTokens } = createThemeToken(
    themeColors(settings),
    settings.tokens,
    settings.recommendColor,
  )
  addThemeVarsToGlobal(themeTokens, darkThemeTokens)
}

export function initThemeSettings() {
  const saved = useLayout.getState().settings
  const apply = import.meta.env.PROD && localStg.get('overrideThemeFlag') !== BUILD_TIME
  const settings = merge(structuredClone(themeSettings), saved)
  if (apply) merge(settings, overrideThemeSettings)
  useLayout.setState({ settings })
  if (apply) localStg.set('overrideThemeFlag', BUILD_TIME)
  syncThemeVars(settings)
  return useLayout.subscribe(({ settings: next }, { settings: prev }) => {
    if (
      next.themeColor !== prev.themeColor ||
      next.recommendColor !== prev.recommendColor ||
      next.otherColor !== prev.otherColor ||
      next.isInfoFollowPrimary !== prev.isInfoFollowPrimary ||
      next.tokens !== prev.tokens
    )
      syncThemeVars(next)
  })
}
