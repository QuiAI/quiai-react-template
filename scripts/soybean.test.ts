import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as constants from '@/constants/app'
import { yesOrNoRecord, yesOrNoOptions } from '@/constants/common'
import { translateOptions, toggleHtmlClass } from '@/utils/common'
import { isPC } from '@/utils/agent'
import { getLocalIcons } from '@/utils/icon'
import { createStorage, localforage } from '@/utils/storage'
import { getHtmlBuildTime } from '@/plugins/app'
import { createResponsePolicy, createRequest, ServiceError } from '@/service/request/shared'
import { fetchRefreshToken, fetchCustomBackendError, fetchIsRouteExist } from '@/service/api'
import {
  getAllTabs,
  getTabByRoute,
  getTabIdByRoute,
  extractTabsByAllRoutes,
} from '@/store/modules/tab/shared'
import { useTabActions } from '@/store/modules/tab/actions'
import { resolveAccess } from '@/store/modules/route'
import {
  filterAuthRoutesByRoles,
  filterRoutesByDev,
  transformMenuToSearchMenus,
  getSelectedMenuKeyPathByKey,
} from '@/store/modules/route/shared'
import { routes } from '@/router/modules'
import { transformAuthRouteToMenu } from '@/utils/router/menu'
import { createFormRules } from '@/hooks/common/form'
import { useAuth } from '@/hooks/business/auth'
import { useCaptcha } from '@/hooks/business/captcha'
import { useRouterPush } from '@/hooks/common/router'
import {
  defaultTransform,
  pageAfterDelete,
  usePaginatedTable,
  useTableOperate,
} from '@/hooks/common/table'
import { getColorPalette } from '@/components/theme-config/settings/recommend'
import { $t } from '@/locales'

const policy = createResponsePolicy({
  VITE_SERVICE_SUCCESS_CODE: '0000',
  VITE_SERVICE_LOGOUT_CODES: '8888,8889',
  VITE_SERVICE_MODAL_LOGOUT_CODES: '7777,7778',
  VITE_SERVICE_EXPIRED_TOKEN_CODES: '9999,9998,3333',
})
assert.equal(policy('0000'), 'success')
assert.equal(policy('7777'), 'modalLogout')
assert.equal(policy('8888'), 'logout')
assert.equal(policy('9999'), 'expired')
assert.equal(policy('unknown'), 'error')
let user = 1
let renewals = 0
let token = 'before'
let logouts = 0
function reply(code: string) {
  return { response: new Response(), data: { code, data: 'done', msg: 'fixture' } }
}
const request = createRequest(
  {
    generation: () => user,
    token: () => token,
    refresh: async () => {
      renewals++
      await Promise.resolve()
      token = 'after'
    },
    logout: () => {
      logouts++
      user++
    },
  },
  policy,
)
const send = async () => reply(token === 'after' ? '0000' : '9999')
assert.deepEqual(
  await Promise.all(Array.from({ length: 8 }, () => request(send))),
  Array(8).fill('done'),
)
assert.equal(renewals, 1)
await assert.rejects(
  request(async () => reply('9999'), false),
  ServiceError,
)
assert.equal(renewals, 1)
const late = request(async () => reply('8888'))
user++
await assert.rejects(late, { code: 'SESSION_CHANGED' })
assert.equal(logouts, 0)
await assert.rejects(
  request(async () => reply('7777')),
  { code: '7777' },
)
assert.equal(logouts, 1)
await assert.rejects(
  request(async () => reply('9999')),
  { code: '9999' },
)
assert.equal(renewals, 2)
assert.equal(logouts, 2)
for (const fn of [
  fetchRefreshToken,
  fetchCustomBackendError,
  fetchIsRouteExist,
  useRouterPush,
  useTabActions,
])
  assert.equal(typeof fn, 'function')

const admin = { name: 'reports', path: '/reports', meta: { title: '报表', roles: ['R_ADMIN'] } }
const dev = { name: 'debug', path: '/debug', meta: { title: '调试', isDev: true } }
const root = { name: 'home', path: '/', meta: { title: '首页' } }
const tree = [{ ...root, children: [admin, dev] }]
assert.deepEqual(filterAuthRoutesByRoles(filterRoutesByDev(tree, false), ['R_USER']), [])
assert.deepEqual(
  filterAuthRoutesByRoles(filterRoutesByDev(tree, false), ['R_ADMIN'])[0]?.children,
  [admin],
)
assert.equal(tree[0]?.children.length, 2)
assert.deepEqual(resolveAccess([{ ...root, path: '/home' }, dev], 'home', [root]).routes, [root])
assert.deepEqual(resolveAccess([dev], 'debug', [dev], false).routes, [])
assert.deepEqual(
  resolveAccess([dev], 'debug', [{ ...dev, meta: { title: '调试' } }], false).routes,
  [],
)
const menus = transformAuthRouteToMenu(routes)
assert.deepEqual(getSelectedMenuKeyPathByKey('plugin_charts_antv', menus), [
  'plugin',
  'plugin_charts',
  'plugin_charts_antv',
])
assert.ok(
  !transformMenuToSearchMenus(menus).some(
    (item) => item.children || item.key === 'function_tab-detail',
  ),
)

