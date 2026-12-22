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
const names = getConstantRouteNames(routes)
assert.equal(new Set(names).size, allRoutes.length)
assert.equal(new Set(allRoutes.map((r) => r.path)).size, allRoutes.length)
const home = routeFor('/')
assert.ok(home)
const section: AuthRoute.Route = {
  name: 'section',
  path: '/section',
  meta: { title: '栏目', order: 1 },
}
assert.deepEqual(sortRoutes([section, home]), [home, section])
assert.ok(registered.some((item) => item.path === HOME))
assert.ok(registered.every((item) => !item.meta.href))
assert.deepEqual(useTabOverrides.getState(), {})
updateTab('/reports', { label: '报表' })
updateTab('/reports', { fixedIndex: 2 })
assert.deepEqual(useTabOverrides.getState()['/reports'], { label: '报表', fixedIndex: 2 })
useTabOverrides.setState({}, true)
// 使用独立数据验证多层导航，不依赖实际项目菜单。
const detail: AuthRoute.Route = {
  name: 'detail',
  path: '/detail',
  meta: { title: '详情', multiTab: true },
}
const menus = transformAuthRouteToMenu([
  { ...section, children: [{ ...home, children: [detail] }] },
])
const trail = ['section', 'home', 'detail']
assert.deepEqual(
  getBreadcrumbByRouteKey('detail', menus, '/').map((m) => m.key),
  trail,
)
assert.deepEqual(getActiveKeyPathsOfMenus('detail', menus), ['detail', 'home', 'section'])
assert.equal(getActiveKeyPathsOfMenus('unknown', menus).length, 0)
const homeMenu = transformAuthRouteToMenu([home])
assert.equal(translateMenuLabel(homeMenu, 'zh-CN')[0]?.label, '首页')
assert.equal(translateMenuLabel(homeMenu, 'en-US')[0]?.label, 'Home')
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
assert.equal(
  createServiceConfig({ ...env, VITE_OTHER_SERVICE_BASE_URL: "{ files: 'https://example.test', }" })
    .other[0]?.key,
  'files',
)
assert.deepEqual(getServiceBaseURL(env, true), {
  baseURL: '/proxy-default',
  otherBaseURL: { files: '/proxy-files' },
})
assert.equal(getServiceBaseURL(env, false).baseURL, env.VITE_SERVICE_BASE_URL)
assert.equal(getServiceBaseURL({ ...env, VITE_API_BASE: '/sdk' }, true).baseURL, '/sdk')
assert.throws(() => createServiceConfig({ VITE_OTHER_SERVICE_BASE_URL: '[]' }))

console.log('模板检查通过', allRoutes.length, '条路由配置，', registered.length, '个已挂载页面')
