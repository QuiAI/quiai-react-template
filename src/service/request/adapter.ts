import { ServiceError } from './errors'
import { request } from './index'

export interface BackendResultConfig {
  codeKey: string
  dataKey: string
  msgKey: string
  successCode: string | number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function areArgs<Args extends unknown[]>(
  values: unknown[],
  adapt: (...args: Args) => unknown,
): values is Args {
  return typeof adapt === 'function'
}

export function normalizeBackendResult<T>(
  data: unknown,
  config: BackendResultConfig,
): App.Service.Response<T>
export function normalizeBackendResult(
  data: unknown,
  config: BackendResultConfig,
): App.Service.Response<unknown> {
  if (!isRecord(data)) throw new ServiceError('INVALID_RESPONSE', '响应数据格式不正确')
  const code = data[config.codeKey]
  if (typeof code !== 'string' && typeof code !== 'number')
    throw new ServiceError('INVALID_RESPONSE', '响应缺少业务状态码')
  const msg = data[config.msgKey]
  return {
    code:
      String(code) === String(config.successCode)
        ? import.meta.env.VITE_SERVICE_SUCCESS_CODE
        : code,
    msg: typeof msg === 'string' ? msg : '',
    data: data[config.dataKey],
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
  const values = results.map((item) => item.data)
  if (!areArgs(values, adapt))
    return { data: null, error: new ServiceError('INVALID_ARGS', '参数数量不匹配') }
  return { data: adapt(...values), error: null }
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
