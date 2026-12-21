import assert from 'node:assert/strict'
import { routes } from '@/router/modules'
import { allRoutes, routeFor } from '@/layouts/route-meta'
import { HOME, registered } from '@/router/routes'
import { updateTab, useTabOverrides } from '@/store/modules/tab/overrides'
import { getConstantRouteNames } from '@/utils/router/helpers'
import { getBreadcrumbByRouteKey } from '@/utils/router/breadcrumb'
import {
  getActiveKeyPathsOfMenus,
  transformAuthRouteToMenu,
  translateMenuLabel,
} from '@/utils/router/menu'
import { sortRoutes } from '@/utils/router/module'
import * as tabs from '@/store/modules/tab/helpers'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useBasicLayout } from '@/composables/layout'
import { useApplyTheme, switchScheme } from '@/layouts/theme-transition'
import {
  useLayout,
  useDarkMode,
  useLabels,
  themeColors,
  type Preferences,
} from '@/layouts/preferences'
import { presetSettings } from '@/layouts/settings-data'
import { themeSettings } from '@/settings/theme'
import { isInTraditionColors, traditionColors } from '@/settings/color'
import { toHSV, hsv2rgb, toHexString } from '@/settings/color-space'
import { createServiceConfig, getServiceBaseURL } from '@/utils/service'
import { createDataSource, themeColors as componentColors } from '@/features/component/logic'
import * as management from '@/features/management/logic'
import { createUserList } from '@/features/management/user-mock'
import { shortcuts, technology, activity } from '@/features/dashboard/workbench-data'
import * as analysisIcons from '@/features/dashboard/analysis-icons'
import * as charts from '@/features/plugin/chart-options'
import { swiperExample } from '@/features/plugin/logic'
import { renderAntV } from '@/features/plugin/antv.js'
import { icons } from '@/features/plugin/icons'
import { loadLibrary } from '@/features/plugin/libraries'

const names = getConstantRouteNames(routes)
assert.equal(new Set(names).size, allRoutes.length)
assert.equal(new Set(allRoutes.map((r) => r.path)).size, allRoutes.length)
assert.equal(sortRoutes([routes[1]!, routes[0]!])[0]?.name, routes[0]?.name)
assert.ok(registered.some((item) => item.path === HOME))
assert.ok(registered.every((item) => !item.meta.href))
assert.deepEqual(useTabOverrides.getState(), {})
updateTab('/reports', { label: '报表' })
updateTab('/reports', { fixedIndex: 2 })
assert.deepEqual(useTabOverrides.getState()['/reports'], { label: '报表', fixedIndex: 2 })
useTabOverrides.setState({}, true)
const menus = transformAuthRouteToMenu(routes)
const trail = ['plugin', 'plugin_charts', 'plugin_charts_echarts']
assert.deepEqual(
  getBreadcrumbByRouteKey('plugin_charts_echarts', menus, '/').map((m) => m.key),
  trail,
)
assert.deepEqual(getActiveKeyPathsOfMenus('plugin_charts_echarts', menus), [
  'plugin_charts_echarts',
  'plugin_charts',
  'plugin',
])
assert.equal(getActiveKeyPathsOfMenus('function_tab-detail', menus).length, 0)
for (const lang of ['zh-CN', 'en', 'km-KH'] as const) {
  const translated = translateMenuLabel(menus, lang)
  assert.ok(translated.every((item) => item.label && !item.label.startsWith('routes.')))
}
const detail = routeFor('/function/tab-multi-detail?id=1')
assert.ok(detail)
const tab = tabs.getTabRoute(detail, detail.path + '?id=1')
assert.ok(tabs.isInTabRoutes([tab], detail.path + '?id=1'))
assert.equal(tabs.getIndexInTabRoutesByRouteName([tab], detail.name), 0)
assert.equal(tabs.getIndexInTabRoutes([tab], detail.path + '?id=2'), -1)
assert.equal(tabs.getTabRoutes(allRoutes).length, useLayout.getState().paths.length)
assert.equal(typeof tabs.clearTabRoutes, 'function')

// 使用原模板入口验证迁移后的主题 API 可以在预渲染阶段读取配置。
function LayoutProbe() {
  useApplyTheme()
  const layout = useBasicLayout()
  const labels = useLabels()
  return [layout.mode, useDarkMode() ? 'dark' : 'light', labels.themeDrawerTitle].join('/')
}
assert.equal(renderToStaticMarkup(createElement(LayoutProbe)), 'vertical/light/主题配置')
assert.equal(typeof switchScheme, 'function')

const settings: Preferences = presetSettings('default')
assert.equal(themeColors(settings).primary, settings.themeColor)
assert.equal(
  toHexString(hsv2rgb(...toHSV(themeSettings.themeColor))),
  themeSettings.themeColor.toUpperCase(),
)
assert.ok(
  traditionColors.some((group) => group.data.some((entry) => isInTraditionColors(entry.color))),
)
const env = {
  VITE_SERVICE_BASE_URL: 'https://example.com',
  VITE_OTHER_SERVICE_BASE_URL: '{"files":"https://files.example.com"}',
}
assert.equal(createServiceConfig(env).other[0]?.key, 'files')
assert.deepEqual(getServiceBaseURL(env, true), {
  baseURL: '/proxy-default',
  otherBaseURL: { files: '/proxy-files' },
})
assert.equal(getServiceBaseURL(env, false).baseURL, env.VITE_SERVICE_BASE_URL)
assert.equal(getServiceBaseURL({ ...env, VITE_API_BASE: '/sdk' }, true).baseURL, '/sdk')
assert.throws(() => createServiceConfig({ VITE_OTHER_SERVICE_BASE_URL: '[]' }))

assert.equal(createDataSource().length, 100)
assert.ok(componentColors('#646cff')['--demo-hover'].startsWith('#'))
const users = createUserList()
assert.equal(new Set(users.map((user) => user.id)).size, 1000)
const invalid: management.UserFields = { ...users[0]!, phone: 'invalid' }
assert.ok(management.validateUser(invalid).phone)
assert.equal(management.genderLabels['0'], '女')
assert.equal(management.statusLabels['1'], '启用')
const column: management.ColumnKey = 'email'
assert.equal(management.titles[column], '邮箱')
assert.equal(management.moveColumn(management.initialColumns, 'email', 0)[0], 'email')
assert.ok(management.pageItems(6, 20).some((item) => item === 'forward'))
assert.ok(shortcuts.every((entry) => routeFor(entry.path)))
assert.ok(activity.length && technology.length && Object.keys(analysisIcons).length === 4)
assert.equal(charts.pieOptions.series[0]?.type, 'pie')
for (const options of [
  charts.getPictorialBarOption(),
  charts.lineOptions,
  charts.barOptions,
  charts.scatterOptions,
  charts.radarOptions,
  charts.gaugeOptions,
]) {
  assert.ok(options.series.length)
}
assert.equal(typeof charts.startClock, 'function')
assert.ok(swiperExample.length && icons.length)
assert.equal(typeof loadLibrary, 'function')
const dispose = renderAntV({}, {}, {})
dispose()
console.log('模板检查通过', allRoutes.length, '条路由配置，', registered.length, '个已挂载页面')
