import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { changelog } from './changelog.mjs'
import { gitCommit, gitCommitVerify } from './commit.mjs'
import { release } from './release.mjs'
import { loadCliOptions } from './config.mjs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const string = { type: 'string' }
const boolean = { type: 'boolean' }
const commands = new Map([
  [
    'git-commit',
    [gitCommit, { type: string, scope: string, description: string, breaking: boolean }],
  ],
  ['git-commit-verify', [gitCommitVerify, { file: string }]],
  ['changelog', [changelog, { total: { ...boolean, short: 't' }, stdout: boolean, tag: string }]],
  ['release', [release, { version: string }]],
  ['update-pkg', [updatePkg, {}]],
])

function updatePkg({ dryRun, config }) {
  const args = [...config.ncuCommandArgs, '--install', 'never', '--packageManager', 'pnpm']
  if (dryRun) {
    console.log('npm-check-updates', ...args)
    return
  }
  const require = createRequire(import.meta.url)
  const cli = join(dirname(require.resolve('npm-check-updates')), 'cli.js')
  execFileSync(process.execPath, [cli, ...args], { stdio: 'inherit' })
  const install = ['install', '--ignore-scripts']
  try {
    execFileSync('pnpm', install, { stdio: 'inherit' })
  } catch (error) {
    if (process.platform !== 'win32' || error.code !== 'ENOENT') throw error
    execFileSync('cmd.exe', ['/d', '/c', 'pnpm.cmd', ...install], { stdio: 'inherit' })
  }
}

async function main([command, ...args]) {
  if (!command || [command, ...args].some((arg) => arg === '--help' || arg === '-h')) {
    console.log(`node scripts/sa/index.mjs <command> [--dry-run] [-l=zh-cn|en-us]
  git-commit [--type feat --scope projects --description "..." [--breaking]]
  git-commit-verify [--file <commit-msg-path>]
  changelog [--total | --tag vX.Y.Z] [--stdout]
  release [--version patch|minor|major|X.Y.Z]
  update-pkg`)
    return
  }
  if (!commands.has(command)) throw new Error('Unknown command. See --help.')
  const [run, options] = commands.get(command)
  const { values } = parseArgs({
    args,
    options: { ...options, lang: { ...string, short: 'l' }, 'dry-run': boolean },
  })
  // Node parses the upstream "-l=zh-cn" shorthand as "=zh-cn".
  const lang = values.lang?.replace(/^=/, '') ?? 'en-us'
  if (!['en-us', 'zh-cn'].includes(lang)) throw new Error('Expected en-us or zh-cn')
  const config = await loadCliOptions()
  await run({ ...values, zh: lang === 'zh-cn', dryRun: values['dry-run'], config })
}

try {
  await main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
