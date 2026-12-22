import createFetchClient, { type ClientOptions, type Middleware } from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { useAuthStore } from './auth'
import type { paths } from './schema'
import { telemetry } from './telemetry'
import { REQUEST_TIMEOUT } from '@/constants/service'
import { normalizeRequestError, responseError, showRequestError } from '@/service/request/errors'
import { createBodySerializer } from '@/service/request/transform'

const authAndErrorMiddleware: Middleware = {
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
      showRequestError(error)
      telemetry.captureError(error, { status: response.status })
    }
    return response
  },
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
  } = {},
) {
  const {
    timeoutMs = Number(import.meta.env.VITE_SERVICE_TIMEOUT_MS) || REQUEST_TIMEOUT,
    authenticated = true,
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
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs)])
      try {
        return await fetch(new Request(request, { signal }))
      } catch (cause) {
        const reason = signal.aborted ? signal.reason : cause
        if (reason instanceof Error && reason.name === 'AbortError') throw reason
        const error = normalizeRequestError(reason)
        showRequestError(error)
        throw error
      }
    },
  })
  if (authenticated) client.use(authAndErrorMiddleware)
  else
    client.use({
      onResponse({ response }) {
        if (!response.ok) showRequestError(responseError(response))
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

export const fetchClient = createApiClient<paths>(import.meta.env.VITE_API_BASE ?? '')
export const $api = createClient(fetchClient)
