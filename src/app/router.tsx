import { Link, Outlet, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: () => (
    <main className="p-6">
      <h1>Page not found</h1>
      <Link to="/">Return home</Link>
    </main>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Quiteer React Template</h1>
      <p>Engineering foundation ready.</p>
    </main>
  ),
})

export const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]) })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
