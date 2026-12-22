import { createServer } from 'vite'
import { generateRouteTypes } from './route-types.mjs'

const server = await createServer({
  cacheDir: 'node_modules/.vite-route-types',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
try {
  await generateRouteTypes(server)
} finally {
  await server.close()
}
