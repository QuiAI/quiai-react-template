import { Suspense } from 'react'
import { Outlet } from '@tanstack/react-router'
import { Loading } from '@/components/loading'
import { useApplyTheme } from './theme-transition'

export function BlankLayout() {
  useApplyTheme()
  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<Loading className="flex-1" />}>
        <Outlet />
      </Suspense>
    </main>
  )
}
