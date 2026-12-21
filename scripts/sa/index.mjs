import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { changelog } from './changelog.mjs'
import { gitCommit, gitCommitVerify } from './commit.mjs'
import { release } from './release.mjs'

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

function updatePkg({ dryRun }) {
  const args = ['update', '--latest', '--recursive', '--ignore-scripts']
  if (dryRun) return console.log('pnpm', ...args)
  try {
    execFileSync('pnpm', args, { stdio: 'inherit' })
  } catch (error) {
    if (process.platform !== 'win32' || error.code !== 'ENOENT') throw error
    // Windows Corepack installations can provide only a .cmd shim. All arguments are constants.
    execFileSync('cmd.exe', ['/d', '/c', 'pnpm.cmd', ...args], { stdio: 'inherit' })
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
  await run({ ...values, zh: lang === 'zh-cn', dryRun: values['dry-run'] })
}

try {
  await main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
