export class ServiceError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ServiceError'
  }
}
function codes(value: string) {
  return new Set(
    value
      .split(',')
      .map((code) => code.trim())
      .filter(Boolean),
  )
}
export function createResponsePolicy(
  env: Pick<
    ImportMetaEnv,
    | 'VITE_SERVICE_SUCCESS_CODE'
    | 'VITE_SERVICE_LOGOUT_CODES'
    | 'VITE_SERVICE_MODAL_LOGOUT_CODES'
    | 'VITE_SERVICE_EXPIRED_TOKEN_CODES'
  >,
) {
  const logout = codes(env.VITE_SERVICE_LOGOUT_CODES)
  const modal = codes(env.VITE_SERVICE_MODAL_LOGOUT_CODES)
  const expired = codes(env.VITE_SERVICE_EXPIRED_TOKEN_CODES)
  return (code: string) => {
    if (code === env.VITE_SERVICE_SUCCESS_CODE) return 'success'
    if (logout.has(code)) return 'logout'
    if (modal.has(code)) return 'modalLogout'
    if (expired.has(code)) return 'expired'
    return 'error'
  }
}

interface Session {
  token: () => string | null
  generation: () => number
  refresh: () => Promise<void>
  logout: (error: ServiceError, confirm: boolean) => void
}
type Reply<T> = { data?: App.Service.Response<T>; response: Response }

// 同一会话的并发过期请求共享一次续期。切换用户后不能使用新用户凭证重放旧请求。
export function createRequest(session: Session, policy = createResponsePolicy(import.meta.env)) {
  let pending: { generation: number; promise: Promise<void> } | undefined
  return async function request<T>(send: () => Promise<Reply<T>>, auth = true): Promise<T> {
    const generation = session.generation()
    const valid = () => generation === session.generation()
    for (let attempt = 0; ; attempt++) {
      const token = session.token()
      const { data, response } = await send()
      if (!response.ok || !data)
        throw new ServiceError(String(response.status), response.statusText || '请求失败')
      if (auth && !valid()) throw new ServiceError('SESSION_CHANGED', '会话已切换')
      const code = String(data.code)
      const action = policy(code)
      if (action === 'success') return data.data
      const error = new ServiceError(code, data.msg)
      if (!auth) throw error
      if (action === 'expired' && attempt === 0 && token) {
        if (token === session.token()) {
          if (pending?.generation !== generation) {
            const promise = session
              .refresh()
              .catch((reason) => {
                if (valid()) session.logout(error, false)
                throw reason
              })
              .finally(() => {
                if (pending?.generation === generation) pending = undefined
              })
            pending = { generation, promise }
          }
          await pending.promise
        }
        if (!valid() || !session.token()) throw error
      } else {
        if (action === 'logout' || action === 'modalLogout' || action === 'expired')
          session.logout(error, action === 'modalLogout')
        throw error
      }
    }
  }
}
