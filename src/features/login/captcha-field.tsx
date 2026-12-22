import React from 'react'
import { $t } from '@/locales'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loading } from '@/components/loading'

export function ImageCaptchaField({
  lang,
  zh,
  inputClass,
  imageCaptcha,
}: {
  lang: App.I18n.LangType
  zh: boolean
  inputClass: string
  imageCaptcha: {
    data?: { imageUrl: string }
    isFetching: boolean
    refetch: () => Promise<unknown>
  }
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="login-image-code" className="text-sm leading-none font-medium">
        {zh ? '图形验证码' : 'Captcha'}
      </label>
      <div className="flex gap-2">
        <Input
          id="login-image-code"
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
    </div>
  )
}
