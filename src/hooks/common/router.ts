import { useRouter } from '@tanstack/react-router'
import { sessionStg } from '@/utils/storage'
import { initRoutes } from '@/store/modules/route'
import { resolvePathParams, routeFor } from '@/layouts/route-meta'
import type { router as appRouter } from '@/router'

function isOptions(
  value: App.Global.RouterPushOptions | Record<string, unknown>,
): value is App.Global.RouterPushOptions {
  return ['query', 'params'].some(
    (key) => typeof (value as Record<string, unknown>)[key] === 'object',
  )
}

export function useRouterPush() {
  const router = useRouter()
  async function routerPushByKey(
    name: string,
    options?: App.Global.RouterPushOptions | Record<string, unknown>,
  ) {
    const route = (await initRoutes()).routes.find((item) => item.name === name)
    if (!route) return false
    // 同时兼容原模板第二参数直接传查询对象的调用。
    const { params, query } =
      options && isOptions(options) ? options : { query: options, params: undefined }
    const search =
      query ?? Object.fromEntries((route.meta.query ?? []).map(({ key, value }) => [key, value]))
    await router.navigate({ to: resolvePathParams(route.path, params), search })
    return true
  }
  async function toHome() {
    await router.navigate({ to: (await initRoutes()).home })
  }
  function toLogin(module: UnionKey.LoginModule = 'pwd-login', redirectUrl?: string) {
    const { pathname, searchStr } = router.state.location
    return routerPushByKey('login', {
      params: { module },
      query: { redirect: redirectUrl ?? pathname + searchStr },
    })
  }
  function toggleLoginModule(module: UnionKey.LoginModule) {
    return routerPushByKey('login', { params: { module }, query: router.state.location.search })
  }
  return {
    routerPush: router.navigate,
    routerBack: () => router.history.back(),
    routerPushByKey,
    routerPushByKeyWithMetaQuery: (name: string) => routerPushByKey(name),
    toHome,
    toLogin,
    toggleLoginModule,
    redirectFromLogin: (needRedirect = true) => redirectFromLogin(router, needRedirect),
  }
}

export async function redirectFromLogin(router: typeof appRouter, needRedirect = true) {
  const { search } = router.state.location
  const redirect = 'redirect' in search ? search.redirect : null
  const href = typeof redirect === 'string' ? redirect : sessionStg.get('redirect')
  sessionStg.remove('redirect')
  const access = await initRoutes()
  const match = needRedirect && href && routeFor(href, access.routes)
  if (match && match.name !== 'login' && href) {
    await router.navigate({
      to: match.path,
      search: router.options.parseSearch!(href.split('?')[1] ?? ''),
      replace: true,
    })
  } else await router.navigate({ to: access.home, replace: true })
}
