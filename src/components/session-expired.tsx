import React, { useEffect, useState } from 'react'

import { useLayout } from '@/layouts/preferences'
import { $t } from '@/locales'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogContent,
} from '@/components/ui/alert-dialog'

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
    <AlertDialog
      open={Boolean(message)}
      onOpenChange={(open) => {
        if (!open) setMessage('')
      }}
    >
      <AlertDialogContent
        unstyled
        className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg"
        overlayClassName="fixed inset-0 z-[9998] bg-black/30"
      >
        <AlertDialogTitle className="text-base font-medium">
          {$t('common.tip', locale)}
        </AlertDialogTitle>
        <AlertDialogDescription className="mt-3 text-sm">{message}</AlertDialogDescription>
        <div className="mt-6 flex justify-end">
          <AlertDialogClose className="rounded-md bg-primary px-4 py-1.5 text-primary-foreground">
            {$t('common.confirm', locale)}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
