import { useCallback, useMemo } from 'react'

/** 用于控制界面可见性。多项权限默认满足任意一项即可。 */
export function usePermission(granted: readonly string[], allowAll = false) {
  const permissions = useMemo(() => new Set(granted), [granted])
  const hasPermission = useCallback(
    (required: string | readonly string[], mode: 'any' | 'all' = 'any') => {
      if (allowAll) return true
      if (typeof required === 'string') return permissions.has(required)
      if (!required.length) return false
      return mode === 'all'
        ? required.every((key) => permissions.has(key))
        : required.some((key) => permissions.has(key))
    },
    [permissions, allowAll],
  )

  return { hasPermission }
}
