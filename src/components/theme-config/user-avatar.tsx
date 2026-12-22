import React, { useRef, useState } from 'react'
import { AlertDialog, Dialog, DropdownMenu } from 'radix-ui'
import { CircleUserRound, LogOut } from 'lucide-react'
import { useThemeConfig } from './preferences'
import avatarUrl from './icons/avatar.svg'

interface UserAvatarProps {
  userName?: string
  mobile: boolean
  onLogin?: () => void
  onLogout?: () => void
  onUserCenter?: () => void
}

export function UserAvatar({ userName, mobile, onLogin, onLogout, onUserCenter }: UserAvatarProps) {
  const zh = useThemeConfig((state) => state.locale === 'zh')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const selection = useRef<'profile' | 'logout' | null>(null)

  if (!userName) {
    return onLogin ? (
      <button type="button" className="soy-tool w-auto! px-3" onClick={onLogin}>
        {zh ? '登录 / 注册' : 'Login / Register'}
      </button>
    ) : null
  }

  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          ref={trigger}
          type="button"
          aria-label={zh ? `${userName} 的账户菜单` : `${userName}'s account menu`}
          className="soy-tool ml-2 flex! w-auto! max-w-44 items-center gap-2 px-2 text-base font-medium"
        >
          <img src={avatarUrl} alt="" className="size-8 shrink-0 rounded-full" />
          {!mobile && <span className="truncate">{userName}</span>}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="bottom"
            align="center"
            sideOffset={4}
            collisionPadding={8}
            onCloseAutoFocus={(event) => {
              const action = selection.current
              if (action) {
                event.preventDefault()
                selection.current = null
                if (action === 'logout') setConfirmOpen(true)
                else if (onUserCenter) onUserCenter()
                else setProfileOpen(true)
              }
            }}
            className="z-[9900] min-w-28 rounded-md bg-card p-1 text-card-foreground shadow-lg"
          >
            <DropdownMenu.Item
              onSelect={() => {
                selection.current = 'profile'
              }}
              className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent"
            >
              <CircleUserRound aria-hidden size={18} />
              {zh ? '用户中心' : 'User Center'}
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-border" />
            <DropdownMenu.Item
              disabled={!onLogout}
              onSelect={() => {
                selection.current = 'logout'
              }}
              className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent"
            >
              <LogOut aria-hidden size={18} />
              {zh ? '退出登录' : 'Logout'}
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <Dialog.Root open={profileOpen} onOpenChange={setProfileOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[9998] bg-black/30" />
          <Dialog.Content
            className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg bg-card p-6 text-card-foreground shadow-xl"
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              if (trigger.current?.getAttribute('data-state') === 'closed') trigger.current.focus()
            }}
          >
            <Dialog.Title className="text-base font-medium">
              {zh ? '用户中心' : 'User Center'}
            </Dialog.Title>
            <Dialog.Description asChild>
              <div className="my-6 flex items-center gap-3">
                <img src={avatarUrl} alt="" className="size-12 rounded-full" />
                <span className="break-all font-medium">{userName}</span>
              </div>
            </Dialog.Description>
            <div className="flex justify-end">
              <Dialog.Close className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
                {zh ? '关闭' : 'Close'}
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <AlertDialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-[9998] bg-black/30" />
          <AlertDialog.Content
            className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg bg-card p-6 text-card-foreground shadow-xl"
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              if (trigger.current?.getAttribute('data-state') === 'closed') trigger.current.focus()
            }}
          >
            <AlertDialog.Title className="text-base font-medium">
              {zh ? '提示' : 'Tip'}
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-sm">
              {zh ? '确认退出登录吗？' : 'Are you sure you want to log out?'}
            </AlertDialog.Description>
            <div className="mt-6 flex justify-end gap-2">
              <AlertDialog.Cancel className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
                {zh ? '取消' : 'Cancel'}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                className="rounded-md bg-primary px-4 py-1.5 text-sm text-primary-foreground hover:opacity-90"
                onClick={onLogout}
              >
                {zh ? '确认' : 'Confirm'}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  )
}
