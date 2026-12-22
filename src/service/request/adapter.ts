import { ServiceError } from './errors'
import { request } from './index'

export interface BackendResultConfig {
  codeKey: string
  dataKey: string
  msgKey: string
  successCode: string | number
}

export function normalizeBackendResult<T>(
  data: unknown,
  config: BackendResultConfig,
): App.Service.Response<T> {
  if (!data || typeof data !== 'object')
    throw new ServiceError('INVALID_RESPONSE', '响应数据格式不正确')
  const record = data as Record<string, unknown>
  const code = record[config.codeKey]
  if (typeof code !== 'string' && typeof code !== 'number')
    throw new ServiceError('INVALID_RESPONSE', '响应缺少业务状态码')
  return {
    code:
      String(code) === String(config.successCode)
        ? import.meta.env.VITE_SERVICE_SUCCESS_CODE
        : code,
    msg: typeof record[config.msgKey] === 'string' ? (record[config.msgKey] as string) : '',
    data: record[config.dataKey] as T,
  }
}

export type RequestResult<T> = { data: T; error: null } | { data: null; error: Error }
type Results<T extends readonly unknown[]> = { [K in keyof T]: RequestResult<T[K]> }

/** Adapt multiple service results, propagating the first failure without invoking the adapter. */
export function adapter<Args extends unknown[], Result>(
  adapt: (...args: Args) => Result,
  ...results: Results<Args>
): RequestResult<Result> {
  const failure = results.find((item) => item.error)
  if (failure?.error) return { data: null, error: failure.error }
  return { data: adapt(...(results.map((item) => item.data) as Args)), error: null }
}

export function requestWithConfig<T>(
  send: () => Promise<{ data?: unknown; response: Response }>,
  config: BackendResultConfig,
  auth = true,
) {
  return request(async () => {
    const reply = await send()
    return {
      ...reply,
      data: reply.response.ok ? normalizeBackendResult<T>(reply.data, config) : undefined,
    }
  }, auth)
}
