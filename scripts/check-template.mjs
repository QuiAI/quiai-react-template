import { createServer } from 'vite'

// localForage detects the browser storage driver when its module loads.
function memoryStorage() {
  const items = new Map()
  return {
    get length() {
      return items.size
    },
    key(index) {
      return [...items.keys()][index] ?? null
    },
    getItem(key) {
      return items.get(String(key)) ?? null
    },
    setItem(key, value) {
      items.set(String(key), String(value))
    },
    removeItem(key) {
      items.delete(String(key))
    },
    clear() {
      items.clear()
    },
  }
}
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: memoryStorage() })

// 按照模板自身的别名、环境变量和模块导入规则运行，不占用开发端口。
const server = await createServer({
  cacheDir: 'node_modules/.vite-template-check',
  mode: 'test',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
try {
  await server.ssrLoadModule('/scripts/template.test.ts')
  await server.ssrLoadModule('/scripts/soybean.test.ts')
  await server.ssrLoadModule('/scripts/utils.test.ts')
  await server.ssrLoadModule('/scripts/storage.test.ts')
  await server.ssrLoadModule('/scripts/request.test.ts')
  await server.ssrLoadModule('/scripts/color.test.ts')
  await server.ssrLoadModule('/scripts/thin.test.ts')
} finally {
  await server.close()
}
