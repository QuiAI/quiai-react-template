declare namespace AuthRoute {
  type RouteComponentType = 'basic' | 'blank' | 'multi' | 'self'

  /** 路由描述 */
  interface RouteMeta {
    /** 路由标题(可用来作document.title或者菜单的名称) */
    title: string
    i18nKey?: App.I18n.I18nKey
    roles?: string[]
    hideInMenu?: boolean
    isDev?: boolean
    constant?: boolean
    fixedIndexInTab?: number
    query?: { key: string; value: string }[]
    iconFontSize?: number
    /** 用来支持多国语言 如果i18nTitle和title同时存在优先使用i18nTitle */
    i18nTitle?: I18nType.I18nKey
    /** 动态路由路径 */
    dynamicPath?: string
    /** 作为单级路由的父级路由布局组件 */
    singleLayout?: Extract<RouteComponentType, 'basic' | 'blank'>
    /** 需要登录权限 */
    requiresAuth?: boolean
    /**
     * 哪些类型的用户有权限才能访问的路由(空的话则表示不需要权限)
     * @description 后端动态路由数据不需要该属性，直接由后端根据用户角色返回对应权限的路由数据
     */
    permissions?: ('super' | 'admin' | 'user')[]
    /** 缓存页面 */
    keepAlive?: boolean
    /** 菜单和面包屑对应的图标 */
    icon?: string
    /** 菜单和面包屑的本地图标名称 */
    localIcon?: string
    /** 是否在菜单中隐藏(一些列表、表格的详情页面需要通过参数跳转，所以不能显示在菜单中) */
    hide?: boolean
    /** 外链链接 */
    href?: string
    /** 是否支持多个tab页签(默认一个，即相同name的路由会被替换) */
    multiTab?: boolean
    /** 路由顺序，可用于菜单的排序 */
    order?: number
    /** 当前路由需要选中的菜单项(用于跳转至不在左侧菜单显示的路由且需要高亮某个菜单的情况) */
    activeMenu?: string
    /** 表示是否是多级路由的中间级路由(用于转换路由数据时筛选多级路由的标识，定义路由时不用填写) */
    multi?: boolean
    /** 是否固定在tab卡不可关闭  */
    affix?: boolean
    /** 全出血页面（地图、画布等）：关闭内容区默认 16px 留白 */
    fullBleed?: boolean
  }

  interface Route {
    name: string
    path: string
    redirect?: string
    component?: RouteComponentType
    children?: Route[]
    meta: RouteMeta
  }
  type RouteModule = Record<string, { default: Route }>
}

declare namespace App {
  interface GlobalMenuOption {
    key: string
    label: string
    routeName: string
    routePath: string
    icon?: string
    localIcon?: string
    iconFontSize?: number
    children?: GlobalMenuOption[]
    i18nTitle?: I18nType.I18nKey
  }
  interface GlobalBreadcrumb extends Omit<GlobalMenuOption, 'routePath' | 'children'> {
    disabled: boolean
    hasChildren: boolean
    options?: GlobalBreadcrumb[]
  }
  interface GlobalTabRoute {
    name: string
    fullPath: string
    meta: AuthRoute.RouteMeta
    scrollPosition: { left: number; top: number }
  }
}