const tabRoute = { ...admin, meta: { ...admin.meta, multiTab: true } }
const a = getTabIdByRoute({ ...tabRoute, fullPath: '/reports?b=2&a=1' })
assert.equal(a, getTabIdByRoute({ ...tabRoute, query: { a: 1, b: 2 } }))
assert.equal(getTabIdByRoute({ ...admin, query: { id: 1 } }), '/reports')
const opened = extractTabsByAllRoutes(
  [tabRoute],
  ['/reports?b=2&a=1', '/reports?a=1&b=2', '/missing'],
  'en',
)
const pinned = getTabByRoute({ ...dev, meta: { ...dev.meta, fixedIndexInTab: 1 } })
assert.deepEqual(
  getAllTabs([...opened, pinned], getTabByRoute(root)).map((t) => t.id),
  ['/', '/debug', a],
)
assert.equal(
  getHtmlBuildTime('<meta name="buildTime" content="2026-12-21 12:00:00">'),
  '2026-12-21 12:00:00',
)
assert.equal(getHtmlBuildTime('<html></html>'), null)
assert.equal(createStorage<{ missing: boolean }>('session', 'test_').get('missing'), null)
assert.equal(await localforage.getItem('darkMode'), null)
assert.deepEqual(await localforage.keys(), [])
assert.equal(isPC('Android'), false)
assert.ok(getLocalIcons().includes('logo'))
assert.equal(typeof toggleHtmlClass(constants.DARK_CLASS).remove, 'function')
assert.notEqual(constants.GLOBAL_HEADER_MENU_ID, constants.GLOBAL_SIDER_MENU_ID)
assert.ok(constants.GLOBAL_TAB_WHEEL_SPEED_RATIO > 0)
assert.equal(translateOptions(yesOrNoOptions, 'en')[0]?.label, $t(yesOrNoRecord.Y, 'en'))
assert.equal(Object.keys(constants.loginModuleRecord).length, 5)
for (const [options, record] of [
  [constants.themeSchemaOptions, constants.themeSchemaRecord],
  [constants.themeLayoutModeOptions, constants.themeLayoutModeRecord],
  [constants.themeTabModeOptions, constants.themeTabModeRecord],
  [constants.themeScrollModeOptions, constants.themeScrollModeRecord],
  [constants.themePageAnimationModeOptions, constants.themePageAnimationModeRecord],
] as const) {
  assert.equal(options.length, Object.keys(record).length)
  assert.ok(translateOptions(options, 'en').every((item) => !item.label.startsWith('theme.')))
}
assert.ok(constants.watermarkTimeFormatOptions.some((option) => option.value === 'HH:mm:ss'))
for (const recommended of [false, true]) {
  const palette = getColorPalette('#646cff', recommended)
  assert.equal(palette.size, 11)
  for (const value of palette.values()) assert.match(value, /^#[0-9a-f]{6}$/i)
}
assert.equal(getColorPalette('#646cff').get(500), '#646cff')
assert.equal($t('page.login.codeLogin.reGetCode', 'zh-CN', { time: 8 }), '8秒后重新获取')
const { formRules, createConfirmPwdRule } = createFormRules()
assert.ok(formRules.code.safeParse('123456').success)
assert.ok(!formRules.code.safeParse('1234').success)
assert.ok(!createConfirmPwdRule('test').safeParse('abc').success)
assert.ok(!formRules.phone.safeParse('abc').success)
assert.equal(pageAfterDelete(3, 10, 21, 1), 2)
assert.equal(pageAfterDelete(1, 10, 1, 1), 1)
assert.deepEqual(defaultTransform({ records: [1], current: 1, total: 1, size: 10 }), {
  data: [1],
  pageNum: 1,
  total: 1,
  pageSize: 10,
})
function HooksProbe() {
  const auth = useAuth()
  const captcha = useCaptcha(async () => {})
  const table = usePaginatedTable({}, async () => ({
    records: [{ id: 1 }],
    total: 1,
    size: 10,
    current: 1,
  }))
  const operation = useTableOperate(table)
  return [auth.hasAuth('sample'), captcha.label, table.page, operation.operateType].join('/')
}
assert.equal(renderToStaticMarkup(createElement(HooksProbe)), 'false/获取验证码/1/add')
console.log('Soybean 2.3.1 业务码、续期、路由、页签、色阶、语言包及 Hooks 检查通过')
