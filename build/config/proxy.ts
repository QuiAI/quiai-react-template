import type { ProxyOptions } from 'vite'
import type { TemplateEnv } from '../../.env-config'
import { createServiceConfig } from '../../src/utils/service'

export function createViteProxy(env: TemplateEnv, enable: boolean) {
  if (!enable || env.VITE_HTTP_PROXY !== 'Y') return undefined
  const config = createServiceConfig(env)
  const proxy: Record<string, ProxyOptions> = {}
  for (const { baseURL, proxyPattern } of [config, ...config.other]) {
    if (!/^https?:\/\//i.test(baseURL)) continue
    const target = new URL(baseURL)
    // 只匹配完整前缀，避免 /proxy-demo 截获 /proxy-demo-v2。
    proxy['^' + proxyPattern + '(?:/|[?]|$)'] = {
      target: baseURL,
      changeOrigin: true,
      rewrite: (path) => path.slice(proxyPattern.length) || '/',
      configure(server) {
        if (env.VITE_PROXY_LOG !== 'Y') return
        server.on('proxyReq', (_, req) =>
          console.info('[proxy]', req.method, proxyPattern, target.origin),
        )
      },
    }
  }
  return proxy
}
