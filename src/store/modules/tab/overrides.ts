import { create } from 'zustand'
import { useLayout } from '@/layouts/preferences'

interface TabOverride {
  label?: string
  fixedIndex?: number | null
}
export const useTabOverrides = create<Record<string, TabOverride>>(() => ({}))

export function updateTab(id: string, patch: TabOverride) {
  useTabOverrides.setState((state) => ({ [id]: { ...state[id], ...patch } }))
}

// 通过右键菜单或中键关闭时也丢弃运行时标题。
const unsubscribe = useLayout.subscribe(({ paths }, previous) => {
  if (paths === previous.paths) return
  const current = useTabOverrides.getState()
  const closed = previous.paths.filter((id) => current[id] && !paths.includes(id))
  if (closed.length) {
    const next = { ...current }
    for (const id of closed) delete next[id]
    useTabOverrides.setState(next, true)
  }
})
if (import.meta.hot) import.meta.hot.dispose(unsubscribe)
