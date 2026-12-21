import { sortBy } from 'es-toolkit'

/**
 * 权限路由排序
 * @param routes - 权限路由
 */
export function sortRoutes(routes: AuthRoute.Route[]): AuthRoute.Route[] {
  return sortBy(routes, [(route) => route.meta.order ?? 0]).map((route) =>
    route.children ? { ...route, children: sortRoutes(route.children) } : route,
  )
}

/**
 * 处理全部导入的路由模块
 * @param modules - 路由模块
 */
export function handleModuleRoutes(modules: AuthRoute.RouteModule) {
  const routes: AuthRoute.Route[] = []

  for (const item of Object.values(modules)) routes.push(item.default)
  return sortRoutes(routes)
}
