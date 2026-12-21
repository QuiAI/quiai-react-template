import { fetchClient } from '@/sdk'
import { request } from '../request'
export { fetchRefreshToken } from '../request'

export function fetchLogin(userName: string, password: string) {
  return request(() => fetchClient.POST('/auth/login', { body: { userName, password } }), false)
}
export function fetchGetUserInfo() {
  return request(() => fetchClient.GET('/auth/getUserInfo'))
}
export function fetchCustomBackendError(code: string, msg: string) {
  return request(() => fetchClient.GET('/auth/error', { params: { query: { code, msg } } }))
}
