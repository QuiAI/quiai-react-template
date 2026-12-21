import { readFileSync } from 'node:fs'
import { git, prompt } from './git.mjs'

// Soybean Admin v2.3.1 packages/scripts/src/locales and commands/git-commit.
const types = [
  ['feat', 'New feature', '新功能'],
  ['feat-wip', 'Work in progress', '开发中的功能'],
  ['fix', 'Bug fix', '修复缺陷'],
  ['docs', 'Documentation', '文档'],
  ['typo', 'Corrections', '勘误'],
  ['style', 'Code style', '代码风格'],
  ['refactor', 'Refactoring', '重构'],
  ['perf', 'Performance', '性能提升'],
  ['optimize', 'Code quality', '代码优化'],
  ['test', 'Tests', '测试'],
  ['build', 'Build or dependencies', '构建或依赖'],
  ['ci', 'CI configuration', '持续集成'],
  ['chore', 'Maintenance', '维护'],
  ['revert', 'Revert a commit', '还原提交'],
]
const scopes = [
  ['projects', 'Project', '项目'],
  ['packages', 'Packages', '包'],
  ['components', 'Components', '组件'],
  ['hooks', 'Hooks', '钩子函数'],
  ['utils', 'Utilities', '工具函数'],
  ['types', 'Type declarations', '类型声明'],
  ['styles', 'Styles', '样式'],
  ['deps', 'Dependencies', '项目依赖'],
  ['release', 'Release', '发布版本'],
  ['other', 'Other', '其他'],
]

function menu(choices, label, zh) {
  const rows = choices.map(([key, en, cn], i) => `${i + 1}. ${key.padEnd(12)} ${zh ? cn : en}`)
  return [...rows, label].join('\n')
}

function choice(choices, value) {
  return choices.find(([key], i) => key === value || String(i + 1) === value)?.[0]
}

export async function gitCommit({ type, scope, description, breaking, dryRun, zh }) {
  if (!dryRun && !git('diff', '--cached', '--name-only')) {
    throw new Error(
      zh ? '暂存区没有文件，请先使用 git add 添加文件' : 'No staged files. Use git add first.',
    )
  }
  if (type === undefined && scope === undefined && description === undefined) {
    ;[type, scope, description] = await prompt([
      menu(types, zh ? '请选择提交类型' : 'Select a type', zh),
      menu(scopes, zh ? '请选择提交范围' : 'Select a scope', zh),
      zh
        ? '请输入描述信息（! 开头表示破坏性改动）'
        : 'Description (prefix ! for a breaking change)',
    ])
  }
  const kind = choice(types, type)
  const area = choice(scopes, scope)
  const subject = description?.trim().replace(/^!/, '').trim()
  if (!kind || !area || !subject || /[\r\n]/.test(description)) {
    throw new Error(
      zh
        ? '请指定有效类型、范围和单行描述'
        : 'Expected valid --type, --scope and single-line --description',
    )
  }
  const mark = breaking || description.trimStart().startsWith('!') ? '!' : ''
  const message = `${kind}(${area})${mark}: ${subject}`
  console.log(dryRun ? message : git('commit', '-m', message))
}

const ignores = [
  /^Merge (?:pull request|branch |tag |remote-tracking branch|.+ into )/,
  /^[Rr]evert /,
  /^(?:amend|fixup|squash)!/,
  /^Merged (?:.+ (?:in|into) |PR .+: )/,
  /^Automatic merge/,
  /^Auto-merged .+ into /,
]

export function gitCommitVerify({ file, zh }) {
  const path = file ?? git('rev-parse', '--git-path', 'COMMIT_EDITMSG')
  const [subject] = readFileSync(path, 'utf8').trim().split(/\r?\n/)
  if (ignores.some((pattern) => pattern.test(subject))) return
  if (!/^[a-z]+(?:-[a-z]+)*(?:\([^)]+\))?!?: \S/i.test(subject)) {
    throw new Error(
      zh
        ? 'git 提交信息必须符合 Conventional Commits 标准'
        : 'Git commit message must follow Conventional Commits',
    )
  }
}
