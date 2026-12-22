declare namespace Api {
  /**
   * namespace Auth
   *
   * backend api module: "auth"
   */
  namespace Auth {
    interface LoginToken {
      token: string
      refreshToken: string
    }

    interface UserInfo {
      userId: string
      userName: string
      roles: string[]
      buttons: string[]
    }
    interface PhoneCode {
      phone: string
      code: string
      imageCaptchaId?: string
      imageCode?: string
    }
    interface PhonePassword extends PhoneCode {
      password: string
    }
    interface ImageCaptcha {
      id: string
      imageUrl: string
    }
  }
}
