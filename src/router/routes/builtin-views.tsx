import React from 'react'
import { useLocation, useRouter } from '@tanstack/react-router'
import { ExceptionBase } from '@/components/theme-config'
import { useLayout } from '@/layouts/preferences'
import { $t } from '@/locales'

function ExceptionView({ type }: { type: 403 | 404 | 500 }) {
  const router = useRouter()
  return <ExceptionBase type={type} onHome={() => void router.navigate({ to: '/' })} />
}

export const ForbiddenPage = () => <ExceptionView type={403} />
export const NotFoundPage = () => <ExceptionView type={404} />
export const ServiceErrorPage = () => <ExceptionView type={500} />

export function ConstantPage() {
  const router = useRouter()
  const locale = useLayout((state) => (state.locale === 'zh' ? 'zh-CN' : 'en-US'))
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
      <button
        type="button"
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        onClick={() => void router.navigate({ to: '/' })}
      >
        {$t('common.backToHome', locale)}
      </button>
    </div>
  )
}

function getIframeSource(path: string) {
  try {
    const segment = path.split('?')[0]!.slice('/iframe-page/'.length)
    const source = new URL(decodeURIComponent(segment))
    return ['http:', 'https:'].includes(source.protocol) ? source.href : null
  } catch {
    return null
  }
}

export function IframePage({ fullPath }: { fullPath?: string }) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const source = getIframeSource(fullPath ?? pathname)
  if (!source) return <NotFoundPage />
  return (
    <iframe
      id="iframePage"
      title="iframe"
      src={source}
      sandbox="allow-scripts allow-forms allow-popups allow-downloads"
      className="min-h-0 w-full flex-1 border-0"
    />
  )
}
