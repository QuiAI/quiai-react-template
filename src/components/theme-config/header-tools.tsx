import React, { useEffect, useState, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Menu } from '@base-ui/react/menu'
import { Languages, Maximize, Minimize, Search, Sun, Moon, X, MonitorCog } from 'lucide-react'
import { toast } from 'sonner'
import { useThemeConfig, useDarkMode } from './preferences'
import { switchScheme } from './theme-transition'
import { menuLeaves, menuPath, type ThemePage } from './navigation'
import { UserAvatar } from './user-avatar'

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
        <Dialog.Root
          open={search}
          onOpenChange={(v) => {
            setSearch(v)
            setQ('')
            setSelected(0)
          }}
        >
          <Dialog.Trigger className="soy-tool" aria-label={text} title={text}>
            <Search />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-[9998] bg-black/30" />
            <Dialog.Popup
              aria-describedby={undefined}
              className="fixed top-[16vh] left-1/2 z-[9999] w-[540px] max-w-[92vw] -translate-x-1/2 rounded-lg bg-card p-4 shadow-xl"
            >
              <Dialog.Title className="sr-only">{text}</Dialog.Title>
              <div className="flex items-center gap-3 border-b pb-3">
                <Search size={18} />
                <input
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
                <Dialog.Close aria-label={zh ? '关闭' : 'Close'}>
                  <X size={16} />
                </Dialog.Close>
              </div>
              <div className="max-h-[50vh] overflow-y-auto">
                {matches.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => select(item.id)}
                    className={`mt-2 flex w-full items-center gap-2 rounded-md p-3 hover:bg-primary/10 hover:text-primary [&_svg]:size-4 ${index === selected ? 'bg-primary/10 text-primary' : ''}`}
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
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {!mobile && (
        <button aria-label={screen} title={screen} className="soy-tool" onClick={fullscreen}>
          <Screen />
        </button>
      )}
      {header.multilingual.visible && (
        <Menu.Root>
          <Menu.Trigger
            className="soy-tool"
            aria-label={zh ? '切换语言' : 'Language'}
            title={zh ? '切换语言' : 'Language'}
          >
            <Languages />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner className="isolate z-[9900] outline-none" sideOffset={4}>
              <Menu.Popup className="z-[9900] rounded-md bg-card p-1 shadow-lg">
                {(['zh', 'en'] as const).map((id) => (
                  <Menu.Item
                    key={id}
                    className="cursor-pointer rounded px-4 py-2 outline-none aria-current:text-primary data-[highlighted]:bg-accent"
                    aria-current={locale === id}
                    onClick={() => useThemeConfig.setState({ locale: id })}
                  >
                    {id === 'zh' ? '简体中文' : 'English'}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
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
