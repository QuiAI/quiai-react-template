import { createElement, useMemo } from 'react'
import { useRouteStore } from '@/store/modules/route'
import { useLayout } from './preferences'
import { menuIcon } from './menu-icons'
import { translateMenuLabel, transformAuthRouteToMenu } from '@/utils/router/menu'
import type { ThemePage } from '@/components/theme-config'

export function usePages(): ThemePage[] {
  const locale = useLayout((s) => s.locale)
  const registered = useRouteStore((state) => state.routes)
  return useMemo(
    () =>
      translateMenuLabel(
        transformAuthRouteToMenu(registered),
        locale === 'zh' ? 'zh-CN' : 'en',
      ).map((menu) => ({
        id: menu.routePath,
        label: menu.label,
        icon: createElement(menuIcon(menu.icon)),
      })),
    [registered, locale],
  )
}
