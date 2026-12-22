import { create } from 'zustand'
import { useAuthStore, telemetry } from '@/sdk'
import { routes } from '@/router/modules'
import { registered, HOME } from '@/router/routes'
import { builtinRoutes } from '@/router/routes/builtin'
import { fetchGetConstantRoutes, fetchGetUserRoutes } from '@/service/api'
import { flatten, isExternalHref, normalizeRoutePath } from '@/layouts/route-meta'
import { initUserInfo } from '../auth'
import { generation, getToken, logout, useAccount } from '../auth/shared'
import { sortRoutes } from '@/utils/router/module'
import { createStaticRoutes, filterAuthRoutesByRoles, filterRoutesByDev } from './shared'

type Access = { routes: AuthRoute.Route[]; tree: AuthRoute.Route[]; home: string }
const empty: Access = { routes: [], tree: [], home: HOME }
export const useRouteStore = create<Access>(() => empty)
const dynamic = import.meta.env.VITE_AUTH_ROUTE_MODE === 'dynamic'
const tree = [...routes, ...builtinRoutes.filter((r) => r.name !== 'home')]
const { constantRoutes, authRoutes } = createStaticRoutes(tree)
let pending: Promise<Access> | undefined

function canBeHome(route: AuthRoute.Route) {
  return (
    !route.children?.length && !route.redirect && !route.meta.href && !route.path.includes('/$')
  )
}

function mergeResolvedRoute(
  match: AuthRoute.Route,
  route: AuthRoute.Route | undefined,
  children: AuthRoute.Route[],
): AuthRoute.Route {
  const base = route ?? { ...match, component: 'multi' as const }
  const meta = { ...base.meta, ...match.meta }
  // Only trust local page locations and external destinations.
  if (base.meta.href && isExternalHref(base.meta.href)) meta.href = base.meta.href
  else delete meta.href
  if (base.meta.dynamicPath) meta.dynamicPath = base.meta.dynamicPath
  else delete meta.dynamicPath
  const path = route ? normalizeRoutePath(route) : base.path
  if (path.includes('/$')) meta.hideInMenu = true
  const result = { ...base, path, meta }
  if (children.length) result.children = children
  else delete result.children
  return result
}

export function resolveAccess(
  allowed: AuthRoute.Route[],
  home: string,
  available = registered,
  dev = import.meta.env.DEV,
): Access {
  const local = new Map(available.map((route) => [route.name, route]))
  // Preserve the server's authorized menu hierarchy, while only local registrations can mount pages.
  const accepted = new Set<string>()
  function resolveTree(items: AuthRoute.Route[]): AuthRoute.Route[] {
    return items.flatMap((match) => {
      const route = local.get(match.name)
      if (accepted.has(match.name) || (route?.meta.isDev && !dev)) return []
      accepted.add(match.name)
      const children = resolveTree(match.children ?? [])
      if (!route && !children.length) return []
      if (match.children?.length && !children.length && route?.component !== 'self') return []
      return [mergeResolvedRoute(match, route, children)]
    })
  }
  const menuTree = resolveTree(sortRoutes(filterRoutesByDev(allowed, dev)))
  const permitted = flatten(menuTree).filter((route) => local.has(route.name))
  const first =
    permitted.find((route) => route.name === home && canBeHome(route)) ??
    permitted.find((route) => !route.meta.hideInMenu && !route.meta.hide && canBeHome(route))
  return {
    routes: first ? [first, ...permitted.filter((route) => route !== first)] : permitted,
    tree: menuTree,
    home: first?.path ?? HOME,
  }
}

function fromBackend(items: Api.Route.MenuRoute[]): AuthRoute.Route[] {
  return items.map(({ name, path, meta, children }) => ({
    name,
    path,
    meta,
    children: children?.length ? fromBackend(children) : undefined,
  }))
}

async function loadAccess() {
  const current = generation()
  const token = getToken()
  const info = useAccount.getState().userInfo
  const user =
    info ??
    (token
      ? await initUserInfo().catch((error: unknown) => {
          if (current === generation()) logout()
          throw error
        })
      : null)
  const roles = user?.roles ?? []
  if (dynamic) {
    // Soybean 2.3.1 falls back to local constant routes when the public route API fails.
    const constants = await fetchGetConstantRoutes()
      .then((fixed) => fromBackend(fixed).filter((route) => route.meta.constant))
      .catch((error: unknown) => {
        telemetry.captureError(error, { operation: 'initConstantRoutes' })
        return constantRoutes
      })
    const account = token
      ? await fetchGetUserRoutes().catch((error: unknown) => {
          if (current === generation()) logout()
          throw error
        })
      : null
    return resolveAccess(
      [...constants, ...filterAuthRoutesByRoles(fromBackend(account?.routes ?? []), roles)],
      account?.home ?? import.meta.env.VITE_ROUTE_HOME,
    )
  }
  const superUser = roles.includes(import.meta.env.VITE_STATIC_SUPER_ROLE)
  const authorized = superUser ? authRoutes : filterAuthRoutesByRoles(authRoutes, roles)
  // 显式预览仅开放空白首页，不授予任何业务权限。
  const visible = token
    ? authorized
    : authorized.filter((route) => route.name === 'home' && useAuthStore.getState().preview)
  return resolveAccess([...constantRoutes, ...visible], import.meta.env.VITE_ROUTE_HOME)
}

export function initRoutes(): Promise<Access> {
  if (!pending) {
    const current = generation()
    const task: Promise<Access> = loadAccess()
      .then((access) => {
        if (current !== generation() || pending !== task) return initRoutes()
        useRouteStore.setState(access)
        return access
      })
      .catch((error: unknown) => {
        if (pending !== task) return initRoutes()
        pending = undefined
        telemetry.captureError(error, { operation: 'initRoutes' })
        useRouteStore.setState(empty)
        return empty
      })
    pending = task
  }
  return pending
}

useAccount.subscribe((next, prev) => {
  if (
    next.generation !== prev.generation ||
    (useRouteStore.getState().routes.length > 0 && next.userInfo !== prev.userInfo)
  ) {
    pending = undefined
    useRouteStore.setState(empty)
  }
})
