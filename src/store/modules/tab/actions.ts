import { useRouter } from '@tanstack/react-router'
import { useLayout } from '@/layouts/preferences'
import { useRouterPush } from '@/hooks/common/router'
import { useTabs } from './index'
import { updateTab } from './overrides'

export function useTabActions() {
  const { tabs, active } = useTabs()
  const router = useRouter()
  const { routerPushByKey } = useRouterPush()

  function isTabRetain(id: string) {
    return id === tabs[0]?.id || tabs.some((tab) => tab.id === id && tab.fixedIndex != null)
  }

  async function switchRouteByTab(tab: App.Global.Tab) {
    const [path, search] = tab.fullPath.split('?')
    await router.navigate({ to: path!, search: router.options.parseSearch!(search ?? '') })
  }

  async function close(matches: (tab: App.Global.Tab, index: number) => boolean) {
    const removed = new Set(
      tabs.filter((t, i) => !isTabRetain(t.id) && matches(t, i)).map((t) => t.id),
    )
    if (!removed.size) return
    if (removed.has(active)) {
      const target = tabs.filter((t) => !removed.has(t.id)).at(-1)
      if (target) await switchRouteByTab(target)
    }
    const layout = useLayout.getState()
    layout.setPaths(layout.paths.filter((id) => !removed.has(id)))
  }

  const removeTab = (id = active) => close((tab) => tab.id === id)
  async function replaceTab(
    name: string,
    search?: App.Global.RouterPushOptions | Record<string, unknown>,
  ) {
    if (!(await routerPushByKey(name, search))) return false
    if (!isTabRetain(active)) {
      const layout = useLayout.getState()
      layout.setPaths(layout.paths.filter((id) => id !== active))
    }
    return true
  }
  function fixTab(id = active) {
    if (!isTabRetain(id) && tabs.some((t) => t.id === id)) {
      updateTab(id, { fixedIndex: Math.max(0, ...tabs.map((t) => t.fixedIndex ?? 0)) + 1 })
    }
  }
  function unfixTab(id = active) {
    if (id !== tabs[0]?.id && isTabRetain(id)) updateTab(id, { fixedIndex: null })
  }
  return {
    activeTabId: active,
    switchRouteByTab,
    isTabRetain,
    fixTab,
    unfixTab,
    replaceTab,
    removeTab,
    removeActiveTab: () => removeTab(),
    removeTabByRouteName: (name: string) =>
      removeTab(tabs.find((tab) => tab.routeKey === name)?.id ?? ''),
    clearTabs: (excludes: string[] = []) => close((tab) => !excludes.includes(tab.id)),
    clearLeftTabs: (id = active) => close((_, index) => index < tabs.findIndex((t) => t.id === id)),
    clearRightTabs: (id = active) => {
      const start = tabs.findIndex((t) => t.id === id)
      return close((_, index) => start >= 0 && index > start)
    },
    setTabLabel: (label: string, id = active) => updateTab(id, { label }),
    resetTabLabel: (id = active) => updateTab(id, { label: undefined }),
  }
}
