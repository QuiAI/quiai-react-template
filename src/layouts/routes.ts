import { createElement, useMemo } from 'react'
import { useRouteStore } from '@/store/modules/route'
import { useLayout } from './preferences'
import { RouteIcon } from './menu-icons'
import { translateMenuLabel, transformAuthRouteToMenu } from '@/utils/router/menu'
import type { ThemePage } from '@/components/theme-config'

export function usePages(): ThemePage[] {
  const locale = useLayout((s) => s.locale)
  const registered = useRouteStore((state) => state.tree)
  return useMemo(
    () =>
      translateMenuLabel(
        transformAuthRouteToMenu(registered),
        locale === 'zh' ? 'zh-CN' : 'en',
      ).map(function toPage(menu): ThemePage {
        return {
          id: menu.routePath,
          label: menu.label,
          icon: createElement(RouteIcon, {
            name: menu.icon,
            localIcon: menu.localIcon,
            size: menu.iconFontSize,
          }),
          children: menu.children?.map(toPage),
        }
      }),
    [registered, locale],
  )
}
