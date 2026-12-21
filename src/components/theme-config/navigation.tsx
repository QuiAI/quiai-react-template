import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronsLeft, ChevronsRight, Palette, Pin, PinOff } from 'lucide-react'
import logo from './icons/logo.svg'
import { cn } from '@/sdk/cn'
import { useThemeConfig } from './preferences'

export interface ThemePage {
  id: string
  label: string
  icon?: ReactNode
}

interface NavProps {
  pages: readonly ThemePage[]
  title: string
  groupLabel?: string
  active: string
  go: (id: string) => void
}

export function Brand({
  title,
  pages,
  go,
  small = false,
  top = false,
}: NavProps & { small?: boolean; top?: boolean }) {
  const width = useThemeConfig((state) => state.settings.sider.width)
  return (
    <button
      type="button"
      onClick={() => {
        if (pages[0]) go(pages[0].id)
      }}
      aria-label={title}
      className="flex h-(--soy-header-height) shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-bold text-primary"
      style={{ width: top ? width : '100%' }}
    >
      <img src={logo} alt="" className="size-8 shrink-0" />
      {!small && <span className="text-base">{title}</span>}
    </button>
  )
}

export function Breadcrumbs({ active, pages, groupLabel }: NavProps) {
  const { showIcon } = useThemeConfig((s) => s.settings.header.breadcrumb)
  const current = pages.find((item) => item.id === active)
  return (
    <nav
      aria-label="面包屑"
      className="flex items-center gap-3 px-3 whitespace-nowrap text-foreground [&_svg]:size-4"
    >
      {groupLabel && (
        <>
          <span className="inline-flex items-center gap-1">
            {showIcon && <Palette />}
            {groupLabel}
          </span>
          /
        </>
      )}
      <span className="inline-flex items-center gap-1 text-current">
        {showIcon && current?.icon}
        {current?.label}
      </span>
    </nav>
  )
}
function MenuItems({
  pages,
  active,
  go,
  compact = false,
  top = false,
  nested = false,
}: NavProps & { compact?: boolean; top?: boolean; nested?: boolean }) {
  return pages.map((item) => (
    <button
      key={item.id}
      aria-label={item.label}
      title={compact ? item.label : undefined}
      aria-current={item.id === active ? 'page' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-2 whitespace-nowrap hover:text-primary [&_svg]:size-5',
        top ? 'h-full px-4' : 'menu-row relative mt-1.5 h-[42px] w-full',
        compact ? 'justify-center' : !top && (nested ? 'pl-9' : 'px-[18px]'),
        item.id === active && 'text-primary',
        item.id === active && !top && 'menu-selected',
      )}
      onClick={() => go(item.id)}
    >
      {item.icon}
      {!compact && item.label}
    </button>
  ))
}
export function TopMenu(props: NavProps) {
  const { layout, sider } = useThemeConfig((s) => s.settings)
  const headerFirst = layout.mode.endsWith('header-first')
  if (headerFirst && props.groupLabel) {
    return (
      <nav aria-label="顶部菜单" className="flex h-full min-w-0 flex-1 items-center">
        <button
          className="flex h-full items-center gap-2 px-4 text-primary"
          onClick={() => {
            if (sider.autoSelectFirstMenu && props.pages[0]) props.go(props.pages[0].id)
            else useThemeConfig.setState({ collapsed: false })
          }}
        >
          <Palette size={18} />
          {props.groupLabel}
        </button>
      </nav>
    )
  }
  return (
    <nav
      aria-label="顶部菜单"
      className="flex h-full min-w-0 flex-1 overflow-auto [scrollbar-width:none]"
    >
      <div className="flex min-w-full shrink-0 items-center">
        <MenuItems {...props} top />
      </div>
    </nav>
  )
}
function MixedSidebar(props: NavProps) {
  const {
    collapsed,
    toggle,
    pinMenu,
    settings: { sider },
  } = useThemeConfig()
  const [open, setOpen] = useState(false)
  const mode = useThemeConfig((s) => s.settings.layout.mode)
  const sideFirst = mode === 'top-hybrid-sidebar-first'
  const visible = pinMenu || open
  const PinIcon = pinMenu ? PinOff : Pin
  const Collapse = collapsed ? ChevronsRight : ChevronsLeft
  return (
    <div
      role="group"
      className="flex h-full"
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {!sideFirst && <Brand {...props} small />}
        {!props.groupLabel ? (
          <MenuItems {...props} compact />
        ) : (
          <button
            className="mx-1 flex flex-col items-center gap-1 rounded-[2px] bg-primary/10 py-3 text-xs text-primary"
            aria-label={props.groupLabel}
            aria-expanded={visible}
            onClick={() => {
              if (mode.includes('hybrid') && sider.autoSelectFirstMenu && props.pages[0])
                props.go(props.pages[0].id)
              if (!sideFirst) setOpen(!open)
            }}
          >
            <Palette size={collapsed ? 16 : 20} />
            {!collapsed && props.groupLabel}
          </button>
        )}
        <button
          className="mt-auto grid h-9 place-items-center hover:text-primary"
          aria-label={collapsed ? '展开侧栏' : '折叠侧栏'}
          onClick={toggle}
        >
          <Collapse size={16} />
        </button>
      </div>
      {!sideFirst && props.groupLabel && (
        <div
          className="relative h-full shrink-0 transition-[width] duration-300"
          style={{ width: pinMenu ? sider.mixChildMenuWidth : 0 }}
        >
          <div
            inert={!visible}
            className="soy-side absolute top-0 left-0 h-full overflow-hidden whitespace-nowrap"
            data-inverted={sider.inverted}
            style={{ width: visible ? sider.mixChildMenuWidth : 0 }}
          >
            <div className="flex h-(--soy-header-height) items-center justify-between px-3">
              <h2 className="text-base font-bold text-primary">{props.title}</h2>
              <button
                aria-label={pinMenu ? '取消固定' : '固定菜单'}
                onClick={() => useThemeConfig.setState({ pinMenu: !pinMenu })}
              >
                <PinIcon size={16} />
              </button>
            </div>
            <MenuItems {...props} />
          </div>
        </div>
      )}
    </div>
  )
}
export function SideMenu(props: NavProps) {
  const {
    settings: { layout, sider },
    collapsed,
  } = useThemeConfig()
  const [expanded, setExpanded] = useState(true)
  return (
    <div
      className="soy-side flex h-full flex-col"
      data-inverted={sider.inverted && layout.mode.startsWith('vertical')}
    >
      {['vertical-mix', 'vertical-hybrid-header-first', 'top-hybrid-sidebar-first'].includes(
        layout.mode,
      ) ? (
        <MixedSidebar {...props} />
      ) : (
        <>
          {layout.mode === 'vertical' && <Brand {...props} small={collapsed} />}
          <nav aria-label="侧栏菜单" className="menu-scroll min-h-0 flex-1 overflow-auto">
            {props.groupLabel && layout.mode === 'vertical' && !collapsed && (
              <button
                className="menu-row relative mt-1.5 flex h-[42px] w-full items-center gap-2 px-[18px] text-primary"
                onClick={() => setExpanded(!expanded)}
                aria-expanded={expanded}
              >
                <Palette size={20} />
                {props.groupLabel}
                <ChevronDown className={cn('ml-auto size-4', expanded && 'rotate-180')} />
              </button>
            )}
            {(expanded || collapsed || layout.mode !== 'vertical') && (
              <MenuItems
                {...props}
                compact={collapsed}
                nested={Boolean(props.groupLabel) && layout.mode === 'vertical'}
              />
            )}
          </nav>
        </>
      )}
    </div>
  )
}
