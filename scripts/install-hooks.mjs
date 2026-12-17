import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

if (!process.env.CI && !process.env.SKIP_INSTALL_SIMPLE_GIT_HOOKS) {
  const git = spawnSync('git', ['rev-parse', '--show-prefix'], { encoding: 'utf8' })
  if (git.status === 0 && git.stdout.trim() === '') {
    const require = createRequire(import.meta.url)
    const cli = require.resolve('simple-git-hooks/cli.js')
    const result = spawnSync(process.execPath, [cli], { stdio: 'inherit' })
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  }
}
