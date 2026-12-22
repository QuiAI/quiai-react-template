import createFetchClient, { type ClientOptions, type Middleware } from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { useAuthStore } from './auth'
import type { paths } from './schema'
import { telemetry } from './telemetry'
import { REQUEST_TIMEOUT } from '@/constants/service'
import { normalizeRequestError, responseError, showRequestError } from '@/service/request/errors'
import { createBodySerializer } from '@/service/request/transform'

/**
 * Internal opt-out header to suppress automatic global error toasts on a single request.
 * Stripped before the network fetch is sent so it never triggers CORS preflight.
 */
export const SILENT_ERROR_HEADER = 'X-Silent-Error'

function createAuthAndErrorMiddleware(silentErrors: boolean): Middleware {
  return {
    async onRequest({ request }) {
      const token = useAuthStore.getState().token
      if (token) {
        request.headers.set('Authorization', `Bearer ${token}`)
      }
      return request
    },
    async onResponse({ request, response }) {
      if (!response.ok) {
        if (
          response.status === 401 &&
          request.headers.get('Authorization') === 'Bearer ' + useAuthStore.getState().token
        ) {
          useAuthStore.getState().clearSession()
        }
        const error = responseError(response)
        const isSilent = silentErrors || request.headers.has(SILENT_ERROR_HEADER)
        if (!isSilent) showRequestError(error)
        telemetry.captureError(error, { status: response.status })
      }
      return response
    },
  }
}

class EncodedRequest extends Request {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    if (init?.body instanceof FormData || init?.body instanceof URLSearchParams) {
      const headers = new Headers(init.headers)
      // Let the platform add the multipart boundary or form encoding Content-Type.
      headers.delete('Content-Type')
      super(input, { ...init, headers })
    } else {
      super(input, init)
    }
  }
}

export function createApiClient<Paths extends object = paths>(
  baseURL: string,
  options: Omit<ClientOptions, 'baseUrl' | 'fetch'> & {
    timeoutMs?: number
    authenticated?: boolean
    silentErrors?: boolean
  } = {},
) {
  const {
    timeoutMs = Number(import.meta.env.VITE_SERVICE_TIMEOUT_MS) || REQUEST_TIMEOUT,
    authenticated = true,
    silentErrors = false,
    ...rest
  } = options
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > 2_147_483_647) {
    throw new RangeError('Invalid request timeout')
  }
  const client = createFetchClient<Paths>({
    Request: EncodedRequest,
    bodySerializer(body: unknown, headers?: Headers) {
      if (body instanceof FormData || body instanceof URLSearchParams) return body
      const contentType = headers?.get('Content-Type') ?? 'application/json'
      return createBodySerializer(contentType)(body)
    },
    ...rest,
    baseUrl: baseURL,
    async fetch(request) {
      const isSilent = silentErrors || request.headers.has(SILENT_ERROR_HEADER)
      const headers = request.headers.has(SILENT_ERROR_HEADER)
        ? (() => {
            const next = new Headers(request.headers)
            next.delete(SILENT_ERROR_HEADER)
            return next
          })()
        : undefined
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs)])
      try {
        return await fetch(new Request(request, headers ? { headers, signal } : { signal }))
      } catch (cause) {
        const reason = signal.aborted ? signal.reason : cause
        if (reason instanceof Error && reason.name === 'AbortError') throw reason
        const error = normalizeRequestError(reason)
        if (!isSilent) showRequestError(error)
        throw error
      }
    },
  })
  if (authenticated) client.use(createAuthAndErrorMiddleware(silentErrors))
  else
    client.use({
      onResponse({ request, response }) {
        const isSilent = silentErrors || request.headers.has(SILENT_ERROR_HEADER)
        if (!response.ok && !isSilent) showRequestError(responseError(response))
        return response
      },
    })
  return client
}

export function createServiceClient<Paths extends object = paths>(
  key: string,
  options?: Parameters<typeof createApiClient<Paths>>[1],
) {
  const baseURL = Object.hasOwn(OTHER_SERVICE_BASE_URLS, key)
    ? OTHER_SERVICE_BASE_URLS[key]
    : undefined
  if (!baseURL) throw new Error('Unknown service: ' + key)
  return createApiClient<Paths>(baseURL, options)
}

export const fetchClient = createApiClient(import.meta.env.VITE_API_BASE ?? '')
export const $api = createClient(fetchClient)
