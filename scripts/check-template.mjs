import { createServer } from 'vite'

// 按照模板自身的别名、环境变量和模块导入规则运行，不占用开发端口。
const server = await createServer({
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
} finally {
  await server.close()
}
