import {
  createRootRoute,
  createRoute,
  createRouter,
  createHashHistory,
  createMemoryHistory,
  redirect,
  useRouterState,
} from '@tanstack/react-router'
import { BasicLayout } from '@/layouts/basic-layout'
import { BlankLayout } from '@/layouts/blank-layout'
import {
  ForbiddenPage,
  NotFoundPage,
  ServiceErrorPage,
  ConstantPage,
} from '@/router/routes/builtin-views'
import { routeFor } from '@/layouts/route-meta'
import { registered, views } from '@/router/routes'
import { useRouteStore } from '@/store/modules/route'
import { requireAccess } from '@/router/guard/route'

function RootLayout() {
  const blank = useRouterState({
    select: (state) =>
      routeFor(state.location.pathname, registered)?.meta.singleLayout === 'blank' ||
      state.matches.some((match) => match.routeId === '/$'),
  })
  return blank ? <BlankLayout /> : <BasicLayout />
}

const rootRoute = createRootRoute({ component: RootLayout })

function routedView(name: string) {
  return function RoutedView() {
    const route = useRouteStore((s) => s.routes.find((item) => item.name === name))
    const View = views[name]
    return route && (!route.meta.keepAlive || route.meta.singleLayout === 'blank') && View ? (
      <View />
    ) : null
  }
}
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: ({ location }) => requireAccess('home', location.pathname + location.searchStr),
  component: routedView('home'),
})

const modules = registered
  .filter(
    (route) =>
      !['home', 'login', '403', '404', '500', 'constant-page', 'iframe-page'].includes(route.name),
  )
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
  beforeLoad: () => {
    throw redirect({ to: '/403', replace: true })
  },
})
const exceptions = [
  createRoute({ getParentRoute: () => rootRoute, path: '/403', component: ForbiddenPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/404', component: NotFoundPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/500', component: ServiceErrorPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/constant-page', component: ConstantPage }),
]
const iframeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/iframe-page/$url',
  beforeLoad: ({ location }) =>
    requireAccess('iframe-page', location.pathname + location.searchStr),
  component: routedView('iframe-page'),
})
const loginAlias = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: ({ search }) => {
    throw redirect({
      to: '/login/$module',
      params: { module: 'pwd-login' },
      search,
      replace: true,
    })
  },
})
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login/$module',
  beforeLoad: ({ location }) => requireAccess('login', location.pathname + location.searchStr),
  component: routedView('login'),
})
const fallback = createRoute({
  getParentRoute: () => rootRoute,
  path: '$',
  component: NotFoundPage,
})

const mode = import.meta.env.VITE_ROUTER_HISTORY_MODE
const history =
  mode === 'hash'
    ? createHashHistory()
    : mode === 'memory'
      ? createMemoryHistory({ initialEntries: ['/'] })
      : undefined
const routeTree = rootRoute.addChildren([
  indexRoute,
  homeAlias,
  loginAlias,
  loginRoute,
  iframeRoute,
  ...exceptions,
  ...modules,
  forbidden,
  fallback,
])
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
