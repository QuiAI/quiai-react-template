import { resolve } from 'node:path'
import { normalizePath, type Plugin } from 'vite'
import { icons as mdi, type IconifyJSON } from '@iconify-json/mdi'
import { icons as carbon } from '@iconify-json/carbon'

const virtualId = 'virtual:quiai-iconify'

/** Keep the full offline MDI and Carbon sets, loaded by the first letter of each icon name. */
export function iconifyPlugin(): Plugin {
  const buckets = new Map<string, IconifyJSON>()
  for (const collection of [mdi, carbon]) {
    function copyIcon(name: string, bucket: IconifyJSON) {
      if (Object.hasOwn(bucket.icons, name) || Object.hasOwn(bucket.aliases!, name)) return
      const icon = collection.icons[name]
      if (icon) bucket.icons[name] = icon
      else {
        const alias = collection.aliases?.[name]
        if (alias) {
          bucket.aliases![name] = alias
          copyIcon(alias.parent, bucket)
        }
      }
    }
    for (const name of [
      ...Object.keys(collection.icons),
      ...Object.keys(collection.aliases ?? {}),
    ]) {
      const key = collection.prefix + '-' + name[0]
      let bucket = buckets.get(key)
      if (!bucket) {
        bucket = { ...collection, icons: {}, aliases: {} }
        buckets.set(key, bucket)
      }
      copyIcon(name, bucket)
    }
  }
  let entry: string
  return {
    name: 'quiai-iconify-offline',
    configResolved(config) {
      entry = normalizePath(resolve(config.root, 'src/iconify-offline.ts'))
    },
    resolveId(id) {
      if (id.startsWith(virtualId + '/')) return '\0' + id
      return undefined
    },
    load(id) {
      if (id === entry) {
        const entries = [...buckets.keys()].map(
          (key) =>
            JSON.stringify(key) + ': () => import(' + JSON.stringify(virtualId + '/' + key) + ')',
        )
        return 'export const offlineIconLoaders = {' + entries.join(',') + '}'
      }
      if (id.startsWith('\0' + virtualId + '/')) {
        const bucket = buckets.get(id.slice(virtualId.length + 2))
        if (bucket) return 'export default ' + JSON.stringify(bucket)
      }
      return undefined
    },
  }
}
