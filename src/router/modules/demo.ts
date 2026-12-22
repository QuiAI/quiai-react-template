const demo: AuthRoute.Route = {
  name: 'demo',
  path: '/demo',
  component: 'basic',
  redirect: '/demo/overview',
  meta: {
    title: '嵌套路由示例',
    icon: 'mdi:layers-outline',
    order: 1,
    requiresAuth: true,
  },
  children: [
    {
      name: 'demo_overview',
      path: '/demo/overview',
      component: 'self',
      meta: {
        title: '概览面板',
        icon: 'mdi:view-grid-outline',
        order: 1,
        requiresAuth: true,
      },
    },
    {
      name: 'demo_analytics',
      path: '/demo/analytics',
      component: 'self',
      meta: {
        title: '数据分析',
        icon: 'mdi:chart-bar',
        order: 2,
        requiresAuth: true,
      },
    },
    {
      name: 'demo_nested',
      path: '/demo/nested',
      component: 'multi',
      redirect: '/demo/nested/tasks',
      meta: {
        title: '三级菜单',
        icon: 'mdi:file-tree-outline',
        order: 3,
        requiresAuth: true,
      },
      children: [
        {
          name: 'demo_nested_tasks',
          path: '/demo/nested/tasks',
          component: 'self',
          meta: {
            title: '任务列表',
            icon: 'mdi:checkbox-marked-circle-outline',
            order: 1,
            requiresAuth: true,
          },
        },
        {
          name: 'demo_nested_settings',
          path: '/demo/nested/settings',
          component: 'self',
          meta: {
            title: '偏好设置',
            icon: 'mdi:tune-variant',
            order: 2,
            requiresAuth: true,
          },
        },
      ],
    },
  ],
}

export default demo
