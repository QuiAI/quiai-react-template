import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const url = process.env.QFORGE_WHITELIST_URL

if (!url || !url.startsWith('https://')) {
  console.error(
    'QFORGE_WHITELIST_URL (https://...) is required for strict remote-only whitelist SSOT validation.',
  )
  process.exit(2)
}

const res = await fetch(url, { headers: { Accept: 'application/json' } })
if (!res.ok) {
  console.error(`Failed to fetch remote whitelist SSOT (${res.status} ${res.statusText}): ${url}`)
  process.exit(2)
}

const whitelist = await res.json()
const runtimePackages = whitelist.allowed_packages ?? whitelist.allowed_dependencies
const devPackages = whitelist.allowed_dev_packages ?? whitelist.allowed_dev_dependencies
if (!Array.isArray(runtimePackages) || !Array.isArray(devPackages)) {
  console.error('Remote whitelist does not declare runtime and development package lists.')
  process.exit(2)
}
const allowed = new Set(runtimePackages)
const allowedDev = new Set([...allowed, ...devPackages])
const forbidden = new Map(
  (whitelist.forbidden_packages ?? []).map((entry) => [entry.name, entry.reason]),
)

const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'))
const violations = []

for (const name of Object.keys(pkg.dependencies ?? {})) {
  if (forbidden.has(name)) {
    violations.push(`dependencies.${name}: forbidden (${forbidden.get(name)})`)
  } else if (!allowed.has(name)) {
    violations.push(`dependencies.${name}: not in remote whitelist allowed_packages`)
  }
}

for (const name of Object.keys(pkg.devDependencies ?? {})) {
  if (forbidden.has(name)) {
    violations.push(`devDependencies.${name}: forbidden (${forbidden.get(name)})`)
  } else if (!allowedDev.has(name)) {
    violations.push(`devDependencies.${name}: not in remote whitelist allowed_dev_packages`)
  }
}

if (violations.length > 0) {
  console.error(`Whitelist check FAILED against ${url}:`)
  for (const v of violations) console.error(`  - ${v}`)
  process.exit(1)
}

console.log(
  `Whitelist check PASSED (${Object.keys(pkg.dependencies ?? {}).length} deps, ${Object.keys(pkg.devDependencies ?? {}).length} devDeps)`,
)
