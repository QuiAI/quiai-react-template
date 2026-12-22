import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src')

function byCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

function readGitSha() {
  try {
    return (
      execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim() || null
    )
  } catch {
    return null
  }
}

async function walkTsFiles(dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const out = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...(await walkTsFiles(full)))
    } else if (
      entry.isFile() &&
      /\.[cm]?[tj]sx?$/.test(entry.name) &&
      !/\.test\.[tj]sx?$/.test(entry.name) &&
      !entry.name.endsWith('.d.ts')
    ) {
      out.push(full)
    }
  }
  return out.toSorted(byCodeUnit)
}

async function listDirNames(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .toSorted(byCodeUnit)
  } catch {
    return []
  }
}

function toPosix(filePath) {
  return path.relative(root, filePath).replace(/\\/g, '/')
}

function extractExports(source) {
  const names = new Set()
  for (const m of source.matchAll(
    /export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g,
  )) {
    names.add(m[1])
  }
  for (const m of source.matchAll(/export\s+\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const cleaned = part
        .replace(/^type\s+/, '')
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.trim()
      if (cleaned) names.add(cleaned)
    }
  }
  return [...names].toSorted(byCodeUnit)
}

function extractSummary(source) {
  const m = source.match(/\/\*\*([\s\S]*?)\*\//)
  if (!m) return ''
  const line = m[1]
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .find((l) => l && !l.startsWith('@'))
  return (line ?? '').slice(0, 140)
}

function extractPropsKeys(source) {
  const keys = new Set()
  for (const m of source.matchAll(
    /(?:interface|type)\s+[A-Za-z_$][A-Za-z0-9_$]*Props\b[^{]*\{([\s\S]*?)\}/g,
  )) {
    for (const prop of m[1].matchAll(/^\s*(?:readonly\s+)?([A-Za-z_$][A-Za-z0-9_$]*)\??\s*:/gm)) {
      keys.add(prop[1])
    }
  }
  return [...keys].toSorted(byCodeUnit).slice(0, 20)
}

function extractParamsSignature(source) {
  const m = source.match(
    /export\s+(?:default\s+)?(?:async\s+)?function\s+use[A-Za-z0-9_$]*\s*(?:<[^>]*>)?\s*\(([^)]{0,200})\)/,
  )
  return m ? m[1].replace(/\s+/g, ' ').trim() : ''
}

function extractImports(source) {
  const pkgs = new Set()
  for (const m of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    const spec = m[1]
    if (!spec.startsWith('.') && !spec.startsWith('@/')) pkgs.add(spec)
  }
  return [...pkgs].toSorted(byCodeUnit)
}

const allFiles = await walkTsFiles(srcDir)
const fileContents = new Map()
for (const file of allFiles) {
  fileContents.set(toPosix(file), await fs.readFile(file, 'utf8'))
}

function countImporters(relFile) {
  const importStem = relFile.replace(/^src\//, '').replace(/\.[cm]?[tj]sx?$/, '')
  const basename = path.basename(importStem)
  let count = 0
  for (const [otherFile, otherSource] of fileContents) {
    if (otherFile === relFile) continue
    if (
      otherSource.includes(`@/${importStem}`) ||
      otherSource.includes(`/${basename}'`) ||
      otherSource.includes(`/${basename}"`)
    ) {
      count += 1
    }
  }
  return count
}

const local_components = []
const local_hooks = []
const installed_blocks = []
const routes = []

for (const [relFile, source] of fileContents) {
  if (relFile.startsWith('src/components/ui/')) {
    installed_blocks.push(path.basename(relFile).replace(/\.[cm]?[tj]sx?$/, ''))
    continue
  }
  if (relFile.startsWith('src/routes/') || relFile.startsWith('src/router/')) {
    routes.push(relFile)
  }

  const exports = extractExports(source)
  if (exports.length === 0) continue

  const isHook =
    relFile.startsWith('src/hooks/') ||
    relFile.startsWith('src/composables/') ||
    exports.some((n) => /^use[A-Z]/.test(n))

  if (isHook) {
    const name =
      exports.find((n) => /^use[A-Z]/.test(n)) ??
      path.basename(relFile).replace(/\.[cm]?[tj]sx?$/, '')
    local_hooks.push({
      name,
      path: relFile,
      import_count: countImporters(relFile),
      params_signature: extractParamsSignature(source),
      used_apis: extractImports(source),
      summary: extractSummary(source),
    })
    continue
  }

  const isComponent =
    relFile.startsWith('src/components/') ||
    (relFile.endsWith('.tsx') && exports.some((n) => /^[A-Z]/.test(n)))

  if (isComponent) {
    const name =
      exports.find((n) => /^[A-Z]/.test(n)) ?? path.basename(relFile).replace(/\.[cm]?[tj]sx?$/, '')
    local_components.push({
      name,
      path: relFile,
      import_count: countImporters(relFile),
      props_keys: extractPropsKeys(source),
      used_primitives: extractImports(source),
      summary: extractSummary(source),
    })
  }
}

const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'))
const snapshot = {
  schema_version: '1.0',
  generated_at: new Date().toISOString(),
  app: pkg.name,
  commit_sha: readGitSha(),
  template_version: pkg.version ?? null,
  installed_blocks: [...new Set(installed_blocks)].toSorted(byCodeUnit),
  routes: routes.toSorted(byCodeUnit),
  features: await listDirNames(path.join(srcDir, 'features')),
  local_components: local_components.toSorted((a, b) => a.path.localeCompare(b.path)),
  local_hooks: local_hooks.toSorted((a, b) => a.path.localeCompare(b.path)),
}

const outDir = path.join(root, '.quiai')
await fs.mkdir(outDir, { recursive: true })
const outPath = path.join(outDir, 'app-manifest.json')
await fs.writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8')
console.log(
  `Generated ${path.relative(root, outPath)} (${local_components.length} components, ${local_hooks.length} hooks)`,
)
