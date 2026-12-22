import React, { useEffect, useState, type FormEvent } from 'react'
import { useParams, useRouter } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Eye, EyeOff, Moon, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/business/auth'
import { useCaptcha } from '@/hooks/business/captcha'
import { useFormRules } from '@/hooks/common/form'
import { useLoading } from '@/hooks/use-loading'
import { useDarkMode, useLayout } from '@/layouts/preferences'
import { switchScheme } from '@/layouts/theme-transition'
import { $t } from '@/locales'
import { loginModuleRecord } from '@/constants/app'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/loading'
import { localStg } from '@/utils/storage'
import { loginWith } from '@/store/modules/auth'
import { loginServices } from './services'
import { LoginAgreement } from './agreement'
import { ServiceError, showRequestError } from '@/service/request/errors'
import { Input } from '@/components/ui/input'

const inputClass =
  'h-9 min-w-0 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring'

function PasswordInput({
  name,
  label,
  current = false,
}: {
  name: string
  label: string
  current?: boolean
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={current ? 'current-password' : 'new-password'}
        aria-label={label}
        placeholder={label}
        required
        className={inputClass + ' pr-10'}
      />
      <button
        aria-label={visible ? 'Hide password' : 'Show password'}
        type="button"
        className="absolute inset-y-0 right-0 px-3 text-muted-foreground"
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}

function valueOf(data: FormData, name: string) {
  const value = data.get(name)
  return typeof value === 'string' ? value : ''
}

function LoginForm({ module, lang }: { module: UnionKey.LoginModule; lang: App.I18n.LangType }) {
  const { login, loginLoading } = useAuth()
  const router = useRouter()
  const toggleLoginModule = (next: UnionKey.LoginModule) =>
    router.navigate({
      to: '/login/$module',
      params: { module: next },
      search: router.state.location.search,
    })
  const { formRules, createConfirmPwdRule } = useFormRules()
  const { loading, run } = useLoading()
  const [phone, setPhone] = useState('')
  const [remember, setRemember] = useState(() => Boolean(localStg.get('loginUserName')))
  const [agreed, setAgreed] = useState(false)
  const zh = lang === 'zh-CN'
  const captcha = useCaptcha(async (number) => {
    await loginServices.sendCaptcha(number)
    toast.success($t('page.login.codeLogin.sendCodeSuccess', lang))
  }, 60)
  const needsImage = module === 'code-login' && import.meta.env.VITE_LOGIN_IMAGE_CAPTCHA === 'Y'
  const imageCaptcha = useQuery({
    queryKey: ['auth', 'image-captcha'],
    queryFn: loginServices.getImageCaptcha,
    enabled: needsImage,
    refetchOnWindowFocus: false,
    retry: false,
  })
  const protocol = import.meta.env.VITE_LOGIN_TERMS_URL
  const policy = import.meta.env.VITE_LOGIN_PRIVACY_URL
  const needsAgreement = module === 'register' && Boolean(protocol || policy)
  const passwordLogin = module === 'pwd-login'
  const needsPassword = module === 'register' || module === 'reset-pwd'
  const busy = loading || loginLoading
  function report(error: unknown) {
    if (error instanceof ServiceError) showRequestError(error)
    else if (
      error &&
      typeof error === 'object' &&
      'issues' in error &&
      Array.isArray(error.issues)
    ) {
      toast.error(error.issues[0]?.message ?? $t('common.error', lang))
    } else toast.error(error instanceof Error ? error.message : $t('common.error', lang))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    try {
      if (passwordLogin) {
        const userName = formRules.userName.parse(valueOf(data, 'userName').trim())
        const password = formRules.pwd.parse(valueOf(data, 'password'))
        await login(userName, password)
        if (remember) localStg.set('loginUserName', userName, null)
        else localStg.remove('loginUserName')
        return
      }
      if (needsAgreement && !agreed) return
      const input: Api.Auth.PhoneCode = {
        phone: formRules.phone.parse(phone.trim()),
        code: formRules.code.parse(valueOf(data, 'code')),
      }
      if (needsImage) {
        if (!imageCaptcha.data) throw new Error($t('page.login.common.codePlaceholder', lang))
        input.imageCaptchaId = imageCaptcha.data.id
        input.imageCode = valueOf(data, 'imageCode').trim()
      }
      if (module === 'code-login') {
        const codeLogin = loginServices.codeLogin
        await run(() => loginWith(() => codeLogin(input)))
        return
      }
      if (module === 'bind-wechat') {
        const bindWechat = loginServices.bindWechat
        await run(() => bindWechat(input))
      } else {
        const password = formRules.pwd.parse(valueOf(data, 'password'))
        createConfirmPwdRule(password).parse(valueOf(data, 'confirmPassword'))
        const request = module === 'register' ? loginServices.register : loginServices.resetPassword
        await run(() => request({ ...input, password }))
      }
      toast.success(zh ? '操作成功' : 'Success')
      void toggleLoginModule('pwd-login')
    } catch (error) {
      report(error)
      if (needsImage) void imageCaptcha.refetch()
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {passwordLogin ? (
        <>
          <Input
            name="userName"
            autoComplete="username"
            defaultValue={localStg.get('loginUserName') ?? ''}
            aria-label={$t('page.login.common.userNamePlaceholder', lang)}
            placeholder={$t('page.login.common.userNamePlaceholder', lang)}
            required
            className={inputClass}
          />
          <PasswordInput
            name="password"
            label={$t('page.login.common.passwordPlaceholder', lang)}
            current
          />
          <div className="flex items-center justify-between text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
              <Checkbox
                aria-label={$t('page.login.pwdLogin.rememberMe', lang)}
                checked={remember}
                onCheckedChange={setRemember}
              />
              {$t('page.login.pwdLogin.rememberMe', lang)}
            </label>
            <button
              type="button"
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              onClick={() => void toggleLoginModule('reset-pwd')}
            >
              {$t('page.login.pwdLogin.forgetPassword', lang)}
            </button>
          </div>
        </>
      ) : (
        <>
          <Input
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder={$t('page.login.common.phonePlaceholder', lang)}
            aria-label={$t('page.login.common.phonePlaceholder', lang)}
            required
            className={inputClass}
          />
          <div className="flex gap-3">
            <Input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder={$t('page.login.common.codePlaceholder', lang)}
              aria-label={$t('page.login.common.codePlaceholder', lang)}
              required
              className={inputClass}
            />
            <Button
              type="button"
              disabled={captcha.isCounting || captcha.loading}
              variant="outline"
              size="lg"
              className="shrink-0"
              onClick={() => void captcha.getCaptcha(phone).catch(report)}
            >
              {captcha.loading ? <Loading iconOnly /> : captcha.label}
            </Button>
          </div>
          {needsImage && (
            <div className="flex gap-3">
              <Input
                name="imageCode"
                aria-label={$t('page.login.codeLogin.imageCodePlaceholder', lang)}
                placeholder={$t('page.login.codeLogin.imageCodePlaceholder', lang)}
                required
                className={inputClass}
              />
              <Button
                type="button"
                aria-label={$t('common.refresh', lang)}
                variant="outline"
                size="lg"
                className="shrink-0"
                onClick={() => void imageCaptcha.refetch()}
              >
                {imageCaptcha.data ? (
                  <img
                    src={imageCaptcha.data.imageUrl}
                    alt={$t('page.login.common.codePlaceholder', lang)}
                    className="h-9"
                  />
                ) : imageCaptcha.isFetching ? (
                  <Loading iconOnly />
                ) : (
                  $t('common.refresh', lang)
                )}
              </Button>
            </div>
          )}
          {needsPassword && (
            <>
              <PasswordInput
                name="password"
                label={$t('page.login.common.passwordPlaceholder', lang)}
              />
              <PasswordInput
                name="confirmPassword"
                label={$t('page.login.common.confirmPasswordPlaceholder', lang)}
              />
            </>
          )}
        </>
      )}
      {needsAgreement && (
        <LoginAgreement
          checked={agreed}
          onChange={setAgreed}
          lang={lang}
          protocol={protocol}
          policy={policy}
        />
      )}
      <Button type="submit" disabled={busy} size="lg" className="w-full">
        {busy && <Loading iconOnly />}
        {$t('common.confirm', lang)}
      </Button>
      {passwordLogin ? (
        <>
          <div className="relative flex items-center py-1">
            <span className="h-px flex-1 bg-border" />
            <span className="px-2 text-xs text-muted-foreground">{zh ? '其他方式' : 'OR'}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void toggleLoginModule('code-login')}
            >
              {$t(loginModuleRecord['code-login'], lang)}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void toggleLoginModule('register')}
            >
              {$t(loginModuleRecord.register, lang)}
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="outline" onClick={() => void toggleLoginModule('pwd-login')}>
          {$t('page.login.common.back', lang)}
        </Button>
      )}
    </form>
  )
}

