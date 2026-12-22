import { lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { git } from './git.mjs'
import { isValidVersion } from '@soybeanjs/changelog'

export const versionTag =
  /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*)?$/

function history(tag) {
  if (tag !== undefined && (!versionTag.test(tag) || !isValidVersion(tag)))
    throw new Error('Expected --tag vX.Y.Z')
  const ref = tag ? 'refs/tags/' + tag : 'HEAD'
  const log = git(
    'log',
    '--first-parent',
    '--decorate=full',
    '--decorate-refs=refs/tags/v*',
    '--format=%H%x09%cs%x09%D',
    ref,
    '--',
  )
  const releases = []
  for (const line of log.split('\n')) {
    const [hash, date, refs = ''] = line.split('\t')
    const name = refs
      .split(', ')
      .map((r) => r.replace(/^tag: refs\/tags\//, ''))
      .find((r) => versionTag.test(r))
    if (name || !releases.length) releases.push({ hash, date, name })
  }
  if (tag) releases[0].name = tag
  return releases
}

function entryRow(line, name, zh, options) {
  if (!line) return null
  const [id, ...parts] = line.split('\t')
  const subject = parts.join(' ')
  if (subject === 'chore(projects): release ' + name) return null
  const [, type, scope, breaking, text] = /^([\w-]+)(?:\(([^)]+)\))?(!)?: (.+)$/.exec(subject) ?? []
  const group = breaking
    ? (options.titles?.breakingChanges ?? (zh ? '破坏性变更' : 'Breaking Changes'))
    : (options.types?.[type] ?? type) || (zh ? '其他' : 'Other')
  const prefix = scope ? '**' + scope + '**: ' : ''
  return { group, row: `- ${prefix}${text ?? subject} (${id})` }
}

function section({ hash, date, name }, previous, zh, options = {}) {
  const range = previous ? previous.hash + '..' + hash : hash
  const log = git('log', '--no-merges', '--format=%h%x09%s', range, '--')
  const groups = new Map()
  for (const line of log.split('\n')) {
    const entry = entryRow(line, name, zh, options)
    if (!entry) continue
    if (!groups.has(entry.group)) groups.set(entry.group, [])
    groups.get(entry.group).push(entry.row)
  }
  const body = Array.from(
    groups,
    ([title, rows]) => '### ' + title + '\n\n' + rows.join('\n'),
  ).join('\n\n')
  return `## ${name ?? 'Unreleased'} (${date})\n\n${body || (zh ? '无变更' : 'No changes')}`
}

export function notes({ tag, total, zh, next, config }) {
  if (total && tag !== undefined) throw new Error('Choose --total or --tag')
  const entries = history(tag)
  if (next) {
    if (entries[0].name) entries.unshift({ ...entries[0] })
    entries[0].name = next
    const now = new Date()
    // Git's %cs uses the committer's local date.
    entries[0].date = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10)
  }
  return entries
    .slice(0, total ? entries.length : 1)
    .map((entry, i) => section(entry, entries[i + 1], zh, config?.changelogOptions))
    .join('\n\n')
}

export function readFile(path) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (!stat) return ''
  if (!stat.isFile() || stat.nlink > 1) throw new Error('Unsafe file: ' + path)
  return readFileSync(path, 'utf8')
}

// Accept both plain headings and upstream Markdown compare links.
const heading = (text) => /^## \[?([^\]\s]+)/.exec(text)?.[1]

export function document(body, { total, zh }) {
  const file = zh ? 'CHANGELOG.zh_CN.md' : 'CHANGELOG.md'
  const old = readFile(file)
  const title = zh ? '# 更新日志' : '# Changelog'
  const [header, ...sections] = old.split(/(?=^## )/m)
  const replace = ['Unreleased', heading(body)]
  const rest = total ? [] : sections.filter((s) => !replace.includes(heading(s)))
  return {
    file,
    content: [header.trim() || title, body, ...rest.map((s) => s.trim())].join('\n\n') + '\n',
  }
}

export function changelog(options) {
  const body = notes(options)
  if (options.stdout || options.tag || options.dryRun) {
    console.log(body)
    return
  }
  const { file, content } = document(body, options)
  writeFileSync(file, content)
  console.log(file)
}
