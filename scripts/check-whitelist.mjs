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

/**
 * 远端白名单 SSOT 可能托管在私有仓（如 QuiAI/quiai-forge），匿名请求会拿到 404。
 * 显式注入 token 时仅对 GitHub 域名单独附带 Authorization，避免把凭据外泄给任意主机。
 */
function githubAuthHeaders(target) {
  const headers = { Accept: 'application/json' }
  const token =
    process.env.QFORGE_WHITELIST_TOKEN ?? process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN
  if (!token) return headers
  const { hostname } = new URL(target)
  if (
    hostname !== 'github.com' &&
    !hostname.endsWith('.github.com') &&
    hostname !== 'raw.githubusercontent.com'
  ) {
    return headers
  }
  headers.Authorization = `Bearer ${token}`
  return headers
}

const TIMEOUT_MS = Number(process.env.QFORGE_WHITELIST_TIMEOUT_MS ?? 15_000)

let res
try {
  res = await fetch(url, {
    headers: githubAuthHeaders(url),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
} catch (err) {
  const reason = err?.name === 'TimeoutError' ? `timeout after ${TIMEOUT_MS}ms` : String(err)
  console.error(`Failed to fetch remote whitelist SSOT (${reason}): ${url}`)
  process.exit(2)
}

if (!res.ok) {
  console.error(`Failed to fetch remote whitelist SSOT (${res.status} ${res.statusText}): ${url}`)
  if (res.status === 401 || res.status === 404) {
    console.error(
      'Hint: the whitelist SSOT may live in a private repo — export QFORGE_WHITELIST_TOKEN (or GITHUB_TOKEN / GH_TOKEN) with a token that can read it.',
    )
  }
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
    violations.push(`dependencies.${name}: not in remote whitelist allowed_dependencies`)
  }
}

for (const name of Object.keys(pkg.devDependencies ?? {})) {
  if (forbidden.has(name)) {
    violations.push(`devDependencies.${name}: forbidden (${forbidden.get(name)})`)
  } else if (!allowedDev.has(name)) {
    violations.push(`devDependencies.${name}: not in remote whitelist allowed_dev_dependencies`)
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
