import type { Plugin } from 'vite'

export function setupHtmlPlugin(buildTime: string): Plugin {
  return {
    name: 'template-build-time',
    apply: 'build',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { name: 'buildTime', content: buildTime }, injectTo: 'head' }]
    },
  }
}
