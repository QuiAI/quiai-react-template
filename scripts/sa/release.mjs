import { writeFileSync } from 'node:fs'
import { document, notes, readFile, versionTag } from './changelog.mjs'
import { git, prompt } from './git.mjs'
import { versionBump } from 'bumpp'

function bump(current, requested) {
  const index = ['major', 'minor', 'patch'].indexOf(requested)
  const match = versionTag.exec('v' + current)
  if (!match) throw new Error('Invalid package.json version')
  const parts = match.slice(1).map(Number)
  if (!parts.every(Number.isSafeInteger)) throw new Error('Invalid package.json version')
  if (index !== -1) {
    parts[index]++
    parts.fill(0, index + 1)
    requested = parts.join('.')
  }
  const next = versionTag.exec('v' + requested)
  if (!next || requested.includes('-') || !next.slice(1).map(Number).every(Number.isSafeInteger))
    throw new Error('Expected patch, minor, major or X.Y.Z')
  const delta = next.slice(1).map((value, i) => Number(value) - Number(match[i + 1]))
  if (!(delta.find(Boolean) > 0)) throw new Error('Version must increase')
  return 'v' + requested
}

export async function release({ version, dryRun, zh, config }) {
  if (git('rev-parse', '--show-prefix')) throw new Error('Run release from the repository root')
  const path = 'package.json'
  const pkg = JSON.parse(readFile(path))
  if (version === undefined) {
    version = dryRun
      ? 'patch'
      : (await prompt([pkg.version + ' → patch / minor / major / X.Y.Z']))[0]
  }
  if (!dryRun && git('status', '--porcelain', '--untracked-files=normal')) {
    throw new Error(
      zh ? '请先清理工作区和暂存区' : 'Release requires a clean working tree and index',
    )
  }
  const tag = bump(pkg.version, version)
  if (git('tag', '--list', tag)) throw new Error('Tag already exists: ' + tag)
  const body = notes({ next: tag, zh, config })
  const { file, content } = document(body, { zh })
  const message = 'chore(projects): release ' + tag
  console.log(message + '\n' + body)
  if (dryRun) return

  // Same bumpp workflow as Soybean, with single-package files and local-only publication.
  await versionBump({
    files: [path],
    release: tag.slice(1),
    currentVersion: pkg.version,
    execute: () => {
      writeFileSync(file, content)
      git('add', '--', file)
    },
    all: true,
    tag: true,
    commit: 'chore(projects): release v%s',
    confirm: false,
    push: false,
    install: false,
    ignoreScripts: true,
  })
}
