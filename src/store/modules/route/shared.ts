import { isDev } from '@/constants/env'
import { sortRoutes } from '@/utils/router/module'
import { getTopLevelMenu } from '@/utils/router/helpers'

/**
 * Filter auth routes by roles
 *
 * @param routes Auth routes
 * @param roles Roles
 */
export function filterAuthRoutesByRoles(routes: AuthRoute.Route[], roles: string[]) {
  return routes.flatMap((route) => filterAuthRouteByRoles(route, roles))
}

/**
 * Filter auth route by roles
 *
 * @param route Auth route
 * @param roles Roles
 */
function filterAuthRouteByRoles(route: AuthRoute.Route, roles: string[]): AuthRoute.Route[] {
  const routeRoles = route.meta.roles ?? route.meta.permissions ?? []

  // if the route's "roles" is empty, then it is allowed to access
  const isEmptyRoles = !routeRoles.length

  // if the user's role is included in the route's "roles", then it is allowed to access
  const hasPermission = routeRoles.some(
    (role) =>
      roles.includes(role) || (!route.meta.roles && roles.includes('R_' + role.toUpperCase())),
  )

  const filterRoute = { ...route }

  if (filterRoute.children?.length) {
    filterRoute.children = filterRoute.children.flatMap((item) =>
      filterAuthRouteByRoles(item, roles),
    )
  }

  // Exclude the route if it has no children after filtering
  if (filterRoute.children?.length === 0) {
    return []
  }

  return hasPermission || isEmptyRoles ? [filterRoute] : []
}

/**
 * Filter routes by `isDev` of meta
 *
 * The route with `meta.isDev` set to true is only loaded in the development environment
 *
 * @param routes Auth routes
 */
export function filterRoutesByDev(routes: AuthRoute.Route[], dev = isDev) {
  // in the development environment, all routes are loaded
  if (dev) {
    return routes
  }

  return routes.flatMap((route) => filterRouteByDev(route))
}

/**
 * Filter route by `isDev` of meta
 *
 * @param route Auth route
 */
function filterRouteByDev(route: AuthRoute.Route): AuthRoute.Route[] {
  // exclude the route configured with `meta.isDev` outside the development environment
  if (route.meta?.isDev) {
    return []
  }

  const filterRoute = { ...route }

  if (filterRoute.children?.length) {
    filterRoute.children = filterRoute.children.flatMap((item) => filterRouteByDev(item))
  }

  // Exclude the route if it has no children after filtering
  if (filterRoute.children?.length === 0) {
    return []
  }

  return [filterRoute]
}

function isConstantRoute(route: AuthRoute.Route) {
  return (
    route.meta.constant ||
    (route.meta.requiresAuth === false && !(route.meta.roles ?? route.meta.permissions)?.length)
  )
}

export function createStaticRoutes(routes: AuthRoute.Route[]) {
  const sorted = sortRoutes(filterRoutesByDev(routes))
  return {
    constantRoutes: sorted.filter(isConstantRoute),
    authRoutes: sorted.filter((route) => !isConstantRoute(route)),
  }
}

export function getSelectedMenuKeyPathByKey(key: string, menus: App.GlobalMenuOption[]): string[] {
  const menu = getTopLevelMenu(key, menus)
  if (!menu) return []
  return [menu.key, ...(menu.children ? getSelectedMenuKeyPathByKey(key, menu.children) : [])]
}

export function transformMenuToSearchMenus(menus: App.GlobalMenuOption[]): App.GlobalMenuOption[] {
  return menus.flatMap((menu) =>
    menu.children?.length ? transformMenuToSearchMenus(menu.children) : [menu],
  )
}
