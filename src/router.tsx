import {
  createRootRoute,
  createRoute,
  createRouter,
  createHashHistory,
  createMemoryHistory,
  stripSearchParams,
  redirect,
} from '@tanstack/react-router'
import { z } from 'zod'
import { BasicLayout } from '@/layouts/basic-layout'
import { registered, views } from '@/router/routes'
import { useRouteStore } from '@/store/modules/route'
import { requireAccess } from '@/router/guard/route'

const rootRoute = createRootRoute({ component: BasicLayout })
const ordersSearchSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  status: z.enum(['all', 'pending', 'paid', 'cancelled']).default('all'),
})

function routedView(name: string) {
  return function RoutedView() {
    const route = useRouteStore((s) => s.routes.find((item) => item.name === name))
    const View = views[name]
    return route && !route.meta.keepAlive && View ? <View /> : null
  }
}
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: ordersSearchSchema,
  search: { middlewares: [stripSearchParams(ordersSearchSchema.parse({}))] },
  beforeLoad: ({ location }) => requireAccess('home', location.pathname + location.searchStr),
  component: routedView('home'),
})

const modules = registered
  .filter((route) => route.path !== '/')
  .map(({ name, path }) =>
    createRoute({
      getParentRoute: () => rootRoute,
      path,
      beforeLoad: ({ location }) => requireAccess(name, location.pathname + location.searchStr),
      component: routedView(name),
    }),
  )

const homeAlias = createRoute({
  getParentRoute: () => rootRoute,
  path: '/home',
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/', search, replace: true })
  },
})
const forbidden = createRoute({
  getParentRoute: () => rootRoute,
  path: '/forbidden',
  component: () => <p>无访问权限</p>,
})
const fallback = createRoute({
  getParentRoute: () => rootRoute,
  path: '$',
  beforeLoad: () => {
    throw redirect({ to: '/', replace: true })
  },
})

const mode = import.meta.env.VITE_ROUTER_HISTORY_MODE
const history =
  mode === 'hash'
    ? createHashHistory()
    : mode === 'memory'
      ? createMemoryHistory({ initialEntries: ['/'] })
      : undefined
const routeTree = rootRoute.addChildren([indexRoute, homeAlias, ...modules, forbidden, fallback])
export const router = createRouter({
  routeTree,
  history,
  basepath: mode === 'history' ? import.meta.env.BASE_URL : '/',
  defaultViewTransition: true,
})
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
