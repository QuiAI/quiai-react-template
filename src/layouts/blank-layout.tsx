import React, { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from '@tanstack/react-router'
import { Loading } from '@/components/loading'
import { useApplyTheme } from './theme-transition'
import { useLayout } from './preferences'
import { routeFor } from './route-meta'
import { $t } from '@/locales'

export function BlankLayout() {
  useApplyTheme()
  const pathname = useLocation({ select: (location) => location.pathname })
  const lang = useLayout((state) => (state.locale === 'zh' ? 'zh-CN' : 'en-US'))
  const route = routeFor(pathname)
  const title =
    lang === 'zh-CN' ? import.meta.env.VITE_APP_TITLE : import.meta.env.VITE_APP_TITLE_EN
  const page = route?.meta.i18nKey
    ? $t(route.meta.i18nKey, lang)
    : (route?.meta.title ?? $t('route.404', lang))
  useEffect(() => {
    document.title = page + ' - ' + title
    document.documentElement.lang = lang
  }, [page, title, lang])
  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<Loading className="flex-1" />}>
        <Outlet />
      </Suspense>
    </main>
  )
}
