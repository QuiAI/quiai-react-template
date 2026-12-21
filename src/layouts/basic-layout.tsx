import { useEffect, useState, Suspense } from 'react'
import { useRouter } from '@tanstack/react-router'
import { usePages } from './routes'
import { useLayout } from './preferences'
import { ThemeConfig, ThemeLayout } from '@/components/theme-config'

import { Loading } from '@/components/loading'
import { LayoutContent } from './content'
import { useTabs } from '@/store/modules/tab'
import { useAccount, logout } from '@/store/modules/auth/shared'
import { useAuthStore } from '@/sdk'
import { useRouterPush } from '@/hooks/common/router'

export function BasicLayout() {
  const preview = useAuthStore((state) => !state.token && state.hasPermission('order:read'))
  const userName =
    useAccount((state) => state.userInfo?.userName) ?? (preview ? 'Super' : undefined)
  const { toLogin } = useRouterPush()
  const locale = useLayout((state) => state.locale)
  const { tabs, pages: tabPages, active, activeMenu } = useTabs()
  const [versions, setVersions] = useState<Record<string, number>>({})
  const router = useRouter()
  const title = locale === 'zh' ? import.meta.env.VITE_APP_TITLE : import.meta.env.VITE_APP_TITLE_EN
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
      tabPages={tabPages}
      onPageRefresh={(id) =>
        setVersions((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }))
      }
      userName={userName}
      onLogin={() => void toLogin()}
      onLogout={logout}
      themeConfig={<ThemeConfig userName={userName} />}
      onNavigate={(id) => {
        const href = tabs.find((t) => t.id === id)?.fullPath ?? id
        const [path, search] = href.split('?')
        void router.navigate({ to: path!, search: router.options.parseSearch!(search ?? '') })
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
        <LayoutContent tabs={tabs} active={active} versions={versions} />
      </Suspense>
    </ThemeLayout>
  )
}
