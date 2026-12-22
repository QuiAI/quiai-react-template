import { fetchClient } from '@/sdk'
import { localStg } from '@/utils/storage'
import { generation, getToken, logout, rotateToken } from '@/store/modules/auth/shared'
import { createRequest, ServiceError } from './shared'
import { showRequestError } from './errors'

export function fetchRefreshToken(refreshToken: string): Promise<Api.Auth.LoginToken> {
  return request(() => fetchClient.POST('/auth/refreshToken', { body: { refreshToken } }), false)
}
export const request = createRequest(
  {
    token: getToken,
    generation,
    async refresh() {
      const refreshToken = localStg.get('refreshToken')
      const current = generation()
      if (!refreshToken) throw new ServiceError('NO_REFRESH_TOKEN', '登录已过期')
      const next = await fetchRefreshToken(refreshToken)
      if (current !== generation() || !next.token || !next.refreshToken)
        throw new ServiceError('SESSION_CHANGED', '会话已失效')
      rotateToken(next)
    },
    logout(error, confirm) {
      logout()
      if (confirm && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('quiai:session-expired', {
            detail: { code: error.code, message: error.message },
          }),
        )
      }
    },
  },
  undefined,
  showRequestError,
)
