import type { TemplateEnv } from '../../.env-config'

declare global {
  interface ImportMetaEnv extends TemplateEnv {}
  const BUILD_TIME: string
  const OTHER_SERVICE_BASE_URLS: Record<string, string>
}
