import { fetchClient } from '@/sdk'
import { request } from '../request'
import { ServiceError } from '../request/shared'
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

export async function fetchSmsCode(phone: string) {
  const sent = await request(() => fetchClient.POST('/auth/getSmsCode', { body: { phone } }), false)
  if (!sent) throw new ServiceError('SMS_NOT_SENT', '验证码发送失败')
}
export function fetchImageCaptcha() {
  return request(() => fetchClient.GET('/auth/getImageCaptcha'), false)
}
export function fetchCodeLogin(body: Api.Auth.PhoneCode) {
  return request(() => fetchClient.POST('/auth/codeLogin', { body }), false)
}
export async function fetchRegister(body: Api.Auth.PhonePassword) {
  await request(() => fetchClient.POST('/auth/register', { body }), false)
}
export async function fetchResetPassword(body: Api.Auth.PhonePassword) {
  await request(() => fetchClient.POST('/auth/resetPwd', { body }), false)
}
export async function fetchBindWechat(body: Api.Auth.PhoneCode) {
  await request(() => fetchClient.POST('/auth/bindWechat', { body }), false)
}
