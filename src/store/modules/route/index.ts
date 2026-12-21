import { create } from 'zustand'
import { useAuthStore, telemetry } from '@/sdk'
import { routes } from '@/router/modules'
import { registered, HOME } from '@/router/routes'
import { builtinRoutes } from '@/router/routes/builtin'
import { fetchGetConstantRoutes, fetchGetUserRoutes } from '@/service/api'
import { flatten } from '@/layouts/route-meta'
import { initUserInfo } from '../auth'
import { generation, getToken, logout, useAccount } from '../auth/shared'
import { sortRoutes } from '@/utils/router/module'
import { createStaticRoutes, filterAuthRoutesByRoles, filterRoutesByDev } from './shared'
import { localStg } from '@/utils/storage'

type Access = { routes: AuthRoute.Route[]; home: string }
const empty: Access = { routes: [], home: HOME }
export const useRouteStore = create<Access>(() => empty)
const dynamic = import.meta.env.VITE_AUTH_ROUTE_MODE === 'dynamic'
const tree = [...routes, ...builtinRoutes.filter((r) => r.name !== 'home')]
const { constantRoutes, authRoutes } = createStaticRoutes(tree)
let pending: Promise<Access> | undefined

export function resolveAccess(
  allowed: AuthRoute.Route[],
  home: string,
  available = registered,
  dev = import.meta.env.DEV,
): Access {
  const local = new Map(available.map((route) => [route.name, route]))
  const permitted = flatten(sortRoutes(filterRoutesByDev(allowed, dev))).flatMap((match) => {
    const route = local.get(match.name)
    if (!route || (route.meta.isDev && !dev)) return []
    local.delete(match.name)
    const meta = { ...route.meta, ...match.meta }
    if (route.path.includes('/$')) meta.hideInMenu = true
    return [{ ...route, meta }]
  })
  const first =
    permitted.find((route) => route.name === home && !route.path.includes('/$')) ??
    permitted.find((route) => !route.meta.hideInMenu && !route.meta.hide)
  return {
    routes: first ? [first, ...permitted.filter((route) => route !== first)] : permitted,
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
    (token && (dynamic || localStg.get('refreshToken'))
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
  // 保留原模板的空白首页预览。显式登出清空 SDK 权限，不能再通过预览进入。
  const visible = token
    ? authorized
    : authorized.filter(
        (route) => route.name === 'home' && useAuthStore.getState().hasPermission('order:read'),
      )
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
