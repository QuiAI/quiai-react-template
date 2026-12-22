import React, { useEffect, useRef, useState, type ReactNode } from 'react'
import RefreshUrl from '../icons/mdi-refresh.svg'
import ArrowLeftToLineUrl from '../icons/mdi-format-horizontal-align-left.svg'
import ArrowRightToLineUrl from '../icons/mdi-format-horizontal-align-right.svg'
import { Maximize } from 'lucide-react'
import MinusUrl from '../icons/ant-design-line-outlined.svg'
import MoveHorizontalUrl from '../icons/ant-design-column-width-outlined.svg'
import RotateCwUrl from '../icons/ant-design-reload-outlined.svg'
import XUrl from '../icons/ant-design-close-outlined.svg'
import { ContextMenu } from '@base-ui/react/context-menu'
import { Tooltip } from '@base-ui/react/tooltip'
import { Loading } from '@/components/loading'
import { cn } from '@/sdk/cn'
import { useThemeConfig } from '../preferences'
import './page-tabs.css'
import { maskIcon } from '../mask-icon'

const Refresh = maskIcon(RefreshUrl)
const ArrowLeftToLine = maskIcon(ArrowLeftToLineUrl)
const ArrowRightToLine = maskIcon(ArrowRightToLineUrl)
const Minus = maskIcon(MinusUrl)
const MoveHorizontal = maskIcon(MoveHorizontalUrl)
const RotateCw = maskIcon(RotateCwUrl)
const X = maskIcon(XUrl)

interface PageTab {
  id: string
  label: string
  icon?: ReactNode
  pinned?: boolean
}

interface PageTabsProps {
  tabs: PageTab[]
  active: string
  onSelect: (id: string) => void
  onChange: (tabs: PageTab[]) => void
  onRefresh?: (id: string) => void
  onFullscreen?: (id: string) => void
  className?: string
}

const text = {
  pages: '已打开页面',
  fullscreen: '内容全屏',
  reload: '重新加载',
  close: '关闭',
  other: '关闭其他',
  left: '关闭左侧',
  right: '关闭右侧',
  all: '关闭所有',
}
function useTabScroll(active: string) {
  const viewport = useRef<HTMLElement>(null)

  useEffect(() => {
    const list = viewport.current
    const tab = Array.from(list?.querySelectorAll<HTMLElement>('[data-page-tab]') ?? []).find(
      (item) => item.dataset.tabId === active,
    )
    if (!list || !tab) return undefined

    let timer = 0
    let frame = 0
    function cancel() {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }

    // GlobalTab.handleScroll + BetterScroll's default easeOutQuart.
    const center = () => {
      cancel()
      timer = window.setTimeout(() => {
        const rect = tab.getBoundingClientRect()
        const start = list.scrollLeft
        const delta =
          rect.left + rect.width / 2 - list.getBoundingClientRect().left - list.clientWidth / 2
        const target = Math.max(0, Math.min(start + delta, list.scrollWidth - list.clientWidth))
        if (Math.abs(target - start) < 1) return
        const started = performance.now()
        const step = (now: number) => {
          const progress = Math.min(1, Math.max(0, now - started) / 300)
          list.scrollLeft = start + (target - start) * (1 - (1 - progress) ** 4)
          if (progress < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
      }, 50)
    }

    const observer = new ResizeObserver(center)
    observer.observe(list)
    observer.observe(tab)
    if (tab.parentElement) observer.observe(tab.parentElement)
    list.addEventListener('pointerdown', cancel)
    list.addEventListener('wheel', cancel)
    return () => {
      cancel()
      observer.disconnect()
      list.removeEventListener('pointerdown', cancel)
      list.removeEventListener('wheel', cancel)
    }
  }, [active])

  useEffect(() => {
    const list = viewport.current
    if (!list) return undefined
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.deltaX || event.shiftKey || !event.deltaY) return
      const before = list.scrollLeft
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? list.clientWidth : 1
      list.scrollLeft += event.deltaY * unit
      if (before !== list.scrollLeft) event.preventDefault()
    }
    list.addEventListener('wheel', wheel, { passive: false })
    return () => list.removeEventListener('wheel', wheel)
  }, [])

  return { viewport }
}

function ReloadButton({ label, onReload }: { label: string; onReload: () => void }) {
  const [loading, setLoading] = useState(false)
  const timeout = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timeout.current), [])

  function reload() {
    setLoading(true)
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setLoading(false), 1000)
    onReload()
  }

  return (
    <Tooltip.Provider delay={100}>
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
            <button
              type="button"
              aria-label={label}
              aria-busy={loading}
              className="page-tabs-reload flex h-9 w-11 rounded-md shrink-0 items-center justify-center"
              onClick={reload}
            >
              {loading ? <Loading iconOnly className="size-5" /> : <Refresh className="size-5" />}
            </button>
          }
        />
        <Tooltip.Portal>
          <Tooltip.Positioner
            className="isolate z-[120] outline-none"
            side="bottom"
            align="end"
            sideOffset={8}
          >
            <Tooltip.Popup className="page-tabs-tooltip">
              {label}
              <Tooltip.Arrow className="page-tabs-tooltip-arrow" />
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}

