import { useRef } from 'react'
import { useFormRules } from '../common/form'
import { useLoading } from '../use-loading'
import { useCountdown } from '../use-countdown'
import { useLayout } from '@/layouts/preferences'
import { $t } from '@/locales'

export function useCaptcha(send: (phone: string) => Promise<void>, seconds = 10) {
  const { formRules } = useFormRules()
  const locale = useLayout((s) => (s.locale === 'zh' ? 'zh-CN' : 'en'))
  const { run, loading } = useLoading()
  const { remaining, start, stop, isCounting } = useCountdown(seconds)
  const busy = useRef(false)
  async function getCaptcha(phone: string) {
    if (busy.current || isCounting) return false
    const value = formRules.phone.parse(phone.trim())
    busy.current = true
    try {
      await run(() => send(value))
      start()
      return true
    } finally {
      busy.current = false
    }
  }
  const label = isCounting
    ? $t('page.login.codeLogin.reGetCode', locale, { time: remaining })
    : loading
      ? ''
      : $t('page.login.codeLogin.getCode', locale)
  return { label, start, stop, isCounting, loading, getCaptcha }
}
