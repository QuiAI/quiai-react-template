import { allRoutes, normalizeRoutePath } from '@/layouts/route-meta'
import { builtinRoutes } from './routes/builtin'

export const routeName = <K extends RouterPage.RouteKey>(key: K): K => key

export function routePath<K extends RouterPage.RouteKey>(key: K): RouterPage.RoutePath<K> {
  if (key === 'root' || key === 'home') return '/' as RouterPage.RoutePath<K>
  if (key === 'not-found') return '/$' as RouterPage.RoutePath<K>
  if (key === 'login') return '/login/$module' as RouterPage.RoutePath<K>
  const route = [...allRoutes, ...builtinRoutes].find((item) => item.name === key)
  if (!route) throw new Error('Unknown route: ' + key)
  return normalizeRoutePath(route) as RouterPage.RoutePath<K>
}
