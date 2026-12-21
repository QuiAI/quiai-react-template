import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { getServiceEnvConfig } from './.env-config'
import { createViteProxy, getBuildTime } from './build/config'
import { setupVitePlugins } from './build/plugins'
import { getServiceBaseURL } from './src/utils/service'

export default defineConfig(({ mode, command, isPreview }) => {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const env = getServiceEnvConfig(mode, root)
  const dev = command === 'serve' && !isPreview
  const buildTime = getBuildTime()
  const { baseURL } = getServiceBaseURL(env, dev && env.VITE_HTTP_PROXY === 'Y')
  return {
    base: env.VITE_BASE_URL,
    resolve: { alias: { '~': root, '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    plugins: setupVitePlugins(buildTime),
    define: {
      BUILD_TIME: JSON.stringify(buildTime),
      'import.meta.env.VITE_API_BASE': JSON.stringify(baseURL),
    },
    server: { host: '127.0.0.1', proxy: createViteProxy(env, dev) },
    preview: { host: '127.0.0.1' },
    build: {
      sourcemap: env.VITE_SOURCE_MAP === 'Y',
      reportCompressedSize: false,
      commonjsOptions: { ignoreTryCatch: false },
    },
  }
})
