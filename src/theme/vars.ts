export const THEME_COLOR_KEYS: App.Theme.ThemeColorKey[] = [
  'primary',
  'info',
  'success',
  'warning',
  'error',
]
const COLOR_PALETTE_NUMBERS: App.Theme.ColorPaletteNumber[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
]

export function isThemePaletteColor(
  value: Record<string, string>,
): value is App.Theme.ThemePaletteColor {
  const hasColor = (key: string) => typeof value[key] === 'string'
  return THEME_COLOR_KEYS.every(
    (key) => hasColor(key) && COLOR_PALETTE_NUMBERS.every((number) => hasColor(`${key}-${number}`)),
  )
}

/** Create color palette vars */
function createColorPaletteVars(): App.Theme.ThemePaletteColor {
  const colorPaletteVar: Record<string, string> = {}

  for (const color of THEME_COLOR_KEYS) {
    colorPaletteVar[color] = `rgb(var(--${color}-color))`
    for (const number of COLOR_PALETTE_NUMBERS) {
      colorPaletteVar[`${color}-${number}`] = `rgb(var(--${color}-${number}-color))`
    }
  }

  if (!isThemePaletteColor(colorPaletteVar)) throw new Error('主题调色板变量生成不完整')
  return colorPaletteVar
}

const colorPaletteVars = createColorPaletteVars()

/** Theme vars */
export const themeVars: App.Theme.ThemeTokenCSSVars = {
  colors: {
    ...colorPaletteVars,
    nprogress: 'rgb(var(--nprogress-color))',
    container: 'rgb(var(--container-bg-color))',
    layout: 'rgb(var(--layout-bg-color))',
    inverted: 'rgb(var(--inverted-bg-color))',
    'base-text': 'rgb(var(--base-text-color))',
  },
  boxShadow: {
    header: 'var(--header-box-shadow)',
    sider: 'var(--sider-box-shadow)',
    tab: 'var(--tab-box-shadow)',
  },
}
