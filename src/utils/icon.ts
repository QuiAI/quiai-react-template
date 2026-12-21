export function getLocalIcons(withPrefix = false) {
  const svgIcons = import.meta.glob([
    '/src/assets/svg-icon/*.svg',
    '/src/components/theme-config/icons/*.svg',
  ])

  const keys = Object.keys(svgIcons)
    .map((item) => item.split('/').at(-1)?.replace('.svg', '') || '')
    .filter(Boolean)

  return withPrefix ? keys.map((key) => import.meta.env.VITE_ICON_LOCAL_PREFIX + '-' + key) : keys
}
