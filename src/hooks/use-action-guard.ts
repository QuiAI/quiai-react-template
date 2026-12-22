import { useRouterPush } from './common/router'
import { useAuthStore } from '@/sdk'
import { useOnline } from './use-online'
import { normalizeRequestError, showRequestError } from '@/service/request/errors'

interface GuardOptions {
  login?: boolean
  network?: boolean
  permission?: string | readonly string[]
  role?: string | readonly string[]
}

export function useActionGuard(options: GuardOptions = {}) {
  const { toLogin } = useRouterPush()
  const online = useOnline()
  const allowed = useAuthStore(
    (s) =>
      (options.permission === undefined || s.hasPermission(options.permission)) &&
      (options.role === undefined || s.hasRole(options.role)),
  )
  function canRun() {
    if (options.network && !navigator.onLine) {
      showRequestError(normalizeRequestError(new TypeError('Network unavailable'), false))
      return false
    }
    if (options.login && !useAuthStore.getState().token) {
      void toLogin()
      return false
    }
    const state = useAuthStore.getState()
    return (
      (options.permission === undefined || state.hasPermission(options.permission)) &&
      (options.role === undefined || state.hasRole(options.role))
    )
  }
  return { online, allowed, canRun }
}
