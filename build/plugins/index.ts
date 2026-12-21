import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import { setupHtmlPlugin } from './html'

export function setupVitePlugins(buildTime: string) {
  return [
    react(),
    tailwindcss(),
    svgr({
      svgrOptions: {
        icon: true,
        svgo: true,
        svgoConfig: { plugins: [{ name: 'convertColors', params: { currentColor: true } }] },
      },
    }),
    setupHtmlPlugin(buildTime),
  ]
}
