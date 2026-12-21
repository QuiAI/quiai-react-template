import {
  BookOpen,
  ChartNoAxesCombined,
  CircleAlert,
  CircleUserRound,
  FileText,
  Globe,
  LayoutDashboard,
  Menu,
  MonitorCog,
  PanelsTopLeft,
  Puzzle,
  Shield,
  Table2,
  Users,
  type LucideIcon,
} from 'lucide-react'

const menuIcons: Record<string, LucideIcon> = {
  'mdi:monitor-dashboard': MonitorCog,
  'mdi:menu': Menu,
  'mdi:file-document-multiple-outline': FileText,
  'mdi:table-large': Table2,
  'icon-park-outline:analysis': ChartNoAxesCombined,
  'icon-park-outline:workbench': LayoutDashboard,
  'ic:round-manage-accounts': Users,
  'ic:round-supervisor-account': CircleUserRound,
  'ic:baseline-security': Shield,
  'ic:round-tab': PanelsTopLeft,
  'clarity:plugin-line': Puzzle,
  'ant-design:exception-outlined': CircleAlert,
  'fluent:book-information-24-regular': BookOpen,
  'logos:vue': Globe,
}

export function menuIcon(name?: string) {
  if (name && Object.hasOwn(menuIcons, name)) return menuIcons[name]!
  const prefix = import.meta.env.VITE_ICON_PREFIX + '-'
  const key = name?.startsWith(prefix) ? name.slice(prefix.length) : name
  return menuIcons[key ?? ''] ?? menuIcons[import.meta.env.VITE_MENU_ICON] ?? Menu
}
