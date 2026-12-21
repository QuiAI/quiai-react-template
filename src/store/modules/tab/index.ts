import { routeFor } from '@/layouts/route-meta'
import { createElement, useMemo } from 'react'
import { useLocation } from '@tanstack/react-router'
import { menuIcon } from '@/layouts/menu-icons'
import { useLayout } from '@/layouts/preferences'
import { useTabOverrides } from './overrides'
import { useRouteStore } from '../route'
import { getTabByRoute, getAllTabs, extractTabsByAllRoutes } from './shared'

export function useTabs() {
  const { routes, home } = useRouteStore()
  const paths = useLayout((s) => s.paths)
  const locale = useLayout((s) => (s.locale === 'zh' ? 'zh-CN' : 'en'))
  const overrides = useTabOverrides()
  const { pathname, searchStr } = useLocation()
  return useMemo(() => {
    const current = routeFor(pathname, routes)
    const active = current
      ? getTabByRoute({ ...current, fullPath: pathname + searchStr }, locale)
      : undefined
    const homeRoute = routes.find((r) => r.path === home)
    const homeTab = homeRoute ? getTabByRoute(homeRoute, locale) : undefined
    const fixed = routes
      .filter(
        (route) =>
          !route.path.includes('/$') && (route.meta.fixedIndexInTab != null || route.meta.affix),
      )
      .map((route) => getTabByRoute(route, locale))
    const opened = extractTabsByAllRoutes(routes, paths, locale)
    const candidates = [...fixed, ...opened, ...(active ? [active] : [])]
    const tabs = getAllTabs(
      candidates.map((tab) => {
        const index = overrides[tab.id]?.fixedIndex
        return index === undefined ? tab : { ...tab, fixedIndex: index ?? undefined }
      }),
      homeTab,
    )
    const pages = tabs.map((tab, index) => ({
      id: tab.id,
      label: overrides[tab.id]?.label ?? tab.label,
      icon: createElement(menuIcon(tab.icon)),
      pinned: index === 0 || tab.fixedIndex != null,
    }))
    return {
      tabs,
      pages,
      active: active?.id ?? pathname,
      activeMenu: routes.find((r) => r.name === current?.meta.activeMenu)?.path ?? pathname,
    }
  }, [routes, home, paths, locale, overrides, pathname, searchStr])
}
