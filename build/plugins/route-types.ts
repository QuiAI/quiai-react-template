import { relative } from 'node:path'
import type { Plugin } from 'vite'
import { generateRouteTypes } from '../../scripts/route-types.mjs'

export function routeTypesPlugin(): Plugin {
  return {
    name: 'quiai-route-types',
    apply: 'serve',
    configureServer(server) {
      if (server.config.server.watch === null || server.config.server.middlewareMode) return
      let timer: ReturnType<typeof setTimeout> | undefined
      let pending = Promise.resolve()
      function schedule() {
        clearTimeout(timer)
        timer = setTimeout(() => {
          pending = pending
            .then(async () => {
              await generateRouteTypes(server)
            })
            .catch((error: unknown) => {
              server.config.logger.error('Route type generation failed: ' + String(error))
            })
        }, 50)
      }
      function onFile(event: string, file: string) {
        if (!['add', 'change', 'unlink'].includes(event)) return
        const path = relative(server.config.root, file).replaceAll('\\', '/')
        if (
          path.startsWith('src/router/modules/') ||
          path === 'src/router/routes/builtin.ts' ||
          path === 'src/layouts/route-meta.ts' ||
          path === 'src/utils/router/module.ts'
        )
          schedule()
      }
      server.watcher.on('all', onFile)
      server.httpServer?.once('close', () => {
        clearTimeout(timer)
        server.watcher.off('all', onFile)
      })
      schedule()
    },
  }
}
