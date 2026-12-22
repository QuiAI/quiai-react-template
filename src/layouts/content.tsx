import React, { Activity, Fragment } from 'react'
import { Outlet } from '@tanstack/react-router'
import { views } from '@/router/routes'
import { useRouteStore } from '@/store/modules/route'

/** 已关闭或失去权限的页面立即卸载。刷新仅重建当前页。 */
export function LayoutContent({
  tabs,
  active,
  versions,
  reloading,
}: {
  tabs: App.Global.Tab[]
  active: string
  versions: Record<string, number>
  reloading: ReadonlySet<string>
}) {
  const routes = useRouteStore((s) => s.routes)
  const cached = new Set(
    routes
      .filter((route) => route.meta.keepAlive && route.meta.singleLayout !== 'blank')
      .map((r) => r.name),
  )
  const key = (id: string) => id + '@' + (versions[id] ?? 0)
  return (
    <>
      {tabs
        .filter((tab) => cached.has(tab.routeKey) && !reloading.has(tab.id))
        .map((tab) => {
          const View = views[tab.routeKey]
          return View ? (
            <Activity key={key(tab.id)} mode={tab.id === active ? 'visible' : 'hidden'}>
              <View fullPath={tab.fullPath} />
            </Activity>
          ) : null
        })}
      {!reloading.has(active) && (
        <Fragment key={key(active)}>
          <Outlet />
        </Fragment>
      )}
    </>
  )
}
