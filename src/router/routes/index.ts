import HomePage from '@/features/home/page'
import LoginPage from '@/features/login/page'
import { lazy, type FunctionComponent } from 'react'
import { allRoutes, isExternalHref, normalizeRoutePath } from '@/layouts/route-meta'
import { builtinRoutes } from './builtin'
import {
  ConstantPage,
  ForbiddenPage,
  IframePage,
  NotFoundPage,
  ServiceErrorPage,
} from './builtin-views'

// 服务端只能选择这里登记的页面。服务端字符串不能作为模块路径执行。
export const views: Record<string, FunctionComponent<{ fullPath?: string }>> = {
  home: HomePage,
  login: LoginPage,
  '403': ForbiddenPage,
  '404': NotFoundPage,
  '500': ServiceErrorPage,
  'constant-page': ConstantPage,
  'iframe-page': IframePage,
}
const pages = import.meta.glob<{ default: FunctionComponent<{ fullPath?: string }> }>([
  '/src/features/**/page.tsx',
  '!/src/features/home/page.tsx',
  '!/src/features/login/page.tsx',
])
for (const [path, load] of Object.entries(pages)) {
  const name = path.slice('/src/features/'.length, -'/page.tsx'.length).replaceAll('/', '_')
  if (!Object.hasOwn(views, name)) views[name] = lazy(load)
}
export const registered = [
  ...allRoutes,
  ...builtinRoutes
    .filter((route) => !allRoutes.some((r) => r.name === route.name))
    .map((route) => {
      if (route.name === 'login') return { ...route, path: '/login/$module' }
      if (route.name === 'iframe-page') return { ...route, path: '/iframe-page/$url' }
      return route
    }),
]
  .filter(
    (route) =>
      Object.hasOwn(views, route.name) ||
      route.children?.length ||
      route.redirect ||
      isExternalHref(route.meta.href),
  )
  .map((route) => ({ ...route, path: normalizeRoutePath(route) }))
export const HOME =
  registered.find(
    (route) => route.name === import.meta.env.VITE_ROUTE_HOME && !route.path.includes('/$'),
  )?.path ?? '/'
