import { useLayout } from '@/layouts/preferences'

/** Application actions share the same Registry store as the layout. */
export const appActions = {
  reloadPage: (duration = 300) => useLayout.getState().refreshPage(duration),
  openSettingDrawer: () => useLayout.getState().setDrawerOpen(true),
  closeSettingDrawer: () => useLayout.getState().setDrawerOpen(false),
  toggleSettingDrawerVisible: () => {
    const state = useLayout.getState()
    state.setDrawerOpen(!state.drawerOpen)
  },
  setSiderCollapse: (collapsed: boolean) => useLayout.setState({ collapsed }),
  toggleSiderCollapse: () => useLayout.getState().toggle(),
  setMixSiderIsFixed: (pinMenu: boolean) => useLayout.setState({ pinMenu }),
  toggleMixSiderFixed: () => useLayout.setState((state) => ({ pinMenu: !state.pinMenu })),
}

export function useAppStore() {
  const settingDrawerVisible = useLayout((state) => state.drawerOpen)
  const siderCollapse = useLayout((state) => state.collapsed)
  const mixSiderFixed = useLayout((state) => state.pinMenu)
  return { settingDrawerVisible, siderCollapse, mixSiderFixed, ...appActions }
}
