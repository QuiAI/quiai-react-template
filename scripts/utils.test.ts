import { createThemeToken } from '@/store/modules/theme/shared'
import { themeVars } from '@/theme/vars'
import { themeSettings } from '@/theme/settings'
import { themeColors } from '@/layouts/preferences'
import assert from 'node:assert/strict'
import { Crypto, jsonClone, nanoid } from '@/utils'
import { resolvePathParams, routeFor } from '@/layouts/route-meta'
import { extractTabsByAllRoutes } from '@/store/modules/tab/shared'
import { resolveAccess } from '@/store/modules/route'

assert.match(nanoid(), /^[a-zA-Z0-9_-]{21}$/)
assert.equal(nanoid(8).length, 8)
assert.equal(new Set(Array.from({ length: 100 }, () => nanoid())).size, 100)
assert.throws(() => nanoid(-1), RangeError)
const payload = { message: '中英文测试 / example', nested: [{ id: 1, value: false }] }
const copy = jsonClone(payload)
copy.nested[0]!.id = 2
assert.equal(payload.nested[0]?.id, 1)
const box = new Crypto<typeof payload>(nanoid(40))
const cipher = await box.encrypt(payload)
assert.deepEqual(await box.decrypt(cipher), payload)
assert.equal(await box.decrypt('invalid'), null)
assert.equal(await new Crypto(nanoid(40)).decrypt(cipher), null)
const detail = {
  name: '_admin_reports_detail',
  path: '/reports/detail/$id',
  meta: { title: '详情', multiTab: true },
}
const demo = resolveAccess([detail], detail.name, [detail])
assert.equal(demo.routes[0]?.meta.hideInMenu, true)
assert.notEqual(demo.home, detail.path)
assert.equal(
  resolvePathParams(detail.path, { id: '中 文' }),
  '/reports/detail/%E4%B8%AD%20%E6%96%87',
)
assert.equal(resolvePathParams(detail.path, { id: 0 }), '/reports/detail/0')
assert.throws(() => resolvePathParams(detail.path))
assert.throws(() => resolvePathParams(detail.path, { id: '..' }))
const hrefs = ['/reports/detail/12?item=42', '/reports/detail/23']
for (const href of [
  '/reports/detail/',
  '//reports/detail/1',
  '/reports/detail/1/2',
  '/reports/detail/$id',
]) {
  assert.equal(routeFor(href, [detail]), undefined)
}
assert.deepEqual(
  extractTabsByAllRoutes([detail], hrefs, 'zh-CN').map((t) => t.id),
  hrefs,
)
console.log('参数路由、页签、工具函数和 Web Crypto 检查通过')

const { themeTokens, darkThemeTokens } = createThemeToken(themeColors(themeSettings))
assert.equal(themeTokens.colors.primary, '#646cff')
assert.equal(themeTokens.colors['primary-500'], themeTokens.colors.nprogress)
assert.equal(themeVars.colors['primary-950'], 'rgb(var(--primary-950-color))')
assert.equal(darkThemeTokens.colors.layout, themeSettings.tokens.dark.colors.layout)
assert.equal(darkThemeTokens.boxShadow.header, themeTokens.boxShadow.header)
