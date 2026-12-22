import { useCallback, useEffect, useRef, useState } from 'react'

export function useReload() {
  const [reloadFlag, setReloadFlag] = useState(true)
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const handleReload = useCallback((duration = 0) => {
    if (pending.current) clearTimeout(pending.current)
    setReloadFlag(false)
    pending.current = setTimeout(() => setReloadFlag(true), Math.max(0, duration))
  }, [])
  useEffect(
    () => () => {
      if (pending.current) clearTimeout(pending.current)
    },
    [],
  )
  return { reloadFlag, handleReload }
}
