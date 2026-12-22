import { toast } from 'sonner'
import {
  DEFAULT_REQUEST_ERROR_CODE,
  DEFAULT_REQUEST_ERROR_MSG,
  ERROR_MSG_DURATION,
  ERROR_STATUS,
  NETWORK_ERROR_CODE,
  NETWORK_ERROR_MSG,
  REQUEST_TIMEOUT_CODE,
  REQUEST_TIMEOUT_MSG,
} from '@/constants/service'

type ErrorType = 'network' | 'timeout' | 'http' | 'backend' | 'cancelled' | 'unknown'

export class ServiceError extends Error {
  readonly code: string
  readonly type: ErrorType
  readonly silent: boolean

  constructor(code: string, message: string, type: ErrorType = 'backend', silent = false) {
    super(message)
    this.code = code
    this.type = type
    this.silent = silent
    this.name = 'ServiceError'
  }
}

export function responseError(response: Pick<Response, 'status' | 'statusText'>) {
  return new ServiceError(
    String(response.status),
    ERROR_STATUS[response.status] ?? (response.statusText || DEFAULT_REQUEST_ERROR_MSG),
    'http',
  )
}

export function normalizeRequestError(
  cause: unknown,
  online = globalThis.navigator?.onLine ?? true,
): ServiceError {
  if (cause instanceof ServiceError) return cause
  if (cause instanceof Error && cause.name === 'TimeoutError')
    return new ServiceError(REQUEST_TIMEOUT_CODE, REQUEST_TIMEOUT_MSG, 'timeout')
  if (cause instanceof Error && cause.name === 'AbortError')
    return new ServiceError('CANCELLED', cause.message, 'cancelled', true)
  if (!online || cause instanceof TypeError)
    return new ServiceError(NETWORK_ERROR_CODE, NETWORK_ERROR_MSG, 'network')
  return new ServiceError(
    DEFAULT_REQUEST_ERROR_CODE,
    cause instanceof Error ? cause.message : DEFAULT_REQUEST_ERROR_MSG,
    'unknown',
  )
}

/** Suppress duplicate errors by code during the message's visible lifetime. */
export function createErrorReporter(
  show: (message: string) => void,
  silentCodes: readonly string[] = [],
  duration = ERROR_MSG_DURATION,
) {
  const recent = new Map<string, number>()
  return (error: ServiceError, now = Date.now()) => {
    for (const [code, deadline] of recent) if (deadline <= now) recent.delete(code)
    if (
      !error.message ||
      error.silent ||
      silentCodes.includes(error.code) ||
      recent.has(error.code)
    )
      return false
    recent.set(error.code, now + duration)
    show(error.message)
    return true
  }
}

export const showRequestError = createErrorReporter(
  (message) => toast.error(message, { duration: ERROR_MSG_DURATION }),
  (import.meta.env.VITE_SERVICE_SILENT_CODES ?? '').split(',').filter(Boolean),
)
