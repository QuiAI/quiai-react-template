import React, { useEffect, useState, type ReactNode } from 'react'

import { Languages, Maximize, Minimize, Search, Sun, Moon, X, MonitorCog } from 'lucide-react'
import { toast } from 'sonner'
import { useThemeConfig, useDarkMode } from './preferences'
import { switchScheme } from './theme-transition'
import { menuLeaves, menuPath, type ThemePage } from './navigation'
import { UserAvatar } from './user-avatar'
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogTitle,
  DialogContent,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'

interface ToolsProps {
  pages: readonly ThemePage[]
  go: (path: string) => void
  mobile: boolean
  children: ReactNode
  userName?: string
  onLogin?: () => void
  onLogout?: () => void
  onUserCenter?: () => void
}
export function HeaderTools({
  pages,
  go,
  mobile,
  children,
  userName,
  onLogin,
  onLogout,
  onUserCenter,
}: ToolsProps) {
  const {
    locale,
    settings: { header, themeScheme },
  } = useThemeConfig()
  const dark = useDarkMode()
  const [full, setFull] = useState(false)
  const [search, setSearch] = useState(false)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState(0)
  const zh = locale === 'zh'
  const text = zh ? '全局搜索' : 'Search'
  const matches = menuLeaves(pages).filter((item) =>
    menuPath(pages, item.id).some((parent) =>
      parent.label.toLowerCase().includes(q.trim().toLowerCase()),
    ),
  )
  const screen = full ? (zh ? '退出全屏' : 'Exit fullscreen') : zh ? '全屏' : 'Fullscreen'
  const Screen = full ? Minimize : Maximize
  const Mode = themeScheme === 'auto' ? MonitorCog : dark ? Moon : Sun
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement))
    const key = (e: KeyboardEvent) => {
      if (header.globalSearch.visible && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(true)
      }
    }
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('keydown', key)
    }
  }, [header.globalSearch.visible])
  function select(id: string) {
    setSearch(false)
    setQ('')
    setSelected(0)
    go(id)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast.error(zh ? '无法切换全屏' : 'Fullscreen unavailable', {
        position: 'top-center',
        id: 'theme-config',
        duration: 1700,
      })
    }
  }
  return (
    <div className="ml-auto flex h-full shrink-0 items-center">
      {header.globalSearch.visible && (
        <Dialog
          open={search}
          onOpenChange={(v) => {
            setSearch(v)
            setQ('')
            setSelected(0)
          }}
        >
          <DialogTrigger className="soy-tool" aria-label={text} title={text}>
            <Search />
          </DialogTrigger>
          <DialogContent
            unstyled
            aria-describedby={undefined}
            className="fixed top-[16vh] left-1/2 z-[9999] w-[540px] max-w-[92vw] -translate-x-1/2 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg"
            overlayClassName="fixed inset-0 z-[9998] bg-black/30"
            showCloseButton={false}
          >
            <DialogTitle className="sr-only">{text}</DialogTitle>
            <div className="flex items-center gap-3 border-b pb-3">
              <Search size={18} />
              <Input
                unstyled
                aria-label={text}
                placeholder={text}
                className="min-w-0 flex-1 outline-none!"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setSelected(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matches[selected]) select(matches[selected].id)
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setSelected((index) => Math.min(index + 1, Math.max(0, matches.length - 1)))
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setSelected((index) => Math.max(0, index - 1))
                  }
                }}
              />
              <DialogClose aria-label={zh ? '关闭' : 'Close'}>
                <X size={16} />
              </DialogClose>
            </div>
            <div className="max-h-[50vh] overflow-y-auto">
              {matches.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => select(item.id)}
                  className={`mt-2 flex w-full items-center gap-2 rounded-md p-2.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground [&_svg]:size-4 ${index === selected ? 'bg-accent text-accent-foreground' : ''}`}
                >
                  {item.icon}
                  {menuPath(pages, item.id)
                    .map((parent) => parent.label)
                    .join(' / ')}
                </button>
              ))}
            </div>
            {!matches.length && (
              <p className="py-5 text-center text-muted-foreground">
                {zh ? '暂无搜索结果' : 'No results'}
              </p>
            )}
          </DialogContent>
        </Dialog>
      )}
      {!mobile && (
        <button aria-label={screen} title={screen} className="soy-tool" onClick={fullscreen}>
          <Screen />
        </button>
      )}
      {header.multilingual.visible && (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="soy-tool"
            aria-label={zh ? '切换语言' : 'Language'}
            title={zh ? '切换语言' : 'Language'}
          >
            <Languages />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            unstyled
            positionerClassName="isolate z-[9900] outline-none"
            sideOffset={4}
            className="z-[9900] rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
          >
            {(['zh', 'en'] as const).map((id) => (
              <DropdownMenuItem
                key={id}
                className="cursor-pointer rounded px-4 py-2 outline-none aria-current:text-primary data-[highlighted]:bg-accent"
                aria-current={locale === id}
                onClick={() => useThemeConfig.setState({ locale: id })}
              >
                {id === 'zh' ? '简体中文' : 'English'}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <button
        className="soy-tool"
        aria-label={zh ? '主题模式' : 'Theme mode'}
        title={zh ? '切换主题' : 'Switch theme'}
        onClick={(event) =>
          switchScheme(
            dark ? 'light' : 'dark',
            event.detail ? { x: event.clientX, y: event.clientY } : undefined,
          )
        }
      >
        <Mode />
      </button>
      {children}
      <UserAvatar
        userName={userName}
        mobile={mobile}
        onLogin={onLogin}
        onLogout={onLogout}
        onUserCenter={onUserCenter}
      />
    </div>
  )
}
