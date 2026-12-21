import { useEffect, useLayoutEffect, useRef, useState, Fragment, type ReactNode } from 'react'
import { ArrowUp, Minimize2, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useBasicLayout } from './use-basic-layout'
import { AdminLayout } from './admin-layout'
import { Brand, Breadcrumbs, SideMenu, TopMenu, type ThemePage } from './navigation'
import { PageTabs } from './components/page-tabs'
import { useThemeConfig } from './preferences'
import { HeaderTools } from './header-tools'

interface ThemeLayoutProps {
  title: string
  groupLabel?: string
  userName?: string
  onLogin?: () => void
  onLogout?: () => void
  onUserCenter?: () => void
  themeConfig: ReactNode
  pages: readonly ThemePage[]
  active: string
  activeTab?: string
  tabPages?: readonly (ThemePage & { pinned?: boolean })[]
  onPageRefresh?: (id: string) => void
  onNavigate: (id: string) => void
  children: ReactNode
  footer?: ReactNode
}

export function ThemeLayout({
  title,
  groupLabel,
  userName,
  onLogin,
  onLogout,
  onUserCenter,
  themeConfig,
  pages,
  active,
  activeTab = active,
  tabPages,
  onPageRefresh,
  onNavigate,
  children,
  footer = title,
}: ThemeLayoutProps) {
  const { settings: s, collapsed, toggle, paths, setPaths, pinMenu } = useThemeConfig()
  const { isMobile: mobile, mode, siderVisible, headerProps } = useBasicLayout()
  const [full, setFull] = useState(false)
  const [backTop, setBackTop] = useState(false)
  const [version, refresh] = useState(0)
  const positions = useRef(new Map<string, number>())
  function go(path: string) {
    if (mobile && !collapsed) toggle()
    onNavigate(path)
  }
  const nav = { active, pages, title, groupLabel, go }
  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (full) setFull(false)
      else if (mobile && !collapsed) toggle()
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [mobile, collapsed, toggle, full])
  useLayoutEffect(() => {
    const current = useThemeConfig.getState().paths
    if (!current.includes(activeTab) && (tabPages ?? pages).some((item) => item.id === activeTab))
      setPaths([...current, activeTab])
  }, [activeTab, tabPages, pages, setPaths])
  useLayoutEffect(() => {
    const el = document.getElementById('__SCROLL_EL_ID__')
    if (el) {
      el.scrollTop = positions.current.get(activeTab) ?? 0
      const frame = requestAnimationFrame(() => setBackTop(el.scrollTop > 180))
      return () => cancelAnimationFrame(frame)
    }
  }, [activeTab, version, s.layout.scrollMode])
  const tabs = tabPages
    ? [...tabPages]
    : pages
        .filter((p, index) => index === 0 || paths.includes(p.id))
        .map((p, index) => ({ ...p, pinned: index === 0 }))
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  const header = (
    <div className="soy-header flex h-full items-center px-3">
      {headerProps.showLogo && !mobile && <Brand {...nav} top />}
      {(headerProps.showMenuCollapse || (mobile && siderVisible)) && (
        <button
          aria-label={mobile ? '打开导航' : collapsed ? '展开侧栏' : '折叠侧栏'}
          className="soy-tool"
          onClick={toggle}
        >
          <ToggleIcon size={18} />
        </button>
      )}
      {headerProps.showHeaderMenu ? (
        <TopMenu {...nav} />
      ) : (
        <div className="flex h-full min-w-0 flex-1 items-center overflow-hidden">
          {s.header.breadcrumb.visible && !mobile && <Breadcrumbs {...nav} />}
        </div>
      )}
      <HeaderTools
        pages={pages}
        go={go}
        mobile={mobile}
        userName={userName}
        onLogin={onLogin}
        onLogout={onLogout}
        onUserCenter={onUserCenter}
      >
        {themeConfig}
      </HeaderTools>
    </div>
  )
  return (
    <>
      <AdminLayout
        settings={s}
        mobile={mobile}
        mode={mode}
        collapsed={collapsed}
        pinMenu={pinMenu}
        siderVisible={siderVisible}
        fullContent={full}
        header={header}
        sider={<SideMenu {...nav} />}
        onMask={() => useThemeConfig.setState({ collapsed: true })}
        onScroll={({ currentTarget }) => {
          positions.current.set(activeTab, currentTarget.scrollTop)
          setBackTop(currentTarget.scrollTop > 180)
        }}
        tab={
          <PageTabs
            tabs={tabs}
            active={activeTab}
            onSelect={go}
            onChange={(next) => {
              const remaining = next.map((tab) => tab.id)
              for (const path of paths)
                if (!remaining.includes(path)) positions.current.delete(path)
              setPaths(remaining)
            }}
            onRefresh={() => {
              positions.current.delete(activeTab)
              onPageRefresh?.(activeTab)
              refresh((v) => v + 1)
            }}
            onFullscreen={() => setFull(true)}
          />
        }
        footer={<div className="soy-footer flex h-full items-center justify-center">{footer}</div>}
      >
        <div data-page-content="" className="flex min-w-0 grow flex-col bg-muted p-4">
          <Fragment key={onPageRefresh ? 0 : version}>{children}</Fragment>
        </div>
      </AdminLayout>
      {full && (
        <button
          aria-label="退出内容全屏"
          className="fixed top-3 right-3 z-[100] rounded-full bg-card p-2 shadow-md"
          onClick={() => setFull(false)}
        >
          <Minimize2 size={18} />
        </button>
      )}
      {backTop && (
        <button
          aria-label="回到顶部"
          className="fixed right-10 bottom-10 z-[100] rounded-full bg-card p-3 shadow-md hover:text-primary"
          onClick={() =>
            document.getElementById('__SCROLL_EL_ID__')?.scrollTo({ top: 0, behavior: 'smooth' })
          }
        >
          <ArrowUp size={20} />
        </button>
      )}
    </>
  )
}
