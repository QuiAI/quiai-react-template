import { getColorPalette } from '@/components/theme-config/settings/recommend'
import { getRgb } from '@/utils/color/shared'
import { themeSettings } from '@/theme/settings'
import { isThemePaletteColor, themeVars, THEME_COLOR_KEYS } from '@/theme/vars'
import { DARK_CLASS } from '@/constants/app'

/**
 * create theme token css vars value by theme settings
 *
 * @param colors Theme colors
 * @param tokens Theme setting tokens
 * @param [recommended=false] Use recommended color. Default is `false`
 */
export function createThemeToken(
  colors: App.Theme.ThemeColor,
  tokens: {
    light: App.Theme.ThemeSettingToken
    dark?: {
      colors?: Partial<App.Theme.ThemeSettingTokenColor>
      boxShadow?: Partial<App.Theme.ThemeSettingTokenBoxShadow>
    }
  } = themeSettings.tokens,
  recommended = false,
) {
  const paletteColors = createThemePaletteColors(colors, recommended)

  const { light, dark } = tokens

  const themeTokens: App.Theme.ThemeTokenCSSVars = {
    colors: {
      ...paletteColors,
      nprogress: paletteColors.primary,
      ...light.colors,
    },
    boxShadow: {
      ...light.boxShadow,
    },
  }

  const darkThemeTokens: App.Theme.ThemeTokenCSSVars = {
    colors: {
      ...themeTokens.colors,
      ...dark?.colors,
    },
    boxShadow: {
      ...themeTokens.boxShadow,
      ...dark?.boxShadow,
    },
  }

  return {
    themeTokens,
    darkThemeTokens,
  }
}

/**
 * Create theme palette colors
 *
 * @param colors Theme colors
 * @param [recommended=false] Use recommended color. Default is `false`
 */
function createThemePaletteColors(
  colors: App.Theme.ThemeColor,
  recommended = false,
): App.Theme.ThemePaletteColor {
  const colorPaletteVar: Record<string, string> = {}

  for (const key of THEME_COLOR_KEYS) {
    const colorMap = getColorPalette(colors[key], recommended)

    colorPaletteVar[key] = colorMap.get(500)!

    colorMap.forEach((hex, number) => {
      colorPaletteVar[`${key}-${number}`] = hex
    })
  }

  if (!isThemePaletteColor(colorPaletteVar)) throw new Error('主题调色板生成不完整')
  return colorPaletteVar
}

// 保留原版 RGB 通道变量，和 registry 自带的 Tailwind 变量并存。
function setThemeVars(rule: CSSStyleRule, tokens: App.Theme.ThemeTokenCSSVars) {
  for (const group of ['colors', 'boxShadow'] as const) {
    for (const [key, ref] of Object.entries(themeVars[group])) {
      const name = ref.match(/var\((--[\w-]+)\)/)?.[1]
      const value = tokens[group][key]
      if (!name || !value) continue
      if (group === 'colors') {
        const { r, g, b } = getRgb(value)
        rule.style.setProperty(name, [r, g, b].join(' '))
      } else rule.style.setProperty(name, value)
    }
  }
}

export function addThemeVarsToGlobal(
  tokens: App.Theme.ThemeTokenCSSVars,
  darkTokens: App.Theme.ThemeTokenCSSVars,
) {
  let style = document.querySelector<HTMLStyleElement>('style#theme-vars')
  if (!style) {
    style = document.createElement('style')
    style.id = 'theme-vars'
    style.textContent = ':root {} html.' + DARK_CLASS + ' {}'
    document.head.appendChild(style)
  }
  const rules = style.sheet?.cssRules
  if (!rules || rules.length < 2) return
  const lightRule = rules[0]
  const darkRule = rules[1]
  if (!(lightRule instanceof CSSStyleRule) || !(darkRule instanceof CSSStyleRule)) return
  setThemeVars(lightRule, tokens)
  setThemeVars(darkRule, darkTokens)
}
