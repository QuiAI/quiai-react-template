import { lstat, realpath, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)))
const { values } = parseArgs({
  options: { cleanupDir: { type: 'string', short: 'c' }, 'dry-run': { type: 'boolean' } },
})
const targets = new Set(
  (values.cleanupDir ?? 'dist,node_modules/.vite').split(',').map((s) => s.trim()),
)
const directories = []
for (const name of targets) {
  if (!['dist', 'node_modules/.vite', 'node_modules', 'coverage'].includes(name)) {
    throw new Error('仅允许清理构建产物、覆盖率和依赖目录')
  }
  const dir = join(root, name)
  const stat = await lstat(dir).catch((error) => {
    if (error.code !== 'ENOENT') throw error
  })
  if (!stat) continue
  if (!stat.isDirectory() || stat.isSymbolicLink() || (await realpath(dir)) !== dir) {
    throw new Error('跳过链接或异常目录 ' + dir)
  }
  directories.push(dir)
}
for (const dir of directories) {
  console.log(dir)
  if (!values['dry-run']) await rm(dir, { recursive: true, force: true })
}
