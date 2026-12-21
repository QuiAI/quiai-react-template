import { routes } from '@/router/modules'
import { builtinRoutes } from '@/router/routes/builtin'

export function flatten(tree: AuthRoute.Route[]): AuthRoute.Route[] {
  return tree.flatMap((route) => (route.children ? [route, ...flatten(route.children)] : [route]))
}
export const allRoutes = flatten(routes)
const definitions = [...allRoutes, ...builtinRoutes]

// 路由表保存 TanStack 的 /$id，页签和回跳保存访问时的实际路径。
export function routeFor(href: string, available = definitions) {
  const path = href.split(/[?#]/)[0]!
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return
  const direct = available.find((route) => route.path === path && !route.path.includes('/$'))
  if (direct) return direct
  const parts = path.split('/')
  if (parts.some((segment) => segment === '.' || segment === '..' || segment.startsWith('$')))
    return
  const route = available.find((item) => {
    if (!item.path.includes('/$')) return false
    const pattern = item.path.split('/')
    return (
      pattern.length === parts.length &&
      pattern.every((segment, i) =>
        segment.startsWith('$') ? Boolean(parts[i]) : segment === parts[i],
      )
    )
  })
  return route && { ...route, path }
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
