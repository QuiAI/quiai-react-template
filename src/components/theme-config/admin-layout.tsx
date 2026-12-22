import React from 'react'
import type { CSSProperties, ReactNode, UIEventHandler } from 'react'
import { cn } from '@/sdk/cn'
import type { Preferences } from './preferences'

interface AdminLayoutProps {
  mode: 'vertical' | 'horizontal'
  siderVisible: boolean
  settings: Preferences
  mobile: boolean
  collapsed: boolean
  pinMenu: boolean
  fullContent: boolean
  header: ReactNode
  tab: ReactNode
  sider: ReactNode
  footer: ReactNode
  children: ReactNode
  onMask: () => void
  onScroll: UIEventHandler<HTMLDivElement | HTMLElement>
}

// @soybeanjs/vue-materials 0.2.0 AdminLayout. The wrapper and main trade
// ownership of the scroll element. Fixed slots retain their in-flow spacers.
export function AdminLayout({
  settings: s,
  mode,
  siderVisible,
  mobile,
  collapsed,
  pinMenu,
  fullContent,
  header,
  tab,
  sider,
  footer,
  children,
  onMask,
  onScroll,
}: AdminLayoutProps) {
  const vertical = mode === 'vertical'
  const wrapper = s.layout.scrollMode === 'wrapper'
  const fixedTop = !wrapper || s.fixedHeaderAndTab
  const mixed =
    !mobile &&
    ['vertical-mix', 'vertical-hybrid-header-first', 'top-hybrid-sidebar-first'].includes(
      s.layout.mode,
    )
  const childWidth =
    mixed && pinMenu && s.layout.mode !== 'top-hybrid-sidebar-first' ? s.sider.mixChildMenuWidth : 0
  const siderWidth = (mixed ? s.sider.mixWidth : s.sider.width) + childWidth
  const siderCollapsedWidth =
    (mixed ? s.sider.mixCollapsedWidth : s.sider.collapsedWidth) + childWidth
  const visible = siderVisible && !fullContent
  const gap = visible && !mobile
  const headerGap = vertical && gap
  const footerGap = gap && (vertical || s.footer.right)
  const style: CSSProperties = {
    '--soy-header-height': s.header.height + 'px',
    '--soy-tab-height': s.tab.height + 'px',
    '--soy-footer-height': s.footer.height + 'px',
    '--soy-sider-width': siderWidth + 'px',
    '--soy-sider-collapsed-width': siderCollapsedWidth + 'px',
    '--soy-side': collapsed ? 'var(--soy-sider-collapsed-width)' : 'var(--soy-sider-width)',
    '--soy-sider-z-index': vertical || mobile ? 99 : 96,
  }
  const scroll = { id: '__SCROLL_EL_ID__', onScroll }
  return (
    <div
      style={style}
      data-testid="admin-layout"
      data-mode={s.layout.mode}
      className="relative h-dvh"
    >
      <div
        className={cn('flex h-full flex-col', wrapper && 'overflow-y-auto')}
        data-scroll-container={wrapper ? s.layout.scrollMode : undefined}
        {...(wrapper ? scroll : {})}
      >
        <header
          hidden={fullContent}
          className={cn(
            'soy-slot z-[97] h-(--soy-header-height)',
            headerGap && 'pl-(--soy-side)',
            fixedTop && 'absolute top-0 left-0 w-full',
          )}
        >
          {header}
        </header>
        {fixedTop && !fullContent && (
          <div aria-hidden className="h-(--soy-header-height) shrink-0" />
        )}
        {s.tab.visible && !fullContent && (
          <>
            <div
              className={cn(
                'soy-slot z-[95] h-(--soy-tab-height)',
                gap && 'pl-(--soy-side)',
                fixedTop && 'absolute top-(--soy-header-height) left-0 w-full',
              )}
            >
              {tab}
            </div>
            {fixedTop && <div aria-hidden className="h-(--soy-tab-height) shrink-0" />}
          </>
        )}
        {visible && (
          <aside
            inert={mobile && collapsed}
            className={cn(
              'soy-slot absolute top-0 left-0 z-(--soy-sider-z-index) h-full',
              mobile
                ? collapsed
                  ? 'w-0 overflow-hidden'
                  : 'w-(--soy-sider-width)'
                : 'w-(--soy-side)',
              !mobile && !headerGap && 'pt-(--soy-header-height)',
              !mobile && s.footer.visible && !footerGap && 'pb-(--soy-footer-height)',
            )}
          >
            {sider}
          </aside>
        )}
        {visible && mobile && !collapsed && (
          <button
            className="absolute inset-0 z-[98] bg-black/20"
            aria-label="关闭导航"
            onClick={onMask}
          />
        )}
        <main
          data-scroll-container={!wrapper ? s.layout.scrollMode : undefined}
          {...(!wrapper ? scroll : {})}
          className={cn(
            'flex grow flex-col transition-[padding] duration-300',
            !wrapper && 'overflow-y-auto',
            gap && 'pl-(--soy-side)',
          )}
        >
          {children}
        </main>
        {s.footer.visible && !fullContent && (
          <>
            <footer
              className={cn(
                'soy-slot z-[95] h-(--soy-footer-height)',
                footerGap && 'pl-(--soy-side)',
                s.footer.fixed && 'absolute bottom-0 left-0 w-full',
              )}
            >
              {footer}
            </footer>
            {s.footer.fixed && <div aria-hidden className="h-(--soy-footer-height) shrink-0" />}
          </>
        )}
      </div>
    </div>
  )
}
