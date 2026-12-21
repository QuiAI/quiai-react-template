import { Menu, MonitorCog, type LucideIcon } from 'lucide-react'

const menuIcons: Record<string, LucideIcon> = {
  'mdi:monitor-dashboard': MonitorCog,
  'mdi:menu': Menu,
}

export function menuIcon(name?: string) {
  if (name && Object.hasOwn(menuIcons, name)) return menuIcons[name]!
  const prefix = import.meta.env.VITE_ICON_PREFIX + '-'
  const key = name?.startsWith(prefix) ? name.slice(prefix.length) : name
  return menuIcons[key ?? ''] ?? menuIcons[import.meta.env.VITE_MENU_ICON] ?? Menu
}
