const home: AuthRoute.Route = {
  name: 'home',
  path: '/',
  component: 'self',
  meta: {
    title: '首页',
    i18nKey: 'route.home',
    i18nTitle: 'routes.home',
    icon: 'mdi:monitor-dashboard',
    order: 0,
    requiresAuth: true,
    affix: true,
  },
}
export default home
