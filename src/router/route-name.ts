import { allRoutes, normalizeRoutePath } from '@/layouts/route-meta'
import { builtinRoutes } from './routes/builtin'

export const routeName = <K extends RouterPage.RouteKey>(key: K): K => key

export function routePath<K extends RouterPage.RouteKey>(key: K): RouterPage.RoutePath<K>
export function routePath(key: RouterPage.RouteKey): string {
  if (key === 'root' || key === 'home') return '/'
  if (key === 'not-found') return '/$'
  if (key === 'login') return '/login/$module'
  const route = [...allRoutes, ...builtinRoutes].find((item) => item.name === key)
  if (!route) throw new Error('Unknown route: ' + key)
  return normalizeRoutePath(route)
}
