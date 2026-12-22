import React from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { $t } from '@/locales'

export function LoginAgreement({
  checked,
  onChange,
  lang,
  protocol,
  policy,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  lang: App.I18n.LangType
  protocol?: string
  policy?: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 text-sm">
      <label className="inline-flex items-center gap-2">
        <Checkbox
          aria-label={$t('page.login.register.agreement', lang)}
          checked={checked}
          onCheckedChange={onChange}
          required
        />
        {$t('page.login.register.agreement', lang)}
      </label>
      {protocol && (
        <a href={protocol} target="_blank" rel="noopener noreferrer" className="text-primary">
          {$t('page.login.register.protocol', lang)}
        </a>
      )}
      {policy && (
        <a href={policy} target="_blank" rel="noopener noreferrer" className="text-primary">
          {$t('page.login.register.policy', lang)}
        </a>
      )}
    </div>
  )
}
