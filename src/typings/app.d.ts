declare namespace App {
  namespace I18n {
    type Schema = typeof import('../locales/langs/zh-cn.json')
    type I18nKey = I18nType.GetI18nKey<Schema>
    type LangType = 'zh-CN' | 'en-US'
  }
  namespace Theme {
    type ColorPaletteNumber = import('@/utils/color/types').ColorPaletteNumber
    type ThemeColorKey = keyof ThemeColor

    type ThemePaletteColor = {
      [key in ThemeColorKey | `${ThemeColorKey}-${ColorPaletteNumber}`]: string
    }

    type BaseToken = Record<string, Record<string, string>>

    interface ThemeSettingTokenColor {
      /** the progress bar color, if not set, will use the primary color */
      nprogress?: string
      container: string
      layout: string
      inverted: string
      'base-text': string
    }

    interface ThemeSettingTokenBoxShadow {
      header: string
      sider: string
      tab: string
    }

    interface ThemeSettingToken {
      colors: ThemeSettingTokenColor
      boxShadow: ThemeSettingTokenBoxShadow
    }

    type ThemeTokenColor = ThemePaletteColor & ThemeSettingTokenColor

    /** Theme token CSS variables */
    type ThemeTokenCSSVars = {
      colors: ThemeTokenColor & { [key: string]: string }
      boxShadow: ThemeSettingTokenBoxShadow & { [key: string]: string }
    }
    type ThemeSetting = import('../layouts/preferences').Preferences
    type ThemeColor = ReturnType<typeof import('../layouts/preferences').themeColors>
  }
  namespace Service {
    interface Response<T> {
      code: string | number
      msg: string
      data: T
    }
    type ServiceConfig = ReturnType<typeof import('../utils/service').createServiceConfig>
  }
  namespace Global {
    interface RouterPushOptions {
      query?: Record<string, unknown>
      params?: Record<string, string | number>
    }
    type Menu = App.GlobalMenuOption
    type TabRoute = Pick<AuthRoute.Route, 'name' | 'path' | 'meta'> & {
      fullPath?: string
      query?: Record<string, string | boolean | number | undefined>
    }
    interface Tab {
      id: string
      routeKey: string
      fullPath: string
      label: string
      fixedIndex?: number
      i18nKey?: I18nType.I18nKey
      icon?: string
      localIcon?: string
      iconFontSize?: number
    }
  }
}
