import { overrideThemeSettings, themeSettings } from '@/theme/settings'
import { createThemeToken, addThemeVarsToGlobal } from './shared'
import { useLayout, themeColors, type Preferences } from '@/layouts/preferences'
import { localStg } from '@/utils/storage'
import { defu } from 'defu'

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
  let settings = defu(saved, themeSettings)
  if (apply) settings = defu(overrideThemeSettings, settings)
  useLayout.setState({ settings })
  if (apply) localStg.set('overrideThemeFlag', BUILD_TIME, null)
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
