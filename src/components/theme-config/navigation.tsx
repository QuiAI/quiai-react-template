import React, { useState, type ReactNode } from 'react'
import {
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Palette,
  Pin,
  PinOff,
} from 'lucide-react'

import logo from './icons/logo.png'
import { cn } from '@/sdk/cn'
import { useThemeConfig } from './preferences'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuContent,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu'

export interface ThemePage {
  id: string
  label: string
  icon?: ReactNode
  children?: readonly ThemePage[]
}

export function menuPath(pages: readonly ThemePage[], id: string): ThemePage[] {
  for (const item of pages) {
    if (item.id === id) return [item]
    const children = item.children && menuPath(item.children, id)
    if (children?.length) return [item, ...children]
  }
  return []
}

export function menuLeaves(pages: readonly ThemePage[]): ThemePage[] {
  return pages.flatMap((page) => (page.children?.length ? menuLeaves(page.children) : [page]))
}

interface NavProps {
  pages: readonly ThemePage[]
  title: string
  active: string
  go: (id: string) => void
  root?: ThemePage
  second?: ThemePage
  selectRoot: (item: ThemePage) => void
  selectSecond: (item: ThemePage) => void
  mobile: boolean
}

export function Brand({
  title,
  pages,
  go,
  small = false,
  top = false,
}: NavProps & { small?: boolean; top?: boolean }) {
  const width = useThemeConfig((state) => state.settings.sider.width)
  const home = menuLeaves(pages)[0]
  return (
    <button
      type="button"
      onClick={() => home && go(home.id)}
      aria-label={title}
      className="flex h-(--soy-header-height) shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-semibold tracking-tight text-foreground"
      style={{ width: top ? width : '100%' }}
    >
      <img src={logo} alt="" className="size-7 shrink-0 rounded-md object-cover" />
      {!small && <span className="text-base">{title}</span>}
    </button>
  )
}

function PopupItems({ pages, active, go }: Pick<NavProps, 'pages' | 'active' | 'go'>) {
  return pages.map((item) =>
    item.children?.length ? (
      <DropdownMenuSub key={item.id}>
        <DropdownMenuSubTrigger
          showIndicator={false}
          className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent [&_svg]:size-4"
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          <ChevronRight />
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          unstyled
          positionerClassName="isolate z-[9900] outline-none"
          side="right"
          align="start"
          alignOffset={-3}
          className="z-[9900] min-w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <PopupItems pages={item.children} active={active} go={go} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    ) : (
      <DropdownMenuItem
        key={item.id}
        onClick={() => go(item.id)}
        className={cn(
          'flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent [&_svg]:size-4',
          item.id === active && 'text-primary',
        )}
      >
        {item.icon}
        {item.label}
      </DropdownMenuItem>
    ),
  )
}