function isLoginModule(value: string): value is UnionKey.LoginModule {
  return Object.hasOwn(loginModuleRecord, value)
}

export default function LoginPage() {
  const locale = useLayout((state) => state.locale)
  const dark = useDarkMode()
  const lang = locale === 'zh' ? 'zh-CN' : 'en-US'
  const title = locale === 'zh' ? import.meta.env.VITE_APP_TITLE : import.meta.env.VITE_APP_TITLE_EN
  const params = useParams({ from: '/login/$module' })
  const module = isLoginModule(params.module) ? params.module : 'pwd-login'

  useEffect(() => {
    document.title = $t('route.login', lang) + ' - ' + title
    document.documentElement.lang = lang
  }, [lang, title])

  return (
    <div className="relative grid min-h-dvh flex-1 place-items-center bg-muted/40 p-6">
      <button
        type="button"
        className="absolute top-6 right-6 inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-xs transition-colors hover:bg-accent"
        aria-label={locale === 'zh' ? '切换主题' : 'Switch theme'}
        onClick={(event) =>
          switchScheme(dark ? 'light' : 'dark', { x: event.clientX, y: event.clientY })
        }
      >
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </button>
      <div className="flex w-full max-w-[380px] flex-col gap-6">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground">{$t(loginModuleRecord[module], lang)}</p>
        </div>
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs">
          <LoginForm key={module} module={module} lang={lang} />
        </section>
      </div>
    </div>
  )
}
