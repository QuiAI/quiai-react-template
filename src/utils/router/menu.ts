import { $t } from '@/locales'

export function transformAuthRouteToMenu(routes: AuthRoute.Route[]): App.GlobalMenuOption[] {
  return routes
    .filter((route) => !route.meta.hide && !route.meta.hideInMenu)
    .map(({ name, path, meta, children }) => ({
      key: name,
      label: meta.title,
      routeName: name,
      routePath: path,
      i18nTitle: meta.i18nKey ?? meta.i18nTitle,
      icon: meta.icon,
      localIcon: meta.localIcon,
      iconFontSize: meta.iconFontSize,
      children: children?.length ? transformAuthRouteToMenu(children) : undefined,
    }))
}

export function translateMenuLabel(
  menus: App.GlobalMenuOption[],
  locale: I18nType.LangType,
): App.GlobalMenuOption[] {
  return menus.map((menu) => ({
    ...menu,
    label: menu.i18nTitle ? $t(menu.i18nTitle, locale) : menu.label,
    children: menu.children && translateMenuLabel(menu.children, locale),
  }))
}

// 由当前菜单向上返回祖先，不修改原始菜单或附加循环引用。
export function getActiveKeyPathsOfMenus(
  activeKey: string,
  menus: App.GlobalMenuOption[],
): string[] {
  for (const menu of menus) {
    if (menu.routeName === activeKey) return [activeKey]
    if (menu.children) {
      const keys = getActiveKeyPathsOfMenus(activeKey, menu.children)
      if (keys.length) return [...keys, menu.routeName]
    }
  }
  return []
}