export function PageTabs({
  tabs,
  active,
  onSelect,
  onChange,
  onRefresh,
  onFullscreen,
  className,
}: PageTabsProps) {
  const {
    tab: { mode: tabStyle, height: tabHeight, closeTabByMiddleClick },
  } = useThemeConfig((state) => state.settings)
  const { viewport } = useTabScroll(active)
  const drag = useRef({ x: 0, left: 0, moved: false, pressed: false })

  function close(matches: (index: number) => boolean) {
    const next = tabs.filter((tab, index) => tab.pinned || !matches(index))
    if (next.length === tabs.length) return
    if (!next.some((tab) => tab.id === active)) onSelect(next.at(-1)?.id ?? '')
    onChange(next)
  }

  return (
    <div
      className={cn('page-tabs flex w-full min-w-0 items-center px-4 transition-all', className)}
      style={{ height: tabHeight }}
      data-tab-mode={tabStyle}
    >
      <nav
        ref={viewport}
        aria-label={text.pages}
        className="page-tabs-viewport h-full min-w-0 flex-1 overflow-x-auto overflow-y-hidden select-none"
        onPointerDown={(event) => {
          drag.current = {
            x: event.clientX,
            left: event.currentTarget.scrollLeft,
            moved: false,
            pressed: true,
          }
        }}
        onPointerMove={(event) => {
          const list = event.currentTarget
          if (
            !drag.current.pressed ||
            event.pointerType !== 'mouse' ||
            event.buttons !== 1 ||
            list.scrollWidth <= list.clientWidth
          )
            return
          const distance = drag.current.x - event.clientX
          if (!drag.current.moved && Math.abs(distance) < 5) return
          list.setPointerCapture(event.pointerId)
          drag.current.moved = true
          list.scrollLeft = drag.current.left + distance
        }}
        onPointerUp={() => {
          drag.current.pressed = false
        }}
        onPointerCancel={() => {
          drag.current.pressed = false
        }}
        onClickCapture={(event) => {
          if (drag.current.moved && event.detail) event.stopPropagation()
        }}
      >
        <div
          className={cn(
            'flex h-full w-max pr-[18px]',
            tabStyle !== 'button' ? 'items-end' : 'items-center gap-3',
          )}
        >
          {tabs.map((tab, index) => {
            const current = tab.id === active
            const closeCurrent = () => close((i) => i === index)
            const actions = [
              {
                label: text.fullscreen,
                icon: Maximize,
                run: onFullscreen && (() => onFullscreen(tab.id)),
              },
              {
                label: text.reload,
                icon: RotateCw,
                disabled: !current,
                run: onRefresh && (() => onRefresh(tab.id)),
              },
              { label: text.close, icon: X, disabled: tab.pinned, run: closeCurrent },
              { label: text.other, icon: MoveHorizontal, run: () => close((i) => i !== index) },
              { label: text.left, icon: ArrowLeftToLine, run: () => close((i) => i < index) },
              { label: text.right, icon: ArrowRightToLine, run: () => close((i) => i > index) },
              { label: text.all, icon: Minus, run: () => close(() => true) },
            ]
            return (
              <ContextMenu.Root key={tab.id}>
                <ContextMenu.Trigger
                  render={
                    <div
                      onMouseDown={(event) => {
                        if (event.button === 1 && closeTabByMiddleClick) event.preventDefault()
                      }}
                      onMouseUp={(event) => {
                        if (event.button === 1 && closeTabByMiddleClick && !tab.pinned) {
                          event.preventDefault()
                          closeCurrent()
                        }
                      }}
                      data-page-tab
                      data-tab-id={tab.id}
                      data-active={current}
                      className="page-tab relative inline-flex shrink-0 items-center justify-center whitespace-nowrap"
                    >
                      <button
                        type="button"
                        className="page-tab-label inline-flex items-center [&_svg]:size-4"
                        aria-current={current ? 'page' : undefined}
                        onClick={() => {
                          if (!current) onSelect(tab.id)
                        }}
                      >
                        {tab.icon}
                        {tab.label}
                      </button>
                      {!tab.pinned && (
                        <button
                          type="button"
                          className="page-tab-close relative inline-flex size-4 items-center justify-center rounded-full"
                          aria-label={`关闭${tab.label}`}
                          onClick={closeCurrent}
                        />
                      )}
                    </div>
                  }
                />
                <ContextMenu.Portal>
                  <ContextMenu.Positioner
                    className="isolate z-[120] outline-none"
                    collisionPadding={4}
                    side="right"
                    align="start"
                    alignOffset={4}
                  >
                    <ContextMenu.Popup className="page-tabs-menu z-[120] p-1 text-sm data-closed:animate-out data-closed:fade-out data-open:animate-in data-open:fade-in data-open:zoom-in-90">
                      {actions.map(
                        ({ label, icon: Icon, run, disabled }) =>
                          run && (
                            <ContextMenu.Item
                              key={label}
                              disabled={disabled}
                              onClick={run}
                              className="flex h-[34px] items-center gap-[10px] rounded-[3px] pr-[28px] pl-1.5 outline-none transition-colors duration-300 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
                            >
                              <Icon className="size-4" />
                              {label}
                            </ContextMenu.Item>
                          ),
                      )}
                    </ContextMenu.Popup>
                  </ContextMenu.Positioner>
                </ContextMenu.Portal>
              </ContextMenu.Root>
            )
          })}
        </div>
      </nav>
      {onRefresh && active && (
        <ReloadButton label={text.reload} onReload={() => onRefresh(active)} />
      )}
      {onFullscreen && (
        <button
          type="button"
          className="soy-tool"
          aria-label={text.fullscreen}
          title={text.fullscreen}
          onClick={() => onFullscreen(active)}
        >
          <Maximize />
        </button>
      )}
    </div>
  )
}