export function Breadcrumbs({ active, pages, go }: NavProps) {
  const { showIcon } = useThemeConfig((state) => state.settings.header.breadcrumb)
  const trail = menuPath(pages, active)
  return (
    <nav
      aria-label="面包屑"
      className="flex items-center gap-3 overflow-hidden px-3 whitespace-nowrap text-foreground [&_svg]:size-4"
    >
      {trail.map((item, index) => (
        <span key={item.id} className="inline-flex min-w-0 items-center gap-2">
          {index > 0 && <span className="text-muted-foreground">/</span>}
          {item.children?.length ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 hover:text-primary">
                {showIcon && item.icon}
                <span className="truncate">{item.label}</span>
                <ChevronDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                unstyled
                positionerClassName="isolate z-[9900] outline-none"
                sideOffset={4}
                className="z-[9900] min-w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
              >
                <PopupItems pages={item.children} active={active} go={go} />
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span aria-current="page" className="inline-flex items-center gap-1">
              {showIcon && item.icon}
              <span className="truncate">{item.label}</span>
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}

function MenuItems({
  pages,
  active,
  go,
  compact = false,
  top = false,
  level = 0,
}: Pick<NavProps, 'pages' | 'active' | 'go'> & {
  compact?: boolean
  top?: boolean
  level?: number
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  return pages.map((item) => {
    const group = Boolean(item.children?.length)
    const selected = menuPath([item], active).length > 0
    const open = expanded[item.id] ?? selected
    const row = cn(
      'flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap hover:text-primary [&_svg]:size-5',
      top ? 'h-full px-4' : 'menu-row relative mt-1.5 h-[42px] w-full pr-3',
      compact ? 'justify-center pl-0 pr-0' : !top && 'px-[18px]',
      selected && 'text-primary',
      item.id === active && !top && 'menu-selected',
    )
    const label = (
      <>
        {item.icon ?? (compact ? item.label.slice(0, 1) : null)}
        {!compact && <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>}
      </>
    )
    if (group && (compact || top))
      return (
        <DropdownMenu key={item.id}>
          <DropdownMenuTrigger
            className={row}
            aria-label={item.label}
            title={compact ? item.label : undefined}
          >
            {label}
            {top && <ChevronDown className="size-4!" />}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            unstyled
            positionerClassName="isolate z-[9900] outline-none"
            side={top ? 'bottom' : 'right'}
            align="start"
            sideOffset={6}
            className="z-[9900] min-w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
          >
            <PopupItems pages={item.children!} active={active} go={go} />
          </DropdownMenuContent>
        </DropdownMenu>
      )
    return (
      <div key={item.id} className={cn(top && 'h-full')}>
        <button
          type="button"
          aria-label={item.label}
          title={compact ? item.label : undefined}
          aria-current={item.id === active ? 'page' : undefined}
          aria-expanded={group ? open : undefined}
          className={row}
          style={!compact && !top ? { paddingLeft: 18 + level * 16 } : undefined}
          onClick={() =>
            group ? setExpanded((previous) => ({ ...previous, [item.id]: !open })) : go(item.id)
          }
        >
          {label}
          {group && <ChevronDown className={cn('ml-auto size-4!', !open && '-rotate-90')} />}
        </button>
        {group && open && (
          <MenuItems pages={item.children!} active={active} go={go} level={level + 1} />
        )}
      </div>
    )
  })
}

function LevelItems({
  pages,
  selected,
  onSelect,
  top = false,
  compact = false,
}: {
  pages: readonly ThemePage[]
  selected?: string
  onSelect: (item: ThemePage) => void
  top?: boolean
  compact?: boolean
}) {
  return pages.map((item) => (
    <button
      key={item.id}
      type="button"
      aria-label={item.label}
      title={compact ? item.label : undefined}
      aria-current={item.id === selected ? 'true' : undefined}
      className={cn(
        'flex shrink-0 items-center gap-1 whitespace-nowrap hover:text-primary [&_svg]:size-5',
        top ? 'h-full px-4' : 'mx-1 flex-col justify-center rounded-sm py-3 text-xs',
        item.id === selected && 'bg-accent font-medium text-foreground',
      )}
      onClick={() => onSelect(item)}
    >
      {item.icon ?? <Palette />}
      {!compact && <span className="max-w-full truncate">{item.label}</span>}
    </button>
  ))
}

export function TopMenu(props: NavProps) {
  const mode = useThemeConfig((state) => state.settings.layout.mode)
  const rootFirst = mode.endsWith('header-first')
  const pages = mode === 'top-hybrid-sidebar-first' ? (props.root?.children ?? []) : props.pages
  return (
    <nav
      aria-label="顶部菜单"
      className="flex h-full min-w-0 flex-1 overflow-auto [scrollbar-width:none]"
    >
      <div className="flex min-w-full shrink-0 items-center">
        {rootFirst ? (
          <LevelItems pages={pages} selected={props.root?.id} onSelect={props.selectRoot} top />
        ) : (
          <MenuItems pages={pages} active={props.active} go={props.go} top />
        )}
      </div>
    </nav>
  )
}

function MixedSidebar(props: NavProps) {
  const {
    collapsed,
    toggle,
    pinMenu,
    settings: { sider, layout },
  } = useThemeConfig()
  const [openFor, setOpenFor] = useState<string>()
  const sideFirst = layout.mode === 'top-hybrid-sidebar-first'
  const headerFirst = layout.mode === 'vertical-hybrid-header-first'
  const current = headerFirst ? props.second : props.root
  const levels = headerFirst ? (props.root?.children ?? []) : props.pages
  const children = sideFirst ? [] : (current?.children ?? [])
  const visible = Boolean(children.length && (pinMenu || openFor === current?.id))
  const PinIcon = pinMenu ? PinOff : Pin
  const Collapse = collapsed ? ChevronsRight : ChevronsLeft
  const select = (item: ThemePage) => {
    if (headerFirst) props.selectSecond(item)
    else props.selectRoot(item)
    setOpenFor(item.children?.length ? item.id : undefined)
  }
  return (
    <fieldset
      className="m-0 flex h-full min-w-0 border-0 p-0"
      onMouseLeave={() => setOpenFor(undefined)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpenFor(undefined)
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {!sideFirst && <Brand {...props} small />}
        <div className="menu-scroll flex min-h-0 flex-1 flex-col overflow-auto">
          <LevelItems pages={levels} selected={current?.id} onSelect={select} compact={collapsed} />
        </div>
        <button
          className="mt-auto grid h-9 place-items-center hover:text-primary"
          aria-label={collapsed ? '展开侧栏' : '折叠侧栏'}
          onClick={toggle}
        >
          <Collapse size={16} />
        </button>
      </div>
      {!sideFirst && children.length > 0 && (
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
              <h2 className="truncate text-sm font-semibold tracking-tight text-foreground">
                {current?.label}
              </h2>
              <button
                aria-label={pinMenu ? '取消固定' : '固定菜单'}
                onClick={() => useThemeConfig.setState({ pinMenu: !pinMenu })}
              >
                <PinIcon size={16} />
              </button>
            </div>
            <MenuItems pages={children} active={props.active} go={props.go} />
          </div>
        </div>
      )}
    </fieldset>
  )
}

export function SideMenu(props: NavProps) {
  const {
    settings: { layout, sider },
    collapsed,
  } = useThemeConfig()
  const mixed =
    !props.mobile &&
    ['vertical-mix', 'vertical-hybrid-header-first', 'top-hybrid-sidebar-first'].includes(
      layout.mode,
    )
  const pages =
    !props.mobile && layout.mode === 'top-hybrid-header-first'
      ? (props.root?.children ?? [])
      : props.pages
  return (
    <div
      className="soy-side flex h-full flex-col"
      data-inverted={sider.inverted && (props.mobile || layout.mode.startsWith('vertical'))}
    >
      {mixed ? (
        <MixedSidebar {...props} />
      ) : (
        <>
          {(layout.mode === 'vertical' || props.mobile) && (
            <Brand {...props} small={!props.mobile && collapsed} />
          )}
          <nav aria-label="侧栏菜单" className="menu-scroll min-h-0 flex-1 overflow-auto">
            <MenuItems
              pages={pages}
              active={props.active}
              go={props.go}
              compact={!props.mobile && collapsed}
            />
          </nav>
        </>
      )}
    </div>
  )
}
