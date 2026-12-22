import { existsSync } from 'node:fs'
import { mkdir, writeFile, unlink } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { createServer } from 'vite'
import { writeRouteTypes } from './route-types.mjs'

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { 'dry-run': { type: 'boolean' }, param: { type: 'string', short: 'p' } },
})
let [name] = positionals
let param = values.param
if (!name && process.stdin.isTTY) {
  const cli = createInterface({ input: process.stdin, output: process.stdout })
  try {
    name = (await cli.question('路由名（例如 reports_detail） ')).trim()
    if (param === undefined)
      param = (await cli.question('路径参数名（例如 id，留空跳过） ')).trim() || undefined
  } finally {
    cli.close()
  }
}
if (positionals.length > 1 || !name || !/^_?[a-z][a-z0-9-]*(?:_[a-z][a-z0-9-]*)*$/.test(name)) {
  throw new Error('用法 pnpm gen-route reports_detail [--param id] [--dry-run]，层级用下划线分隔')
}
if (
  param !== undefined &&
  (!/^[A-Za-z_]\w*$/.test(param) || Object.hasOwn(Object.prototype, param) || param === 'prototype')
) {
  throw new Error('参数名应为有效标识符')
}
const shape = (pattern) => pattern.replace(/\/[$:][^/]+/g, '/:')
const parts = name.split('_')
const group = name.startsWith('_')
if (group && parts.length < 3) throw new Error('分组路由需包含页面名，例如 _admin_reports')
const folders = group ? ['_' + parts[1], ...parts.slice(2)] : parts
const path = '/' + (group ? parts.slice(2) : parts).join('/') + (param ? '/$' + param : '')
const modulePath = resolve('src/router/modules', name + '.ts')
const pagePath = resolve('src/features', ...folders, 'page.tsx')
const server = await createServer({
  cacheDir: 'node_modules/.vite-route-generator',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
let routeDefinitions
let builtinDefinitions
try {
  const { allRoutes } = await server.ssrLoadModule('/src/layouts/route-meta.ts')
  const { builtinRoutes } = await server.ssrLoadModule('/src/router/routes/builtin.ts')
  routeDefinitions = allRoutes
  builtinDefinitions = builtinRoutes
  if (
    [...allRoutes, ...builtinRoutes].some(
      (route) => route.name === name || shape(route.path) === shape(path),
    ) ||
    path === '/forbidden' ||
    path === '/' ||
    existsSync(modulePath) ||
    existsSync(pagePath)
  )
    throw new Error('路由或文件已存在，已停止生成')
} finally {
  await server.close()
}

console.log(path, modulePath, pagePath)
if (!values['dry-run']) {
  const meta = {
    title: name,
    requiresAuth: true,
    ...(param && { hideInMenu: true, multiTab: true }),
  }
  const config = { name, path, component: 'self', meta }
  await mkdir(dirname(pagePath), { recursive: true })
  await writeFile(pagePath, 'export default function Page() {\n  return null\n}\n', { flag: 'wx' })
  try {
    await writeFile(
      modulePath,
      'const route: AuthRoute.Route = ' +
        JSON.stringify(config, null, 2) +
        '\n\nexport default route\n',
      { flag: 'wx' },
    )
  } catch (error) {
    await unlink(pagePath)
    throw error
  }
  await writeRouteTypes([...routeDefinitions, config], builtinDefinitions)
}
