/** Optional authentication endpoints supplied by the host application's backend. */
interface LoginServices {
  sendCaptcha?: (phone: string) => Promise<void>
  codeLogin?: (data: { phone: string; code: string }) => Promise<Api.Auth.LoginToken>
  register?: (data: { phone: string; code: string; password: string }) => Promise<void>
  resetPassword?: (data: { phone: string; code: string; password: string }) => Promise<void>
  bindWechat?: (data: { phone: string; code: string }) => Promise<void>
}

export const loginServices: LoginServices = {}
