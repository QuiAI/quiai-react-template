import { resolvePathParams, resolveRouteTarget, routeFor } from '@/layouts/route-meta'
import { redirect } from '@tanstack/react-router'
import { initRoutes } from '@/store/modules/route'
import { sessionStg } from '@/utils/storage'
import { getToken } from '@/store/modules/auth/shared'

export async function requireAccess(name: string, href: string) {
  const access = await initRoutes()
  if (name === 'login' && getToken()) throw redirect({ to: access.home, replace: true })
  if (name === 'home' && access.home !== '/') throw redirect({ to: access.home, replace: true })
  const route = access.routes.find((item) => item.name === name)
  if (route) {
    if (!routeFor(href, [route])) throw redirect({ to: '/404', replace: true })
    if (name === 'login') {
      const module = href.split(/[?#]/)[0]?.split('/').at(-1)
      if (
        !module ||
        !['pwd-login', 'code-login', 'register', 'reset-pwd', 'bind-wechat'].includes(module)
      ) {
        throw redirect({ to: '/login/$module', params: { module: 'pwd-login' }, replace: true })
      }
    }
    if (route.redirect || (route.children?.length && route.component !== 'self')) {
      const target = resolveRouteTarget(route, access.routes)
      if (!target || target.path.includes('/$')) throw redirect({ to: '/404', replace: true })
      throw redirect({ to: target.path, replace: true })
    }
    return
  }
  if (!getToken() && href.startsWith('/') && !href.startsWith('//')) {
    sessionStg.set('redirect', href)
    const login = access.routes.find((item) => item.name === 'login')
    if (name !== 'login' && login) {
      throw redirect({ to: resolvePathParams(login.path, { module: 'pwd-login' }), replace: true })
    }
  }
  throw redirect({ to: '/403', replace: true })
}
