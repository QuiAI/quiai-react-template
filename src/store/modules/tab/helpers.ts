import { routeFor } from '@/layouts/route-meta'
import { getTabIdByRoute } from './shared'
import { useLayout } from '@/layouts/preferences'

export function getTabRoute(route: AuthRoute.Route, href = route.path): App.GlobalTabRoute {
  return {
    name: route.name,
    fullPath: getTabIdByRoute({ ...route, fullPath: href }),
    meta: route.meta,
    scrollPosition: { left: 0, top: 0 },
  }
}

/**
 * 获取该页签在多页签数据中的索引
 * @param tabs - 多页签数据
 * @param fullPath - 该页签的路径
 */
export function getIndexInTabRoutes(tabs: App.GlobalTabRoute[], fullPath: string) {
  return tabs.findIndex((tab) => tab.fullPath === fullPath)
}

/**
 * 判断该页签是否在多页签数据中
 * @param tabs - 多页签数据
 * @param fullPath - 该页签的路径
 */
export function isInTabRoutes(tabs: App.GlobalTabRoute[], fullPath: string) {
  return getIndexInTabRoutes(tabs, fullPath) > -1
}

/**
 * 根据路由名称获取该页签在多页签数据中的索引
 * @param tabs - 多页签数据
 * @param routeName - 路由名称
 */
export function getIndexInTabRoutesByRouteName(tabs: App.GlobalTabRoute[], routeName: string) {
  return tabs.findIndex((tab) => tab.name === routeName)
}

export function getTabRoutes(routes: AuthRoute.Route[]) {
  return useLayout.getState().paths.flatMap((href) => {
    const route = routeFor(href, routes)
    return route ? [getTabRoute(route, href)] : []
  })
}

export function clearTabRoutes() {
  const layout = useLayout.getState()
  layout.setPaths([])
  layout.setDrawerOpen(false)
}
