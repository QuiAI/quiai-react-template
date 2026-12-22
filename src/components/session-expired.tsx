import React, { useEffect, useState } from 'react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { useLayout } from '@/layouts/preferences'
import { $t } from '@/locales'

export function SessionExpiredDialog() {
  const [message, setMessage] = useState('')
  const locale = useLayout((s) => (s.locale === 'zh' ? 'zh-CN' : 'en-US'))
  useEffect(() => {
    function handle(event: Event) {
      if (event instanceof CustomEvent && typeof event.detail?.message === 'string')
        setMessage(event.detail.message)
    }
    window.addEventListener('quiai:session-expired', handle)
    return () => window.removeEventListener('quiai:session-expired', handle)
  }, [])
  return (
    <AlertDialog.Root
      open={Boolean(message)}
      onOpenChange={(open) => {
        if (!open) setMessage('')
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-[9998] bg-black/30" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg bg-card p-6 text-card-foreground shadow-xl">
          <AlertDialog.Title className="text-base font-medium">
            {$t('common.tip', locale)}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-3 text-sm">{message}</AlertDialog.Description>
          <div className="mt-6 flex justify-end">
            <AlertDialog.Close className="rounded-md bg-primary px-4 py-1.5 text-primary-foreground">
              {$t('common.confirm', locale)}
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
