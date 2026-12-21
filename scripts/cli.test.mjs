import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  copyFileSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'soy-cli-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return cwd
}
function run(script, cwd, ...args) {
  return execFileSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', stdio: 'pipe' })
}
await test('分组参数路由会拒绝非法名称和二次覆盖', (t) => {
  const cwd = fixture(t)
  const cli = fileURLToPath(new URL('./sa.mjs', import.meta.url))
  const generate = (...args) => run(cli, cwd, 'gen-route', ...args)
  for (const dir of ['src/layouts', 'src/router/modules', 'src/router/routes'])
    mkdirSync(join(cwd, dir), { recursive: true })
  writeFileSync(join(cwd, 'src/layouts/route-meta.ts'), 'export const allRoutes = []')
  writeFileSync(
    join(cwd, 'src/router/routes/builtin.ts'),
    "export const builtinRoutes = [{name:'home',path:'/home'}]",
  )
  const name = '_admin_reports_detail'
  const meta = join(cwd, 'src/router/modules/' + name + '.ts')
  const page = join(cwd, 'src/features/_admin/reports/detail/page.tsx')
  const args = [name, '--param', 'id']
  assert.throws(() => generate('../invalid'))
  assert.throws(() => generate('reports', '--param', '../id'))
  assert.throws(() => generate('home'))
  assert.ok(generate(...args, '--dry-run').includes('/reports/detail/$id'))
  assert.equal(existsSync(page), false)
  generate(...args)
  assert.ok(readFileSync(meta, 'utf8').includes('/reports/detail/$id'))
  writeFileSync(page, 'custom')
  assert.throws(() => generate(...args))
  assert.equal(readFileSync(page, 'utf8'), 'custom')
})

await test('清理前校验全部目标，保留锁文件和其他目录', (t) => {
  const cwd = fixture(t)
  const script = join(cwd, 'scripts/cleanup.mjs')
  mkdirSync(join(cwd, 'scripts'))
  copyFileSync(new URL('./cleanup.mjs', import.meta.url), script)
  for (const dir of ['dist', 'coverage', 'src']) mkdirSync(join(cwd, dir))
  writeFileSync(join(cwd, 'pnpm-lock.yaml'), 'fixture')
  run(script, cwd, '--dry-run')
  assert.throws(() => run(script, cwd, '-c', 'dist,../src'))
  assert.equal(existsSync(join(cwd, 'dist')), true)
  run(script, cwd, '--cleanupDir', 'dist,coverage')
  assert.equal(existsSync(join(cwd, 'dist')), false)
  assert.equal(existsSync(join(cwd, 'coverage')), false)
  assert.equal(existsSync(join(cwd, 'src')), true)
  assert.equal(readFileSync(join(cwd, 'pnpm-lock.yaml'), 'utf8'), 'fixture')
})
