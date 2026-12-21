import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline'

export function git(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 32 * 1024 * 1024,
  }).trimEnd()
}

export async function prompt(questions) {
  const input = createInterface({ input: process.stdin, output: process.stdout })
  const lines = input[Symbol.asyncIterator]()
  const answers = []
  try {
    for (const question of questions) {
      process.stdout.write(question + ' > ')
      const { value, done } = await lines.next()
      if (done) throw new Error('Cancelled / 已取消')
      answers.push(value.trim())
    }
  } finally {
    input.close()
  }
  return answers
}
