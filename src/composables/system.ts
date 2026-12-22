import { useAuthStore } from '@/sdk'
import UAParser from 'ua-parser-js'
import { usePermission } from '@/hooks/use-permission'

export function useAppInfo() {
  return {
    name: import.meta.env.VITE_APP_NAME,
    title: import.meta.env.VITE_APP_TITLE,
    desc: import.meta.env.VITE_APP_DESC,
  }
}

/** Device information for layout and capability detection, never for authentication. */
export function useDeviceInfo(agent = globalThis.navigator?.userAgent ?? '') {
  return new UAParser(agent).getResult()
}

export function useSystemPermission() {
  const permissions = useAuthStore((state) => state.permissions)
  const roles = useAuthStore((state) => state.roles)
  const token = useAuthStore((state) => state.token)
  const all = Boolean(
    token &&
    import.meta.env.VITE_AUTH_ROUTE_MODE === 'static' &&
    roles.includes(import.meta.env.VITE_STATIC_SUPER_ROLE),
  )
  const { hasPermission: may } = usePermission(token ? permissions : [], all)
  const { hasPermission: mayRole } = usePermission(token ? roles : [], all)
  return {
    permissions,
    roles,
    isLogin: Boolean(token),
    hasPermission: may,
    hasRole: mayRole,
  }
}
