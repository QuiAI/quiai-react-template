/** Default theme settings */
export const themeSettings = {
  themeScheme: 'light',
  grayscale: false,
  colourWeakness: false,
  recommendColor: false,
  themeColor: '#18181b',
  themeRadius: 6,
  otherColor: {
    info: '#3b82f6',
    success: '#16a34a',
    warning: '#d97706',
    error: '#ef4444',
  },
  isInfoFollowPrimary: false,
  layout: {
    mode: 'vertical',
    scrollMode: 'content',
  },
  page: {
    animate: true,
    animateMode: 'fade-slide',
  },
  header: {
    height: 56,
    breadcrumb: {
      visible: true,
      showIcon: true,
    },
    multilingual: {
      visible: true,
    },
    globalSearch: {
      visible: true,
    },
  },
  tab: {
    visible: true,
    cache: true,
    height: 40,
    mode: 'slider',
    closeTabByMiddleClick: false,
  },
  fixedHeaderAndTab: true,
  sider: {
    inverted: false,
    width: 220,
    collapsedWidth: 64,
    mixWidth: 90,
    mixCollapsedWidth: 64,
    mixChildMenuWidth: 200,
    autoSelectFirstMenu: false,
  },
  footer: {
    visible: true,
    fixed: false,
    height: 48,
    right: true,
  },
  watermark: {
    visible: false,
    text: 'Quiteer Admin',
    enableUserName: false,
    enableTime: false,
    timeFormat: 'YYYY-MM-DD HH:mm',
  },
  tokens: {
    light: {
      colors: {
        container: 'rgb(255, 255, 255)',
        layout: 'rgb(244, 244, 245)',
        inverted: 'rgb(24, 24, 27)',
        'base-text': 'rgb(9, 9, 11)',
      },
      boxShadow: {
        header: 'none',
        sider: 'none',
        tab: 'none',
      },
    },
    dark: {
      colors: {
        container: 'rgb(9, 9, 11)',
        layout: 'rgb(39, 39, 42)',
        'base-text': 'rgb(250, 250, 250)',
      },
    },
  },
}
