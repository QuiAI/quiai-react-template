export function writeRouteTypes(
  routes: readonly AuthRoute.Route[],
  builtin: readonly AuthRoute.Route[],
  root?: string,
): Promise<void>

export function generateRouteTypes(server: import('vite').ViteDevServer): Promise<void>
