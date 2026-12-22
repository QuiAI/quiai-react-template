// Soybean Admin v2.3.1 的内置路由。页面由模板显式绑定，保留路径与元数据。
export const builtinRoutes: AuthRoute.Route[] = [
  {
    name: '403',
    path: '/403',
    meta: {
      title: '403',
      i18nKey: 'route.403',
      constant: true,
      hideInMenu: true,
      singleLayout: 'blank',
    },
  },
  {
    name: '404',
    path: '/404',
    meta: {
      title: '404',
      i18nKey: 'route.404',
      constant: true,
      hideInMenu: true,
      singleLayout: 'blank',
    },
  },
  {
    name: '500',
    path: '/500',
    meta: {
      title: '500',
      i18nKey: 'route.500',
      constant: true,
      hideInMenu: true,
      singleLayout: 'blank',
    },
  },
  {
    name: 'home',
    path: '/home',
    meta: {
      title: 'home',
      i18nKey: 'route.home',
      icon: 'mdi:monitor-dashboard',
      order: 1,
    },
  },
  {
    name: 'iframe-page',
    path: '/iframe-page/:url',
    meta: {
      title: 'iframe-page',
      i18nKey: 'route.iframe-page',
      constant: true,
      hideInMenu: true,
      multiTab: true,
      keepAlive: true,
    },
  },
  {
    name: 'login',
    path: '/login/:module(pwd-login|code-login|register|reset-pwd|bind-wechat)?',
    meta: {
      title: 'login',
      i18nKey: 'route.login',
      constant: true,
      hideInMenu: true,
      singleLayout: 'blank',
    },
  },
  {
    name: 'constant-page',
    path: '/constant-page',
    meta: {
      title: '固定页面',
      i18nKey: 'route.constant-page',
      constant: true,
      hideInMenu: true,
      singleLayout: 'blank',
    },
  },
]
