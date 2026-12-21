import en from './lang/en'
import zh from './lang/zh-CN'
import km from './lang/km-KH'
import zhCN from './langs/zh-cn.json'
import enUS from './langs/en-us.json'

const legacy = { 'zh-CN': zh, en, 'km-KH': km }
const current: Record<App.I18n.LangType, App.I18n.Schema> = { 'zh-CN': zhCN, 'en-US': enUS }

function lookup(source: unknown, key: string) {
  let value = source
  for (const part of key.split('.')) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, part)) return undefined
    value = (value as Record<string, unknown>)[part]
  }
  return typeof value === 'string' ? value : undefined
}

export function $t(
  key: I18nType.I18nKey,
  locale: I18nType.LangType | 'en-US' = 'zh-CN',
  values: Record<string, string | number> = {},
) {
  const lang = locale === 'en-US' ? 'en' : locale
  const text =
    (lang !== 'km-KH' ? lookup(current[lang === 'zh-CN' ? 'zh-CN' : 'en-US'], key) : undefined) ??
    lookup(legacy[lang], key) ??
    lookup(zhCN, key) ??
    key
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  )
}
