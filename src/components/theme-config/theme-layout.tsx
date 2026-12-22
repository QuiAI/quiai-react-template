import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  Fragment,
  type ReactNode,
} from 'react'
import { ArrowUp, Minimize2, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useBasicLayout } from './use-basic-layout'
import { AdminLayout } from './admin-layout'
import {
  Brand,
  Breadcrumbs,
  SideMenu,
  TopMenu,
  menuLeaves,
  menuPath,
  type ThemePage,
} from './navigation'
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
  activeHash?: string
  activeLocation?: string
  tabPages?: readonly (ThemePage & { pinned?: boolean })[]
  onPageRefresh?: (id: string, duration: number) => void
  onNavigate: (id: string) => void
  fullBleed?: boolean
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
  activeHash = '',
  activeLocation = activeTab,
  tabPages,
  onPageRefresh,
  onNavigate,
  fullBleed = false,
  children,
  footer = title,
}: ThemeLayoutProps) {
  const {
    settings: s,
    collapsed,
    toggle,
    paths,
    setPaths,
    pinMenu,
    refreshPage,
    scrollPositions,
  } = useThemeConfig()
  const { isMobile: mobile, mode, siderVisible, headerProps } = useBasicLayout()
  const [full, setFull] = useState(false)
  const [backTop, setBackTop] = useState(false)
  const [version, refresh] = useState(0)
  const [reloading, setReloading] = useState(false)
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [selection, setSelection] = useState<{ active: string; root: string; second?: string }>()
  const positions = useRef(new Map(Object.entries(scrollPositions)))
  const restoredVersion = useRef(version)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const menu = useMemo(
    () => (groupLabel ? [{ id: '__theme_group__', label: groupLabel, children: pages }] : pages),
    [groupLabel, pages],
  )
  const trail = menuPath(menu, active)
  const root =
    (selection?.active === active ? menu.find((item) => item.id === selection.root) : undefined) ??
    trail[0] ??
    menu[0]
  const second =
    (selection?.active === active
      ? root?.children?.find((item) => item.id === selection.second)
      : undefined) ??
    root?.children?.find((item) => item.id === trail[1]?.id) ??
    root?.children?.[0]
  const rail = s.layout.mode === 'vertical-hybrid-header-first' ? second : root
  const childPinned = !mobile && pinMenu && Boolean(rail?.children?.length)
  function go(path: string) {
    if (mobile && !collapsed) toggle()
    onNavigate(path)
  }
  function selectRoot(item: ThemePage) {
    if (!item.children?.length) {
      go(item.id)
      return
    }
    setSelection({ active, root: item.id, second: item.children[0]?.id })
    if (s.sider.autoSelectFirstMenu || s.layout.mode === 'top-hybrid-header-first') {
      const leaf = menuLeaves(item.children)[0]
      if (leaf) go(leaf.id)
    }
  }
  function selectSecond(item: ThemePage) {
    if (!item.children?.length) {
      go(item.id)
      return
    }
    if (root) setSelection({ active, root: root.id, second: item.id })
    if (s.sider.autoSelectFirstMenu) {
      const leaf = menuLeaves(item.children)[0]
      if (leaf) go(leaf.id)
    }
  }
  const nav = { active, pages: menu, title, go, root, second, selectRoot, selectSecond, mobile }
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
    const state = useThemeConfig.getState()
    if (!(tabPages ?? menuLeaves(menu)).some((item) => item.id === activeTab)) return undefined
    if (!state.paths.includes(activeTab)) setPaths([...state.paths, activeTab])
    if (state.tabLocations[activeTab] !== activeLocation)
      state.setTabLocation(activeTab, activeLocation)
    return undefined
  }, [activeTab, activeLocation, tabPages, menu, setPaths])
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(
      `#__SCROLL_EL_ID__[data-scroll-container="${s.layout.scrollMode}"]`,
    )
    if (!el) return undefined
    if (restoredVersion.current !== version) {
      restoredVersion.current = version
      positions.current.delete(activeTab)
    }
    const saved = positions.current.get(activeTab) ?? { left: 0, top: 0 }
    function restore() {
      let anchor: HTMLElement | null = null
      if (activeHash) {
        try {
          const id = decodeURIComponent(activeHash.replace(/^#/, ''))
          // Cached Activity tabs can contain identical element IDs. Only jump to the visible page.
          anchor =
            Array.from(el?.querySelectorAll<HTMLElement>('#' + CSS.escape(id)) ?? []).find(
              (item) => item.getClientRects().length > 0,
            ) ?? null
        } catch {
          /* Invalid hash. */
        }
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else el?.scrollTo(saved)
      return (
        Boolean(anchor) ||
        (!activeHash &&
          (el?.scrollHeight ?? 0) >= saved.top + (el?.clientHeight ?? 0) &&
          (el?.scrollWidth ?? 0) >= saved.left + (el?.clientWidth ?? 0))
      )
    }
    const completed = restore()
    const frame = requestAnimationFrame(() => setBackTop(el.scrollTop > 180))
    const observer = new MutationObserver(() => {
      if (restore()) observer.disconnect()
    })
    if (!completed) observer.observe(el, { subtree: true, childList: true })
    const timeout = window.setTimeout(() => observer.disconnect(), 1500)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.clearTimeout(timeout)
    }
  }, [activeTab, activeHash, version, s.layout.scrollMode])
  useEffect(() => {
    const flush = () =>
      useThemeConfig.getState().saveScrollPositions(Object.fromEntries(positions.current))
    window.addEventListener('pagehide', flush)
    const unsubscribe = useThemeConfig.subscribe((next, previous) => {
      if (next.refreshRequest === previous.refreshRequest) return
      positions.current.delete(activeTab)
      next.saveScrollPositions(Object.fromEntries(positions.current))
      if (onPageRefresh) {
        onPageRefresh(activeTab, next.refreshDuration)
        refresh((v) => v + 1)
      } else {
        clearTimeout(reloadTimer.current)
        setReloading(true)
        reloadTimer.current = setTimeout(() => {
          refresh((v) => v + 1)
          setReloading(false)
        }, next.refreshDuration)
      }
    })
    return () => {
      window.removeEventListener('pagehide', flush)
      unsubscribe()
      if (timer.current) clearTimeout(timer.current)
      flush()
    }
  }, [activeTab, onPageRefresh])
  useEffect(() => () => clearTimeout(reloadTimer.current), [])
  const tabs = tabPages
    ? [...tabPages]
    : menuLeaves(menu)
        .filter((p, index) => index === 0 || paths.includes(p.id))
        .map((p, index) => ({ ...p, pinned: index === 0 }))
  useEffect(() => {
    for (const id of positions.current.keys()) {
      if (id !== activeTab && !paths.includes(id)) positions.current.delete(id)
    }
  }, [paths, activeTab])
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
        pages={menu}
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
        pinMenu={childPinned}
        siderVisible={siderVisible}
        fullContent={full}
        header={header}
        sider={<SideMenu {...nav} />}
        onMask={() => useThemeConfig.setState({ collapsed: true })}
        onScroll={({ currentTarget }) => {
          positions.current.set(activeTab, {
            left: currentTarget.scrollLeft,
            top: currentTarget.scrollTop,
          })
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(
            () =>
              useThemeConfig.getState().saveScrollPositions(Object.fromEntries(positions.current)),
            120,
          )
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
            onRefresh={() => refreshPage(500)}
            onFullscreen={() => setFull(true)}
          />
        }
        footer={<div className="soy-footer flex h-full items-center justify-center">{footer}</div>}
      >
        <div
          data-page-content=""
          className={
            fullBleed
              ? 'flex min-w-0 grow flex-col bg-muted'
              : 'flex min-w-0 grow flex-col bg-muted p-2'
          }
        >
          {!reloading && <Fragment key={onPageRefresh ? 0 : version}>{children}</Fragment>}
        </div>
      </AdminLayout>
      {full && (
        <button
          aria-label="退出内容全屏"
          className="fixed top-3 right-3 z-[100] rounded-full border border-border bg-card p-2 text-foreground shadow-sm transition-colors hover:bg-accent"
          onClick={() => setFull(false)}
        >
          <Minimize2 size={18} />
        </button>
      )}
      {backTop && (
        <button
          aria-label="回到顶部"
          className="fixed right-10 bottom-10 z-[100] rounded-full border border-border bg-card p-3 text-foreground shadow-sm transition-colors hover:bg-accent"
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
