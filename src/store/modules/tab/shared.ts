import { routeFor } from '@/layouts/route-meta'
import { sortBy } from 'es-toolkit'
import { $t } from '@/locales'

export function getTabIdByRoute({ path, fullPath, query, meta }: App.Global.TabRoute) {
  if (!meta.multiTab) return path
  const params = new URLSearchParams(fullPath?.split('#')[0]?.split('?')[1] ?? '')
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value))
  }
  params.sort()
  const hash = fullPath?.split('#').slice(1).join('#')
  return path + (params.size ? '?' + params.toString() : '') + (hash ? '#' + hash : '')
}

export function getTabByRoute(
  route: App.Global.TabRoute,
  locale: I18nType.LangType = 'zh-CN',
): App.Global.Tab {
  const { name, meta, fullPath, path } = route
  const i18nKey = meta.i18nKey ?? meta.i18nTitle
  return {
    id: getTabIdByRoute(route),
    routeKey: name,
    fullPath: fullPath ?? path,
    label: i18nKey ? $t(i18nKey, locale) : meta.title,
    i18nKey,
    icon: meta.icon ?? import.meta.env.VITE_MENU_ICON,
    localIcon: meta.localIcon,
    iconFontSize: meta.iconFontSize,
    fixedIndex: meta.fixedIndexInTab ?? (meta.affix ? 0 : undefined),
  }
}

export function getAllTabs(tabs: App.Global.Tab[], home?: App.Global.Tab) {
  if (!home) return []
  const unique = new Map(tabs.map((tab) => [tab.id, tab]))
  const currentHome = unique.get(home.id) ?? home
  unique.delete(home.id)
  const rest = [...unique.values()]
  const fixed = sortBy(
    rest.filter((t) => t.fixedIndex != null),
    [(t) => t.fixedIndex!],
  )
  return [
    { ...currentHome, fixedIndex: home.fixedIndex },
    ...fixed,
    ...rest.filter((t) => t.fixedIndex == null),
  ]
}

export function extractTabsByAllRoutes(
  routes: AuthRoute.Route[],
  paths: string[],
  locale: I18nType.LangType,
) {
  return paths.flatMap((fullPath) => {
    const route = routeFor(fullPath, routes)
    return route &&
      route.meta.singleLayout !== 'blank' &&
      !route.meta.href &&
      (!route.children?.length || route.component === 'self') &&
      !route.redirect
      ? [getTabByRoute({ ...route, fullPath }, locale)]
      : []
  })
}
