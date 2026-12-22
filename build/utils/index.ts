import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

export function getRootPath() {
  return fileURLToPath(new URL('../../', import.meta.url))
}

export function getSrcPath(srcName = 'src') {
  return resolve(getRootPath(), srcName)
}
