import { useSystemPermission } from '@/composables/system'
import { useAccount, logout } from '@/store/modules/auth/shared'
import { login } from '@/store/modules/auth'
import { useLoading } from '../use-loading'

export function useAuth() {
  const userInfo = useAccount((s) => s.userInfo)
  const { hasPermission, hasRole, isLogin } = useSystemPermission()
  const { loading, run } = useLoading()
  return {
    userInfo,
    hasAuth: hasPermission,
    hasRole,
    isLogin,
    loginLoading: loading,
    logout,
    login: (userName: string, password: string) => run(() => login(userName, password)),
  }
}
