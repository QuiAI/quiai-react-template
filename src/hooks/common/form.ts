import { z } from 'zod'
import {
  REG_USER_NAME,
  REG_EMAIL,
  REG_PHONE,
  REG_PWD,
  REG_CODE_SIX,
  REG_CODE_FOUR,
  REG_URL,
} from '@/constants/reg'
import { $t } from '@/locales'
import { useLayout } from '@/layouts/preferences'

export function createFormRules(locale: I18nType.LangType = 'zh-CN') {
  const required = (message = $t('form.required', locale)) => z.string().min(1, message)
  function pattern(name: 'phone' | 'userName' | 'pwd' | 'email' | 'code', regex: RegExp) {
    return required($t(`form.${name}.required`, locale)).regex(
      regex,
      $t(`form.${name}.invalid`, locale),
    )
  }
  const formRules = {
    userName: pattern('userName', REG_USER_NAME),
    phone: pattern('phone', REG_PHONE),
    pwd: pattern('pwd', REG_PWD),
    email: pattern('email', REG_EMAIL),
    code: pattern('code', REG_CODE_SIX),
    codeFour: pattern('code', REG_CODE_FOUR),
    url: required().regex(REG_URL),
  }
  return {
    formRules,
    createRequiredRule: required,
    defaultRequiredRule: required(),
    createConfirmPwdRule: (pwd: string) =>
      required($t('form.confirmPwd.required', locale)).refine(
        (value) => value === pwd,
        $t('form.confirmPwd.invalid', locale),
      ),
    createImgCodeRule: (code: string) =>
      required($t('form.code.required', locale)).refine(
        (value) => value === code,
        $t('form.code.invalid', locale),
      ),
  }
}
export function useFormRules() {
  const locale = useLayout((s) => s.locale)
  return createFormRules(locale === 'zh' ? 'zh-CN' : 'en')
}
