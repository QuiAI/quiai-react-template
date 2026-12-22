import { useRouter } from '@tanstack/react-router'
import { sessionStg } from '@/utils/storage'
import { initRoutes, useRouteStore } from '@/store/modules/route'
import { isExternalHref, resolvePathParams, routeFor } from '@/layouts/route-meta'
import type { router as appRouter } from '@/router'

export function splitHref(href: string) {
  const hashStart = href.indexOf('#')
  const url = hashStart < 0 ? href : href.slice(0, hashStart)
  const searchStart = url.indexOf('?')
  return {
    path: searchStart < 0 ? url : url.slice(0, searchStart),
    search: searchStart < 0 ? '' : url.slice(searchStart + 1),
    hash: hashStart < 0 ? '' : href.slice(hashStart + 1),
  }
}

export async function navigateHref(
  router: typeof appRouter,
  href: string,
  newTab = false,
  replace = false,
) {
  const route = routeFor(href, useRouteStore.getState().routes)
  if (route?.meta.href && isExternalHref(route.meta.href)) {
    window.open(route.meta.href, '_blank', 'noopener,noreferrer')
    return
  }
  const { path, search, hash } = splitHref(href)
  if (!path.startsWith('/') || path.startsWith('//')) return
  const options = { to: path, search: router.options.parseSearch(search), hash, replace }
  if (newTab)
    window.open(
      router.history.createHref(router.buildLocation(options).publicHref),
      '_blank',
      'noopener,noreferrer',
    )
  else await router.navigate(options)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isOptions(
  value: App.Global.RouterPushOptions | Record<string, unknown>,
): value is App.Global.RouterPushOptions {
  return isRecord(value) && ['query', 'params'].some((key) => typeof value[key] === 'object')
}

export function useRouterPush() {
  const router = useRouter()
  async function routerPushByKey(
    name: string,
    options?: App.Global.RouterPushOptions | Record<string, unknown>,
    newTab = false,
  ) {
    const route = (await initRoutes()).routes.find((item) => item.name === name)
    if (!route) return false
    if (route.meta.href && isExternalHref(route.meta.href)) {
      window.open(route.meta.href, '_blank', 'noopener,noreferrer')
      return true
    }
    // 同时兼容原模板第二参数直接传查询对象的调用。
    const { params, query } =
      options && isOptions(options) ? options : { query: options, params: undefined }
    const search =
      query ?? Object.fromEntries((route.meta.query ?? []).map(({ key, value }) => [key, value]))
    const next = { to: resolvePathParams(route.path, params), search }
    if (newTab)
      window.open(
        router.history.createHref(router.buildLocation(next).publicHref),
        '_blank',
        'noopener,noreferrer',
      )
    else await router.navigate(next)
    return true
  }
  async function toHome(newTab = false) {
    await navigateHref(router, (await initRoutes()).home, newTab)
  }
  function toLogin(module: UnionKey.LoginModule = 'pwd-login', redirectUrl?: string) {
    const { pathname, searchStr, hash } = router.state.location
    const href = pathname + searchStr + (hash ? '#' + hash : '')
    return routerPushByKey('login', {
      params: { module },
      query: { redirect: redirectUrl ?? href },
    })
  }
  function toggleLoginModule(module: UnionKey.LoginModule) {
    return routerPushByKey('login', { params: { module }, query: router.state.location.search })
  }
  return {
    routerPush: router.navigate,
    navigateHref: (href: string, newTab = false) => navigateHref(router, href, newTab),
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
    await navigateHref(router, href, false, true)
  } else await router.navigate({ to: access.home, replace: true })
}
