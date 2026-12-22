import { defineConfig } from 'oxlint'

export default defineConfig({
  plugins: ['typescript', 'react', 'unicorn', 'oxc'],
  categories: {
    correctness: 'error',
    suspicious: 'warn',
  },
  options: {
    typeAware: true,
  },
  ignorePatterns: ['dist', 'node_modules', '.quiai', 'public'],
})
