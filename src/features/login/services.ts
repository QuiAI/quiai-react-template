import {
  fetchSmsCode,
  fetchCodeLogin,
  fetchRegister,
  fetchResetPassword,
  fetchBindWechat,
  fetchImageCaptcha,
} from '@/service/api'

/** Host projects can replace these typed adapters with their own authentication contract. */
interface LoginServices {
  sendCaptcha: (phone: string) => Promise<void>
  codeLogin: (data: Api.Auth.PhoneCode) => Promise<Api.Auth.LoginToken>
  register: (data: Api.Auth.PhonePassword) => Promise<void>
  resetPassword: (data: Api.Auth.PhonePassword) => Promise<void>
  bindWechat: (data: Api.Auth.PhoneCode) => Promise<void>
  getImageCaptcha: () => Promise<Api.Auth.ImageCaptcha>
}

export const loginServices: LoginServices = {
  sendCaptcha: fetchSmsCode,
  codeLogin: fetchCodeLogin,
  register: fetchRegister,
  resetPassword: fetchResetPassword,
  bindWechat: fetchBindWechat,
  getImageCaptcha: fetchImageCaptcha,
}
