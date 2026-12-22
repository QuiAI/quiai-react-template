import { defineConfig } from 'vite'
import { getServiceEnvConfig } from './.env-config'
import { createViteProxy, getBuildTime } from './build/config'
import { setupVitePlugins } from './build/plugins'
import { getServiceBaseURL } from './src/utils/service'
import { getRootPath, getSrcPath } from './build/utils'

export default defineConfig(({ mode, command, isPreview }) => {
  const root = getRootPath()
  const env = getServiceEnvConfig(mode, root)
  const dev = command === 'serve' && !isPreview
  const buildTime = getBuildTime()
  const { baseURL, otherBaseURL } = getServiceBaseURL(env, dev && env.VITE_HTTP_PROXY === 'Y')
  return {
    base: env.VITE_BASE_URL,
    resolve: { alias: { '~': root, '@': getSrcPath() } },
    plugins: setupVitePlugins(buildTime),
    define: {
      BUILD_TIME: JSON.stringify(buildTime),
      'import.meta.env.VITE_API_BASE': JSON.stringify(baseURL),
      OTHER_SERVICE_BASE_URLS: JSON.stringify(otherBaseURL),
    },
    server: { host: '127.0.0.1', proxy: createViteProxy(env, dev) },
    preview: { host: '127.0.0.1' },
    build: {
      sourcemap: env.VITE_SOURCE_MAP === 'Y',
      reportCompressedSize: false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              { name: 'tanstack-vendor', test: /node_modules[\\/]@tanstack[\\/]/, priority: 20 },
              {
                name: 'ui-vendor',
                test: /node_modules[\\/](@base-ui|radix-ui|lucide-react)[\\/]/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
  }
})
