import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('./sa/index.mjs', import.meta.url))

function repo(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'sa-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  // The suite can itself run inside a Git hook. Never inherit its index or working tree.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)))
  env.GIT_CONFIG_NOSYSTEM = '1'
  env.GIT_CONFIG_GLOBAL = join(cwd, 'no-global-config')
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
  const write = (file, data) => writeFileSync(join(cwd, file), data)
  const read = (file) => readFileSync(join(cwd, file), 'utf8')
  const exists = (file) => existsSync(join(cwd, file))
  function run(args, { input = '', fails = false } = {}) {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd,
      env,
      input,
      encoding: 'utf8',
      timeout: 10000,
    })
    assert.equal(
      result.status,
      fails ? 1 : 0,
      result.stderr || result.stdout || String(result.error),
    )
    return (fails ? result.stderr : result.stdout).trim()
  }
  git('init', '--quiet', '--template=')
  git('config', 'user.name', 'SA Tests')
  git('config', 'user.email', 'sa@example.invalid')
  write('package.json', '{\n  "name": "fixture",\n  "version": "1.0.0"\n}\n')
  git('add', 'package.json')
  git('commit', '-m', 'feat: initial')
  return { git, run, write, read, exists }
}

await test('dry-run previews without staged files in both languages', (t) => {
  const { git, run } = repo(t)
  const before = git('rev-parse', 'HEAD')
  const args = ['git-commit', '--type', 'fix', '--scope', 'utils', '--description', 'preview']
  assert.equal(run([...args, '--dry-run']), 'fix(utils): preview')
  assert.match(
    run(['git-commit', '-l=zh-cn', '--dry-run'], { input: 'fix\nutils\n!预览\n' }),
    /fix\(utils\)!: 预览/,
  )
  assert.match(run(args, { fails: true }), /No staged files/)
  assert.equal(git('rev-parse', 'HEAD'), before)
  assert.equal(git('status', '--porcelain'), '')
})

await test('commit requires staged files, handles Chinese input, and commits only the index', (t) => {
  const { git, run, write, exists } = repo(t)
  assert.match(run(['git-commit', '-l=zh-cn'], { fails: true }), /暂存区没有文件/)
  write('added', 'a')
  git('add', 'added')
  write('other', 'b')
  const preview = run(['git-commit', '-l=zh-cn', '--dry-run'], { input: '1\nprojects\n! 迁移\n' })
  assert.match(preview, /请选择提交类型/)
  assert.match(preview, /feat\(projects\)!: 迁移/)
  assert.equal(git('diff', '--cached', '--name-only'), 'added')
  const args = ['git-commit', '--type', 'feat-wip', '--scope', 'deps', '--description']
  run([...args, 'bad\nline'], { fails: true })
  run([...args, '!  '], { fails: true })
  const literal = 'literal & echo injected > marker'
  run([...args, literal, '--breaking'])
  assert.equal(git('log', '-1', '--format=%s'), 'feat-wip(deps)!: ' + literal)
  assert.equal(exists('marker'), false)
  assert.equal(git('status', '--porcelain'), '?? other')
})

await test('commit-msg hook verifies only the subject and respects upstream exemptions', (t) => {
  const { run, write } = repo(t)
  const verify = ['git-commit-verify']
  run(verify)
  for (const subject of [
    'feat-wip(hooks)!: update',
    'Merge branch main',
    'Merge pull request #1',
    'Revert "x"',
    'squash! abc',
    'fixup! abc',
    'amend! abc',
    'Auto-merged main into next',
  ]) {
    write('msg', subject)
    run([...verify, '--file', 'msg'])
  }
  write('.git/COMMIT_EDITMSG', 'bad subject\n\nfix: valid body')
  assert.match(run([...verify, '-l=zh-cn'], { fails: true }), /提交信息/)
  write('msg', 'fix:   ')
  assert.match(run([...verify, '--file=msg'], { fails: true }), /Conventional Commits/)
})

await test('release previews, checks a clean tree, updates the manifest and tags locally', (t) => {
  const { run, git, read, exists, write } = repo(t)
  git('tag', '-a', 'v1.0.0', '-m', 'start')
  git('commit', '--allow-empty', '-m', 'feat(hooks)!: change API')
  const before = git('rev-parse', 'HEAD')
  assert.match(run(['release', '--dry-run']), /release v1\.0\.1/)
  assert.equal(git('rev-parse', 'HEAD'), before)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(exists('CHANGELOG.md'), false)
  run(['release', '--version', '0.5.0'], { fails: true })
  write('local', 'pending')
  git('add', 'local')
  assert.match(run(['release', '--version', 'minor'], { fails: true }), /clean/)
  assert.equal(git('diff', '--cached', '--name-only'), 'local')
  git('commit', '-m', 'fix(utils): handle input')
  run(['release', '--version', 'minor'])
  assert.equal(JSON.parse(read('package.json')).version, '1.1.0')
  assert.equal(git('log', '-1', '--format=%s'), 'chore(projects): release v1.1.0')
  assert.equal(git('rev-parse', 'HEAD'), git('rev-parse', 'refs/tags/v1.1.0^{}'))
  assert.equal(git('status', '--porcelain'), '')
  const notes = run(['changelog', '--stdout'])
  assert.match(notes, /Breaking Changes/)
  assert.match(notes, /handle input/)
  assert.doesNotMatch(notes, /initial|release v1\.1\.0/)
  assert.equal(read('CHANGELOG.md').trim(), '# Changelog\n\n' + notes)
  git('tag', 'v1.1.1')
  assert.match(run(['release', '--version', 'patch'], { fails: true }), /already exists/)
  assert.equal(git('status', '--porcelain'), '')
})

await test('CI notes isolate historical ranges and total includes unreleased and first release', (t) => {
  const { git, run, read, exists } = repo(t)
  git('tag', 'v1.0.0')
  git('commit', '--allow-empty', '-m', 'docs: second')
  git('tag', '-a', 'v1.0.1', '-m', 'second')
  git('commit', '--allow-empty', '-m', 'fix: third')
  const notes = run(['changelog', '--stdout', '--tag', 'v1.0.1'])
  assert.match(notes, /second/)
  assert.equal(exists('CHANGELOG.md'), false)
  assert.doesNotMatch(notes, /initial|third/)
  assert.match(run(['changelog', '--tag=v1.0.0']), /initial/)
  assert.match(run(['changelog', '--dry-run']), /third/)
  assert.equal(exists('CHANGELOG.md'), false)
  run(['changelog', '-t'])
  const total = read('CHANGELOG.md')
  assert.match(total, /Unreleased.*third.*v1\.0\.1.*second.*v1\.0\.0.*initial/s)
  run(['changelog'])
  assert.equal(read('CHANGELOG.md'), total)
  run(['changelog', '-l=zh-cn'])
  assert.match(read('CHANGELOG.zh_CN.md'), /^# 更新日志/)
})

await test('rejects unsafe command options, invalid refs and versions before writes', (t) => {
  const { git, run, exists } = repo(t)
  for (const args of [
    ['release', '--execute', 'echo x > marker'],
    ['release', '--push'],
    ['release', '--version', '1.2.0 & echo x > marker'],
    ['changelog', '--tag', '--all'],
    ['changelog', '--tag=HEAD~2'],
    ['update-pkg', '--shell-mode'],
    ['update-pkg', '; echo x > marker'],
  ])
    run(args, { fails: true })
  assert.match(
    run(['update-pkg', '--dry-run']),
    /npm-check-updates --deep -u --install never --packageManager pnpm/,
  )
  assert.equal(exists('marker'), false)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('tag'), '')
})
