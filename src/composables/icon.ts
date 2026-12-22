import { createElement } from 'react'
import { RouteIcon, registerRouteIcon } from '@/layouts/menu-icons'

export { registerRouteIcon }

export function useIconRender() {
  return {
    iconRender:
      ({
        icon,
        localIcon,
        fontSize,
        color,
      }: {
        icon?: string
        localIcon?: string
        fontSize?: number
        color?: string
      }) =>
      () =>
        createElement(RouteIcon, { name: icon, localIcon, size: fontSize, color }),
  }
}
