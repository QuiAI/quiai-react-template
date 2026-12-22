import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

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

async function listFiles(dir, base = dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await listFiles(full, base)))
    } else if (entry.isFile()) {
      files.push(path.relative(base, full).replace(/\\/g, '/'))
    }
  }
  return files.toSorted(byCodeUnit)
}

function parseExports(source) {
  const names = new Set()
  for (const match of source.matchAll(/export\s+(?:type\s+)?\{([^}]+)\}/g)) {
    for (const part of match[1].split(',')) {
      const cleaned = part
        .replace(/^type\s+/, '')
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.trim()
      if (cleaned) names.add(cleaned)
    }
  }
  for (const match of source.matchAll(
    /export\s+(?:async\s+)?(?:function|const|let|class|interface|type)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g,
  )) {
    names.add(match[1])
  }
  return [...names].toSorted(byCodeUnit)
}

const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'))
const componentsConfig = JSON.parse(await fs.readFile(path.join(root, 'components.json'), 'utf8'))
const sdkIndex = await fs.readFile(path.join(root, 'src/sdk/index.ts'), 'utf8').catch(() => '')

const manifest = {
  schema_version: '1.0',
  generated_at: new Date().toISOString(),
  commit_sha: readGitSha(),
  repo: 'QuiAI/quiai-react-template',
  name: pkg.name,
  version: pkg.version,
  engines: pkg.engines ?? {},
  packageManager: pkg.packageManager ?? null,
  dependencies: pkg.dependencies ?? {},
  stack: {
    react: pkg.dependencies?.react ?? null,
    vite: pkg.devDependencies?.vite ?? null,
    typescript: pkg.devDependencies?.typescript ?? null,
    tailwindcss: pkg.devDependencies?.tailwindcss ?? null,
    base_ui: pkg.dependencies?.['@base-ui/react'] ?? null,
    tanstack_router: pkg.dependencies?.['@tanstack/react-router'] ?? null,
    tanstack_query: pkg.dependencies?.['@tanstack/react-query'] ?? null,
    tanstack_table: pkg.dependencies?.['@tanstack/react-table'] ?? null,
    zod: pkg.dependencies?.zod ?? null,
    vitest: pkg.devDependencies?.vitest ?? null,
    oxlint: pkg.devDependencies?.oxlint ?? null,
    oxfmt: pkg.devDependencies?.oxfmt ?? null,
  },
  registries: componentsConfig.registries ?? {},
  aliases: componentsConfig.aliases ?? {},
  sdk_exports: parseExports(sdkIndex),
  layouts: await listFiles(path.join(root, 'src/layouts'), root),
  hooks: await listFiles(path.join(root, 'src/hooks'), root),
  composables: await listFiles(path.join(root, 'src/composables'), root),
  scripts: Object.keys(pkg.scripts ?? {}).toSorted(byCodeUnit),
}

const outPath = path.join(root, 'template-manifest.json')
await fs.writeFile(outPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

const llmsLines = [
  `# ${manifest.name} (${manifest.version})`,
  '',
  `> Machine-readable template summary for QuiAI Forge (commit: ${manifest.commit_sha ?? 'working-tree'}).`,
  '',
  '## Stack',
  ...Object.entries(manifest.stack)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `- ${k}: \`${v}\``),
  '',
  '## SDK Exports (`@/sdk`)',
  ...manifest.sdk_exports.map((e) => `- \`${e}\``),
  '',
  '## Scripts',
  ...manifest.scripts.map((s) => `- \`pnpm ${s}\``),
  '',
]
await fs.writeFile(path.join(root, 'llms.txt'), llmsLines.join('\n'), 'utf8')
console.log(
  `Generated template-manifest.json and llms.txt (${manifest.sdk_exports.length} SDK exports)`,
)
