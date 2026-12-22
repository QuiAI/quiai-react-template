import { z } from 'zod'
import { loadEnv } from 'vite'
import { createEnv } from '@t3-oss/env-core'

const flag = z.enum(['Y', 'N'])
const schema = z.object({
  VITE_ICON_PREFIX: z.string(),
  VITE_ICONIFY_URL: z.string().optional(),
  VITE_ICON_LOCAL_PREFIX: z.string(),
  VITE_AUTH_ROUTE_MODE: z.enum(['static', 'dynamic']),
  VITE_SERVICE_SUCCESS_CODE: z.string(),
  VITE_SERVICE_TIMEOUT_MS: z
    .string()
    .regex(/^[1-9]\d*$/)
    .refine((value) => Number(value) <= 2_147_483_647),
  VITE_SERVICE_SILENT_CODES: z.string(),
  VITE_SERVICE_LOGOUT_CODES: z.string(),
  VITE_SERVICE_MODAL_LOGOUT_CODES: z.string(),
  VITE_SERVICE_EXPIRED_TOKEN_CODES: z.string(),
  VITE_STATIC_SUPER_ROLE: z.string(),
  VITE_STORAGE_PREFIX: z.string(),
  VITE_AUTOMATICALLY_DETECT_UPDATE: flag,
  VITE_BASE_URL: z.string().startsWith('/').endsWith('/'),
  VITE_APP_TITLE: z.string().min(1),
  VITE_APP_NAME: z.string().min(1),
  VITE_APP_TITLE_EN: z.string().min(1),
  VITE_APP_DESC: z.string(),
  VITE_ROUTER_HISTORY_MODE: z.enum(['history', 'hash', 'memory']),
  VITE_ROUTE_HOME: z.string().min(1),
  VITE_MENU_ICON: z.string(),
  VITE_SERVICE_BASE_URL: z.string().optional(),
  VITE_OTHER_SERVICE_BASE_URL: z.string().optional(),
  VITE_API_BASE: z.string().optional(),
  VITE_SENTRY_DSN: z.string().optional(),
  VITE_HTTP_PROXY: flag,
  VITE_PROXY_LOG: flag,
  VITE_SOURCE_MAP: flag,
  VITE_TEMPLATE_PREVIEW: flag,
  VITE_MOCK_ENABLED: flag,
  VITE_LOGIN_IMAGE_CAPTCHA: flag,
  VITE_LOGIN_TERMS_URL: z.string().optional(),
  VITE_LOGIN_PRIVACY_URL: z.string().optional(),
})

export type TemplateEnv = Readonly<z.infer<typeof schema>>

// 构建配置与客户端环境变量共用同一份字段定义。
export function getServiceEnvConfig(mode: string, root: string) {
  return createEnv({
    clientPrefix: 'VITE_',
    client: schema.shape,
    runtimeEnv: loadEnv(mode, root),
    isServer: true,
  })
}
