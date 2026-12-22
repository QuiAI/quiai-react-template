import React, { useCallback, useEffect, useRef, useState, Suspense } from 'react'
import { useLocation, useRouter } from '@tanstack/react-router'
import { usePages } from './routes'
import { useLayout } from './preferences'
import { ThemeConfig, ThemeLayout } from '@/components/theme-config'

import { Loading } from '@/components/loading'
import { LayoutContent } from './content'
import { useTabs } from '@/store/modules/tab'
import { useAccount, logout } from '@/store/modules/auth/shared'
import { useAuthStore } from '@/sdk'
import { navigateHref, useRouterPush } from '@/hooks/common/router'
import { useRouteStore } from '@/store/modules/route'
import { routeFor } from './route-meta'
import { useAppInfo } from '@/composables/system'

export function BasicLayout() {
  const preview = useAuthStore((state) => !state.token && state.preview)
  const userName =
    useAccount((state) => state.userInfo?.userName) ?? (preview ? 'Super' : undefined)
  const { toLogin } = useRouterPush()
  const locale = useLayout((state) => state.locale)
  const { tabs, pages: tabPages, active, activeMenu } = useTabs()
  const routes = useRouteStore((state) => state.routes)
  const [versions, setVersions] = useState<Record<string, number>>({})
  const location = useLocation()
  const activeHash = location.hash
  const fullBleed = Boolean(routeFor(location.pathname, routes)?.meta.fullBleed)
  const [reloading, setReloading] = useState<Set<string>>(new Set())
  const reloadTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const refreshPage = useCallback((id: string, duration: number) => {
    clearTimeout(reloadTimers.current.get(id))
    setReloading((previous) => new Set(previous).add(id))
    reloadTimers.current.set(
      id,
      setTimeout(() => {
        setVersions((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }))
        setReloading((previous) => {
          const next = new Set(previous)
          next.delete(id)
          return next
        })
        reloadTimers.current.delete(id)
      }, duration),
    )
  }, [])
  useEffect(
    () => () => {
      for (const timer of reloadTimers.current.values()) clearTimeout(timer)
      reloadTimers.current.clear()
    },
    [],
  )
  const router = useRouter()
  const app = useAppInfo()
  const title = locale === 'zh' ? app.title : import.meta.env.VITE_APP_TITLE_EN
  const pages = usePages()
  const home = tabPages.find((page) => page.id === active)?.label ?? pages[0]?.label ?? title
  useEffect(() => {
    document.title = home + ' - ' + title
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
  }, [title, home, locale])
  return (
    <ThemeLayout
      title={title}
      pages={pages}
      active={activeMenu}
      activeTab={active}
      activeHash={activeHash}
      activeLocation={location.pathname + location.searchStr + (activeHash ? '#' + activeHash : '')}
      tabPages={tabPages}
      fullBleed={fullBleed}
      onPageRefresh={refreshPage}
      userName={userName}
      onLogin={() => void toLogin()}
      onLogout={logout}
      themeConfig={<ThemeConfig userName={userName} />}
      onNavigate={(id) => {
        const href = tabs.find((t) => t.id === id)?.fullPath ?? id
        void navigateHref(router, href)
      }}
      footer={
        <a
          href="https://github.com/soybeanjs/soybean-admin/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
        >
          Copyright MIT © 2021 Soybean
        </a>
      }
    >
      <Suspense fallback={<Loading className="flex-1" />}>
        <LayoutContent tabs={tabs} active={active} versions={versions} reloading={reloading} />
      </Suspense>
    </ThemeLayout>
  )
}
