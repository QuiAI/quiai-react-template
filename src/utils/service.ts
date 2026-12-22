import JSON5 from 'json5'

type ServiceEnv = Pick<
  ImportMetaEnv,
  'VITE_SERVICE_BASE_URL' | 'VITE_OTHER_SERVICE_BASE_URL' | 'VITE_API_BASE'
>

export function createServiceConfig(env: ServiceEnv) {
  const services: unknown = JSON5.parse(env.VITE_OTHER_SERVICE_BASE_URL || '{}')
  if (!services || typeof services !== 'object' || Array.isArray(services)) {
    throw new Error('VITE_OTHER_SERVICE_BASE_URL 应为 JSON 对象')
  }
  const other = Object.entries(services).map(([key, baseURL]) => {
    if (!/^[\w-]+$/.test(key) || key === 'default' || typeof baseURL !== 'string' || !baseURL) {
      throw new Error('无效的附加服务配置 ' + key)
    }
    return { key, baseURL, proxyPattern: '/proxy-' + key }
  })
  return { baseURL: env.VITE_SERVICE_BASE_URL || '', proxyPattern: '/proxy-default', other }
}

export function getServiceBaseURL(env: ServiceEnv, isProxy: boolean) {
  const config = createServiceConfig(env)
  const resolve = (item: { baseURL: string; proxyPattern: string }) =>
    isProxy && /^https?:\/\//i.test(item.baseURL) ? item.proxyPattern : item.baseURL
  return {
    baseURL: env.VITE_API_BASE ?? resolve(config),
    otherBaseURL: Object.fromEntries(config.other.map((item) => [item.key, resolve(item)])),
  }
}
