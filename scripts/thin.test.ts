import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { RouterContextProvider } from '@tanstack/react-router'
import { router } from '@/router'
import { Can, createApiClient, useAuthStore } from '@/sdk'
import { ActionGuard } from '@/components/action-guard'
import { useActionGuard } from '@/hooks/use-action-guard'
import { useLoadingEmpty } from '@/hooks/use-loading-empty'
import { useReload } from '@/hooks/use-reload'
import { createSharedContext } from '@/hooks/common/context'
import { useAppInfo, useDeviceInfo } from '@/composables/system'
import { useIconRender, registerRouteIcon } from '@/composables/icon'
import { Circle } from 'lucide-react'
import { appActions, useAppStore } from '@/store/modules/app'
import { useLayout } from '@/layouts/preferences'
import { resolveAccess } from '@/store/modules/route'
import { getActiveKeyPathsOfMenus, transformAuthRouteToMenu } from '@/utils/router/menu'
import {
  normalizeRoutePath,
  routeFor,
  resolveRouteTarget,
  transformRouteNameToRoutePath,
  transformRoutePathToRouteName,
} from '@/layouts/route-meta'
import { routeName, routePath } from '@/router/route-name'
import { splitHref } from '@/hooks/common/router'
import { getTabIdByRoute } from '@/store/modules/tab/shared'
import {
  createStorage,
  createEncryptedStorage,
  getHanByNumber,
  transformToTimeCountDown,
  getRandomInteger,
  exeStrategyActions,
  isNumber,
  isString,
  isBoolean,
  isNull,
  isUndefined,
  isArray,
  isFunction,
  isObject,
  isDate,
  isRegExp,
  isPromise,
  isSet,
  isMap,
  isFile,
} from '@/utils'
import { getLocalIconUrl } from '@/utils/icon'
import { EnumContentType } from '@/constants/service'
import { ServiceError, createErrorReporter, normalizeRequestError } from '@/service/request/errors'
import {
  adapter,
  normalizeBackendResult,
  requestWithConfig,
  type BackendResultConfig,
  type RequestResult,
} from '@/service/request/adapter'
import { transformRequestData, createBodySerializer } from '@/service/request/transform'
import { createFormRules } from '@/hooks/common/form'

