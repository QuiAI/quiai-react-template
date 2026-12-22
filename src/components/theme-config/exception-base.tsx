import { Button } from '@/components/ui/button'
import React from 'react'
import { useThemeConfig } from './preferences'
import noPermission from './icons/no-permission.svg'
import notFound from './icons/not-found.svg'
import serviceError from './icons/service-error.svg'

const icons = { 403: noPermission, 404: notFound, 500: serviceError }
const labels = {
  403: ['无权限', 'Forbidden'],
  404: ['页面不存在', 'Page Not Found'],
  500: ['服务器错误', 'Server Error'],
}

export function ExceptionBase({ type, onHome }: { type: keyof typeof icons; onHome: () => void }) {
  const zh = useThemeConfig((state) => state.locale === 'zh')
  return (
    <section className="flex min-h-[min(520px,100dvh)] flex-1 flex-col items-center justify-center gap-6 p-4">
      <img
        src={icons[type]}
        alt={labels[type][zh ? 0 : 1]}
        className="size-100 max-w-full object-contain"
      />
      <Button
        type="button"
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        onClick={onHome}
      >
        {zh ? '回到首页' : 'Back to Home'}
      </Button>
    </section>
  )
}
