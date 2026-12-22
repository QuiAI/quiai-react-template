import { lazy, Suspense, type ComponentType } from 'react'
import { Menu, type LucideProps } from 'lucide-react'
import { Icon as IconifyIcon, addAPIProvider, addCollection } from '@iconify/react'
import { getLocalIconUrl } from '@/utils/icon'
import { offlineIconLoaders } from '@/iconify-offline'

const menuIcons = new Map<string, ComponentType<LucideProps>>()

const iconifyURL = import.meta.env.VITE_ICONIFY_URL
if (iconifyURL) addAPIProvider('', { resources: [iconifyURL] })

function offlineIcon(load: () => Promise<{ default: Parameters<typeof addCollection>[0] }>) {
  return lazy(async () => {
    const { default: icons } = await load()
    addCollection(icons)
    return { default: IconifyIcon }
  })
}

const offlineIcons = new Map<string, ReturnType<typeof offlineIcon>>()

function iconifyComponent(name: string) {
  const [collection, icon] = name.split(':')
  const key = collection + '-' + icon?.[0]
  const load = offlineIconLoaders[key]
  if (!load) return IconifyIcon
  let component = offlineIcons.get(key)
  if (!component) {
    component = offlineIcon(load)
    offlineIcons.set(key, component)
  }
  return component
}

const Dynamic = lazy(async () => {
  const { DynamicIcon, iconNames } = await import('lucide-react/dynamic')
  type Name = (typeof iconNames)[number]
  const available = new Set<string>(iconNames)
  return {
    default: ({ name, ...props }: LucideProps & { name: string }) =>
      available.has(name) ? <DynamicIcon name={name as Name} {...props} /> : <Menu {...props} />,
  }
})

export function registerRouteIcon(name: string, icon: ComponentType<LucideProps>) {
  menuIcons.set(name, icon)
}

export function RouteIcon({
  name,
  localIcon,
  size,
  color,
}: {
  name?: string
  localIcon?: string
  size?: number
  color?: string
}) {
  const local = getLocalIconUrl(localIcon ?? name ?? '')
  if (local)
    return (
      <span
        aria-hidden
        style={{
          display: 'inline-block',
          width: size ?? '1em',
          height: size ?? '1em',
          backgroundColor: color ?? 'currentColor',
          mask: `url("${local}") center / contain no-repeat`,
        }}
      />
    )
  const prefix = import.meta.env.VITE_ICON_PREFIX + '-'
  const key = name?.startsWith(prefix)
    ? name.slice(prefix.length)
    : (name ?? import.meta.env.VITE_MENU_ICON)
  const Icon = menuIcons.get(key)
  if (Icon) return <Icon aria-hidden size={size} color={color} />
  if (key.includes(':')) {
    const Symbol = iconifyComponent(key)
    return (
      <Suspense fallback={<Menu aria-hidden size={size} color={color} />}>
        <Symbol icon={key} aria-hidden width={size ?? '1em'} height={size ?? '1em'} color={color} />
      </Suspense>
    )
  }
  return (
    <Suspense fallback={<Menu aria-hidden size={size} color={color} />}>
      <Dynamic name={key} size={size} color={color} />
    </Suspense>
  )
}