const home: AuthRoute.Route = { name: 'home', path: '/', meta: { title: '首页' } }
const leaf: AuthRoute.Route = {
  name: 'fixture_leaf',
  path: '/fixture/leaf',
  component: 'self',
  meta: { title: 'Leaf' },
}
const sub: AuthRoute.Route = {
  name: 'fixture_sub',
  path: '/fixture/sub',
  component: 'multi',
  meta: { title: 'Sub' },
  children: [leaf],
}
const group: AuthRoute.Route = {
  name: 'fixture',
  path: '/fixture',
  component: 'basic',
  meta: { title: 'Group' },
  children: [sub],
}
const hidden = { name: 'unauthorized', path: '/secret', meta: { title: 'Secret' } }
const access = resolveAccess(
  [home, { ...group, children: [{ ...sub, children: [leaf, hidden] }] }],
  'home',
  [home, group, sub, leaf],
)
assert.deepEqual(getActiveKeyPathsOfMenus(leaf.name, transformAuthRouteToMenu(access.tree)), [
  leaf.name,
  sub.name,
  group.name,
])
assert.equal(
  access.routes.some((route) => route.name === hidden.name),
  false,
)
assert.equal(
  resolveRouteTarget(
    access.routes.find((item) => item.name === group.name),
    access.routes,
  )?.name,
  leaf.name,
)
const onlyLeaf = resolveAccess([home, group], 'home', [home, leaf])
assert.equal(onlyLeaf.tree[1]?.children?.[0]?.children?.[0]?.name, leaf.name)
const dynamicRoute: AuthRoute.Route = {
  name: 'detail',
  path: '/detail',
  meta: { title: 'Detail', dynamicPath: '/detail/:id(\\d+)' },
}
assert.equal(normalizeRoutePath(dynamicRoute), '/detail/$id')
assert.equal(routeFor('/detail/12', [dynamicRoute])?.name, 'detail')
assert.equal(routeFor('/detail/nope', [dynamicRoute]), undefined)
assert.equal(routeName('home'), 'home')
assert.equal(routePath('login'), '/login/$module')
assert.equal(transformRouteNameToRoutePath('foo_bar'), '/foo/bar')
assert.equal(transformRoutePathToRouteName('/foo/bar'), 'foo_bar')
assert.deepEqual(splitHref('/detail?a=1?b=2#anchor'), {
  path: '/detail',
  search: 'a=1?b=2',
  hash: 'anchor',
})
assert.equal(
  getTabIdByRoute({
    ...leaf,
    meta: { ...leaf.meta, multiTab: true },
    fullPath: '/fixture/leaf?b=2&a=1#anchor',
  }),
  '/fixture/leaf?a=1&b=2#anchor',
)
const external: AuthRoute.Route = {
  name: 'link',
  path: '/link',
  meta: { title: 'Link', href: 'https://example.com/' },
}
assert.equal(
  resolveAccess(
    [home, { ...external, meta: { ...external.meta, href: 'javascript:alert(1)' } }],
    'home',
    [home, external],
  ).routes[1]?.meta.href,
  external.meta.href,
)
assert.equal(getHanByNumber(10), '十')
assert.equal(transformToTimeCountDown(65), '01: 05')
for (let i = 0; i < 20; i++) assert.ok([2, 3, 4].includes(getRandomInteger(5, 2)))
let acted = 0
exeStrategyActions([
  [
    false,
    () => {
      acted = 1
    },
  ],
  [
    true,
    () => {
      acted = 2
    },
  ],
  [
    true,
    () => {
      acted = 3
    },
  ],
])
assert.equal(acted, 2)
assert.ok(
  isNumber(1) &&
    isString('') &&
    isBoolean(false) &&
    isNull(null) &&
    isUndefined(undefined) &&
    isArray([]) &&
    isFunction(() => {}) &&
    isObject({}) &&
    isDate(new Date()) &&
    isRegExp(/a/) &&
    isPromise(Promise.resolve()) &&
    isSet(new Set()) &&
    isMap(new Map()) &&
    isFile(new File(['x'], 'x.txt')),
)
assert.ok(!isObject([]) && !isNumber('1'))
const cache = createStorage<{ value: string }>('local', 'thin-fixture-')
cache.set('value', 'soon', 0)
assert.equal(cache.get('value'), null)
cache.set('value', 'persist', null)
assert.equal(cache.get('value'), 'persist')
cache.clear()
const encrypted = createEncryptedStorage<{ value: string }>(
  'session',
  'thin-fixture-',
  'fixture secret',
)
await encrypted.set('value', 'example', null)
assert.equal(await encrypted.get('value'), 'example')
encrypted.clear()
assert.equal(await encrypted.get('value'), null)
assert.equal(createFormRules().createImgCodeRule('ABCD').safeParse('ABCD').success, true)
assert.equal(createFormRules().createImgCodeRule('ABCD').safeParse('ABCE').success, false)
const params = transformRequestData(
  { search: 'a b', filters: { status: 1 }, tags: ['x', 'y'] },
  EnumContentType.formUrlencoded,
)
assert.equal(params, 'search=a%20b&filters%5Bstatus%5D=1&tags%5B0%5D=x&tags%5B1%5D=y')
const multipart = createBodySerializer(EnumContentType.formData)({
  files: [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')],
  data: { name: 'x' },
})
assert.ok(multipart instanceof FormData)
assert.equal(multipart.getAll('files').length, 2)
assert.equal(multipart.get('data[name]'), 'x')
const result: RequestResult<string> = adapter(
  (a: number, b: string) => a + b,
  { error: null, data: 1 },
  { error: null, data: '2' },
)
assert.deepEqual(result, { error: null, data: '12' })
const error = new ServiceError('denied', 'Denied')
assert.equal(
  adapter((a: number, b: string) => a + b, { data: null, error }, { data: '2', error: null }).error,
  error,
)
const config: BackendResultConfig = {
  codeKey: 'status',
  dataKey: 'payload',
  msgKey: 'message',
  successCode: 200,
}
assert.equal(
  normalizeBackendResult<number>({ status: 200, payload: 12, message: 'ok' }, config).data,
  12,
)
assert.equal(
  await requestWithConfig<number>(
    async () => ({ response: new Response(), data: { status: 200, payload: 12, message: 'ok' } }),
    config,
    false,
  ),
  12,
)
const notices: string[] = []
const report = createErrorReporter((message) => notices.push(message), ['quiet'], 1000)
assert.equal(report(error, 100), true)
assert.equal(report(error, 200), false)
assert.equal(report(error, 1200), true)
assert.equal(report(new ServiceError('quiet', 'quiet'), 1200), false)
assert.deepEqual(notices, ['Denied', 'Denied'])
assert.equal(normalizeRequestError(new TypeError('Failed to fetch'), false).type, 'network')
assert.equal(normalizeRequestError(new DOMException('timed out', 'TimeoutError')).type, 'timeout')
assert.equal(normalizeRequestError(new DOMException('aborted', 'AbortError')).silent, true)
type FixtureService = {
  '/send': {
    post: {
      requestBody: { content: { 'multipart/form-data': { files: File[] } } }
      responses: { 200: { content: { 'application/json': { ok: boolean } } } }
    }
  }
}
const client = createApiClient<FixtureService>('https://example.test', {
  authenticated: false,
  timeoutMs: 100,
})
await client.POST('/send', {
  body: { files: [new File(['a'], 'a.txt')] },
  headers: { 'Content-Type': 'multipart/form-data' },
  fetch: async (req) => {
    assert.match(req.headers.get('content-type') ?? '', /boundary=/)
    assert.equal((await req.formData()).getAll('files').length, 1)
    assert.equal(req.headers.has('authorization'), false)
    return Response.json({ ok: true })
  },
})
const savedFetch = globalThis.fetch
try {
  globalThis.fetch = (input) =>
    new Promise((_, reject) => {
      if (!(input instanceof Request)) {
        reject(new Error('Expected Request'))
        return
      }
      const signal = input.signal
      signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    })
  const timeoutClient = createApiClient<FixtureService>('https://example.test', {
    timeoutMs: 10,
    authenticated: false,
  })
  await assert.rejects(timeoutClient.POST('/send', { body: { files: [] } }), { code: 'TIMEOUT' })
} finally {
  globalThis.fetch = savedFetch
}
const state = useAuthStore.getState()
state.clearSession()
assert.equal(useAuthStore.getState().hasPermission('reports:edit'), false)
state.setSession('fixture', ['reports:edit', 'reports:view'], ['R_EDITOR'])
assert.equal(useAuthStore.getState().hasPermission(['reports:view', 'reports:edit'], 'all'), true)
assert.equal(
  useAuthStore.getState().hasPermission(['reports:delete', 'reports:edit'], 'all'),
  false,
)
assert.equal(useAuthStore.getState().hasRole('R_EDITOR'), true)
// SSR deliberately renders the initial unauthenticated snapshot; the browser uses the current session.
assert.equal(renderToStaticMarkup(createElement(Can, { code: 'reports:edit' }, 'allowed')), '')
assert.equal(renderToStaticMarkup(createElement(Can, { role: 'R_OTHER' }, 'hidden')), '')
state.clearSession()
assert.equal(useAuthStore.getState().preview, false)
assert.ok(getLocalIconUrl('avatar'))
registerRouteIcon('fixture-icon', Circle)
const Context = createSharedContext<string>('Fixture')
function Probe() {
  const { loading, empty, network } = useLoadingEmpty(false, true)
  const { reloadFlag, handleReload } = useReload()
  const { canRun, allowed } = useActionGuard()
  const { settingDrawerVisible, reloadPage } = useAppStore()
  const { iconRender } = useIconRender()
  assert.equal(typeof handleReload, 'function')
  assert.equal(typeof reloadPage, 'function')
  assert.equal(typeof canRun, 'function')
  assert.equal(allowed, true)
  const icon = iconRender({ icon: 'fixture-icon' })()
  return createElement(
    'div',
    null,
    Context.useContext(),
    useAppInfo().name,
    [loading, empty, network, reloadFlag, settingDrawerVisible].join('/'),
    icon,
    createElement(ActionGuard, { permission: 'private' }, 'secret'),
  )
}
appActions.openSettingDrawer()
assert.equal(useLayout.getState().drawerOpen, true)
appActions.closeSettingDrawer()
const revision = useLayout.getState().refreshRequest
appActions.reloadPage()
assert.equal(useLayout.getState().refreshRequest, revision + 1)
assert.equal(useLayout.getState().refreshDuration, 300)
appActions.reloadPage(500)
assert.equal(useLayout.getState().refreshRequest, revision + 2)
assert.equal(useLayout.getState().refreshDuration, 500)
const rendered = renderToStaticMarkup(
  createElement(
    RouterContextProvider,
    { router },
    createElement(Context.Provider, { value: 'shared' }, createElement(Probe)),
  ),
)
assert.ok(rendered.includes('sharedquiai-react-templatefalse/true/true/true/false'))
assert.ok(!rendered.includes('secret'))
assert.equal(
  useDeviceInfo(
    'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  ).device.type,
  'tablet',
)
console.log(
  'thin: hierarchy, authorization, storage, service adapters, device/hooks and router contract passed',
)
