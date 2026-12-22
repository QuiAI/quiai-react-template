import { defineConfig } from 'oxfmt'

export default defineConfig({
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  endOfLine: 'lf',
  sortPackageJson: { sortScripts: true },
  overrides: [
    {
      files: ['**/*.json', '**/*.jsonc'],
      options: { trailingComma: 'none' },
    },
  ],
  ignorePatterns: [
    'dist',
    'node_modules',
    'pnpm-lock.yaml',
    '.quiai',
    'AGENTS.md',
    'CLAUDE.md',
    'docs/ARCHITECTURE_DECISIONS.md',
  ],
})
