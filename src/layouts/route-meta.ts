import { routes } from '@/router/modules'
import { builtinRoutes } from '@/router/routes/builtin'

export function flatten(tree: AuthRoute.Route[]): AuthRoute.Route[] {
  return tree.flatMap((route) => (route.children ? [route, ...flatten(route.children)] : [route]))
}
export const allRoutes = flatten(routes)
const definitions = [...allRoutes, ...builtinRoutes]

/** Thin used Vue Router's :param syntax. The React router uses $param. */
export function normalizeRoutePath(route: AuthRoute.Route) {
  return (route.meta.dynamicPath ?? route.path).replace(/:([A-Za-z_]\w*)(?:\([^/]*\))?\??/g, '$$$1')
}

export function isExternalHref(href?: string): href is string {
  if (!href) return false
  try {
    return ['http:', 'https:'].includes(new URL(href).protocol)
  } catch {
    return false
  }
}

export function transformRouteNameToRoutePath(name: string) {
  return name === 'root' || name === 'home' ? '/' : '/' + name.replaceAll('_', '/')
}

export function transformRoutePathToRouteName(path: string) {
  return path === '/' ? 'root' : path.split('/').slice(1).join('_')
}

// 路由表保存 TanStack 的 /$id，页签和回跳保存访问时的实际路径。
export function routeFor(href: string, available = definitions): AuthRoute.Route | undefined {
  const path = href.split(/[?#]/)[0]!
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return undefined
  const direct = available.find(
    (route) => normalizeRoutePath(route) === path && !normalizeRoutePath(route).includes('/$'),
  )
  if (direct) return direct
  const parts = path.split('/')
  if (parts.some((segment) => segment === '.' || segment === '..' || segment.startsWith('$')))
    return undefined
  const route = available.find((item) => {
    const normalized = normalizeRoutePath(item)
    if (!normalized.includes('/$')) return false
    const pattern = normalized.split('/')
    return (
      pattern.length === parts.length &&
      pattern.every((segment, i) =>
        segment.startsWith('$') ? Boolean(parts[i]) : segment === parts[i],
      )
    )
  })
  if (!route) return undefined
  for (const match of (route.meta.dynamicPath ?? '').matchAll(/:([A-Za-z_]\w*)\(([^/]*)\)/g)) {
    const index = normalizeRoutePath(route)
      .split('/')
      .indexOf('$' + match[1])
    try {
      if (
        index >= 0 &&
        !new RegExp('^(?:' + match[2] + ')$').test(decodeURIComponent(parts[index]!))
      )
        return undefined
    } catch {
      return undefined
    }
  }
  return { ...route, path }
}

/** Resolve a local group or named/path redirect without following an unregistered destination. */
export function resolveRouteTarget(route: AuthRoute.Route, allowed: readonly AuthRoute.Route[]) {
  const byName = new Map(allowed.map((item) => [item.name, item]))
  function walk(current: AuthRoute.Route, seen: Set<string>): AuthRoute.Route | undefined {
    if (seen.has(current.name)) return undefined
    const visited = new Set(seen).add(current.name)
    if (current.redirect) {
      const target = allowed.find(
        (item) => item.name === current.redirect || item.path === current.redirect,
      )
      return target ? walk(target, visited) : undefined
    }
    if (current.children?.length && current.component !== 'self') {
      for (const child of current.children) {
        if (child.meta.hide || child.meta.hideInMenu) continue
        const target = walk(byName.get(child.name) ?? child, visited)
        if (target && byName.has(target.name) && !target.path.includes('/$') && !target.meta.href)
          return target
      }
      return undefined
    }
    return byName.get(current.name)
  }
  return walk(route, new Set())
}

export function resolvePathParams(pattern: string, params: Record<string, string | number> = {}) {
  return pattern
    .split('/')
    .map((segment) => {
      if (!segment.startsWith('$')) return segment
      const key = segment.slice(1)
      const value = Object.hasOwn(params, key) ? params[key] : undefined
      if (value == null || value === '' || value === '.' || value === '..') {
        throw new Error('缺少或无效的路径参数 ' + key)
      }
      return encodeURIComponent(String(value))
    })
    .join('/')
}
