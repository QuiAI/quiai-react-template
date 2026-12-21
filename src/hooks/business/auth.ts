import { usePermission } from '../use-permission'
import { useAccount, logout } from '@/store/modules/auth/shared'
import { login } from '@/store/modules/auth'
import { useLoading } from '../use-loading'

export function useAuth() {
  const userInfo = useAccount((s) => s.userInfo)
  const { hasPermission } = usePermission(userInfo?.buttons ?? [])
  const { loading, run } = useLoading()
  return {
    userInfo,
    hasAuth: hasPermission,
    loginLoading: loading,
    logout,
    login: (userName: string, password: string) => run(() => login(userName, password)),
  }
}
