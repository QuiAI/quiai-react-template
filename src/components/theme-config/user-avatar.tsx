import React, { useRef, useState } from 'react'

import { CircleUserRound, LogOut } from 'lucide-react'
import { useThemeConfig } from './preferences'
import avatarUrl from './icons/avatar.svg'
import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogDescription,
  DialogContent,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogContent,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuContent,
} from '@/components/ui/dropdown-menu'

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
      <DropdownMenu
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
        <DropdownMenuTrigger
          ref={trigger}
          type="button"
          aria-label={zh ? `${userName} 的账户菜单` : `${userName}'s account menu`}
          className="soy-tool ml-2 flex! w-auto! max-w-44 items-center gap-2 px-2 text-sm font-medium"
        >
          <img src={avatarUrl} alt="" className="size-8 shrink-0 rounded-full" />
          {!mobile && <span className="truncate">{userName}</span>}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          unstyled
          positionerClassName="isolate z-[9900] outline-none"
          side="bottom"
          align="center"
          sideOffset={4}
          collisionPadding={8}
          finalFocus={() => !selection.current}
          className="z-[9900] min-w-28 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <DropdownMenuItem
            onClick={() => {
              selection.current = 'profile'
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent"
          >
            <CircleUserRound aria-hidden size={18} />
            {zh ? '用户中心' : 'User Center'}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1 h-px bg-border" />
          <DropdownMenuItem
            disabled={!onLogout}
            onClick={() => {
              selection.current = 'logout'
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent"
          >
            <LogOut aria-hidden size={18} />
            {zh ? '退出登录' : 'Logout'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent
          unstyled
          className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg"
          finalFocus={trigger}
          overlayClassName="fixed inset-0 z-[9998] bg-black/30"
          showCloseButton={false}
        >
          <DialogTitle className="text-base font-medium">
            {zh ? '用户中心' : 'User Center'}
          </DialogTitle>
          <DialogDescription
            render={
              <div className="my-6 flex items-center gap-3">
                <img src={avatarUrl} alt="" className="size-12 rounded-full" />
                <span className="break-all font-medium">{userName}</span>
              </div>
            }
          />
          <div className="flex justify-end">
            <DialogClose className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
              {zh ? '关闭' : 'Close'}
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent
          unstyled
          className="fixed top-1/2 left-1/2 z-[9999] w-[calc(100%-2rem)] max-w-sm -translate-1/2 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg"
          finalFocus={trigger}
          overlayClassName="fixed inset-0 z-[9998] bg-black/30"
        >
          <AlertDialogTitle className="text-base font-medium">
            {zh ? '提示' : 'Tip'}
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-3 text-sm">
            {zh ? '确认退出登录吗？' : 'Are you sure you want to log out?'}
          </AlertDialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialogClose className="rounded-md border px-4 py-1.5 text-sm hover:bg-accent">
              {zh ? '取消' : 'Cancel'}
            </AlertDialogClose>
            <AlertDialogClose
              className="rounded-md bg-primary px-4 py-1.5 text-sm text-primary-foreground hover:opacity-90"
              onClick={onLogout}
            >
              {zh ? '确认' : 'Confirm'}
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
