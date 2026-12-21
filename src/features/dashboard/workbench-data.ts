// Iconify identifiers keep the data independent of the preview's SVG assets.
export const technology = [
  {
    name: 'Vue',
    description: '一套用于构建用户界面的渐进式框架',
    author: '尤雨溪 - Evan You',
    site: 'https://cn.vuejs.org/',
    icon: 'logos:vue',
  },
  {
    name: 'TypeScript',
    description: 'JavaScript类型的超集，它可以编译成纯JavaScript',
    author: '微软 - Microsoft',
    site: 'https://www.typescriptlang.org/',
    icon: 'logos:typescript-icon',
  },
  {
    name: 'Vite',
    description: '下一代前端开发与构建工具',
    author: '尤雨溪 - Evan You',
    site: 'https://cn.vite.dev/',
    icon: 'logos:vitejs',
  },
  {
    name: 'NaiveUI',
    description: '一个 Vue 3 组件库',
    author: '图森未来 - TuSimple',
    site: 'https://www.naiveui.com/zh-CN/os-theme',
    icon: 'logos:naiveui',
  },
  {
    name: 'UnoCSS',
    description: '下一代实用优先的CSS框架',
    author: 'Anthony Fu',
    site: 'https://unocss.dev/',
    icon: 'logos:unocss',
  },
  {
    name: 'Pinia',
    description: 'vue状态管理框架，支持vue2、vue3',
    author: 'Posva',
    site: 'https://pinia.vuejs.org/',
    icon: 'noto:pineapple',
  },
]

export const activity = [
  { content: 'Soybean 刚才把工作台页面随便写了一些，凑合能看了！', time: '2021-11-07 22:45:32' },
  { content: 'Soybean 正在忙于为soybean-admin写项目说明文档！', time: '2021-11-03 20:33:31' },
  {
    content: 'Soybean 准备为soybean-admin 1.0的发布做充分的准备工作！',
    time: '2021-10-31 22:43:12',
  },
  {
    content: '@yanbowe 向soybean-admin提交了一个bug，多标签栏不会自适应。',
    time: '2021-10-27 10:24:54',
  },
  { content: 'Soybean 在2021年5月28日创建了开源项目soybean-admin！', time: '2021-05-28 22:22:22' },
]

export const shortcuts = [
  {
    label: '主控台',
    icon: 'mdi:desktop-mac-dashboard',
    iconColor: '#409eff',
    path: '/dashboard/analysis',
  },
  {
    label: '系统管理',
    icon: 'ic:outline-settings',
    iconColor: '#7238d1',
    path: '/management/user',
  },
  { label: '权限管理', icon: 'mdi:family-tree', iconColor: '#f56c6c', path: '/management/auth' },
  {
    label: '组件',
    icon: 'fluent:app-store-24-filled',
    iconColor: '#19a2f1',
    path: '/component/button',
  },
  { label: '表格', icon: 'mdi:table-large', iconColor: '#fab251', path: '/component/table' },
  {
    label: '图表',
    icon: 'mdi:chart-areaspline',
    iconColor: '#8aca6b',
    path: '/plugin/charts/echarts',
  },
]
