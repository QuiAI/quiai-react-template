import { resolvePathParams } from '@/layouts/route-meta'
import { redirect } from '@tanstack/react-router'
import { initRoutes } from '@/store/modules/route'
import { sessionStg } from '@/utils/storage'
import { getToken } from '@/store/modules/auth/shared'

export async function requireAccess(name: string, href: string) {
  const access = await initRoutes()
  if (name === 'login' && getToken()) throw redirect({ to: access.home, replace: true })
  if (name === 'home' && access.home !== '/') throw redirect({ to: access.home, replace: true })
  if (access.routes.some((route) => route.name === name)) return
  if (!getToken() && href.startsWith('/') && !href.startsWith('//')) {
    sessionStg.set('redirect', href)
    const login = access.routes.find((route) => route.name === 'login')
    if (name !== 'login' && login) {
      throw redirect({ to: resolvePathParams(login.path, { module: 'pwd-login' }), replace: true })
    }
  }
  throw redirect({ to: '/forbidden', replace: true })
}
