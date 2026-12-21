declare namespace I18nType {
  type LangType = App.I18n.LangType | 'en'
  type I18nKey = App.I18n.I18nKey

  type GetI18nKey<T extends Record<string, unknown>, K extends keyof T = keyof T> = K extends string
    ? T[K] extends Record<string, unknown>
      ? `${K}.${GetI18nKey<T[K]>}`
      : K
    : never
}
