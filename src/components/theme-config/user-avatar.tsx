import React, { useRef, useState } from 'react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog } from '@base-ui/react/dialog'
import { Menu } from '@base-ui/react/menu'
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
      <Menu.Root
        modal={false}
        onOpenChangeComplete={(open) => {
          if (open) return
          const action = selection.current
          selection.current = null
          if (action === 'logout') setConfirmOpen(true)
          else if (action === 'profile') {
            if (onUserCenter) onUserCenter()
            else setProfileOpen(true)
          }
        }}
      >
        <Menu.Trigger
          ref={trigger}
          type="button"
          aria-label={zh ? `${userName} 的账户菜单` : `${userName}'s account menu`}
          className="soy-tool ml-2 flex! w-auto! max-w-44 items-center gap-2 px-2 text-base font-medium"
        >
          <img src={avatarUrl} alt="" className="size-8 shrink-0 rounded-full" />
          {!mobile && <span className="truncate">{userName}</span>}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            className="isolate z-[9900] outline-none"
            side="bottom"
            align="center"
            sideOffset={4}
            collisionPadding={8}
          >
            <Menu.Popup
              finalFocus={() => !selection.current}
              className="z-[9900] min-w-28 rounded-md bg-card p-1 text-card-foreground shadow-lg"
            >
              <Menu.Item
                onClick={() => {
                  selection.current = 'profile'
                }}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent"
              >
                <CircleUserRound aria-hidden size={18} />
                {zh ? '用户中心' : 'User Center'}
              </Menu.Item>
              <Menu.Separator className="my-1 h-px bg-border" />
              <Menu.Item
                disabled={!onLogout}
                onClick={() => {
                  selection.current = 'logout'
                }}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent"
              >
                <LogOut aria-hidden size={18} />
                {zh ? '退出登录' : 'Logout'}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <Dialog.Root open={profileOpen} onOpenChange={setProfileOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[9998] bg-black/30" />
          <Dialog.Popup
            className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg bg-card p-6 text-card-foreground shadow-xl"
            finalFocus={trigger}
          >
            <Dialog.Title className="text-base font-medium">
              {zh ? '用户中心' : 'User Center'}
            </Dialog.Title>
            <Dialog.Description
              render={
                <div className="my-6 flex items-center gap-3">
                  <img src={avatarUrl} alt="" className="size-12 rounded-full" />
                  <span className="break-all font-medium">{userName}</span>
                </div>
              }
            />
            <div className="flex justify-end">
              <Dialog.Close className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
                {zh ? '关闭' : 'Close'}
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <AlertDialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-[9998] bg-black/30" />
          <AlertDialog.Popup
            className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg bg-card p-6 text-card-foreground shadow-xl"
            finalFocus={trigger}
          >
            <AlertDialog.Title className="text-base font-medium">
              {zh ? '提示' : 'Tip'}
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-sm">
              {zh ? '确认退出登录吗？' : 'Are you sure you want to log out?'}
            </AlertDialog.Description>
            <div className="mt-6 flex justify-end gap-2">
              <AlertDialog.Close className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
                {zh ? '取消' : 'Cancel'}
              </AlertDialog.Close>
              <AlertDialog.Close
                className="rounded-md bg-primary px-4 py-1.5 text-sm text-primary-foreground hover:opacity-90"
                onClick={onLogout}
              >
                {zh ? '确认' : 'Confirm'}
              </AlertDialog.Close>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  )
}
