const svgIcons = import.meta.glob<string>(
  ['/src/assets/svg-icon/*.svg', '/src/components/theme-config/icons/*.svg'],
  { eager: true, query: '?url', import: 'default' },
)

const urls = Object.fromEntries(
  Object.entries(svgIcons).map(([path, url]) => [path.split('/').at(-1)!.replace('.svg', ''), url]),
)

export function getLocalIcons(withPrefix = false) {
  const keys = Object.keys(urls)
  return withPrefix ? keys.map((key) => import.meta.env.VITE_ICON_LOCAL_PREFIX + '-' + key) : keys
}
export function getLocalIconUrl(name: string) {
  const prefix = import.meta.env.VITE_ICON_LOCAL_PREFIX + '-'
  const key = name.startsWith(prefix) ? name.slice(prefix.length) : name
  return Object.hasOwn(urls, key) ? urls[key] : undefined
}
