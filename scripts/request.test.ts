import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useRequest } from '@/hooks/use-request'
import { fetchClient } from '@/sdk'
import {
  cancelAllRequest,
  cancelRequest,
  createFlatRequest,
  flatRequest,
} from '@/service/request/flat'
import { createRequest, ServiceError } from '@/service/request/shared'

const success = import.meta.env.VITE_SERVICE_SUCCESS_CODE
function reply(code = success) {
  return { response: new Response(), data: { code, data: false, msg: 'fixture' } }
}

const failed = await flatRequest(async () => reply('denied'))
assert.equal(failed.data, null)
assert.ok(failed.error instanceof ServiceError)
assert.equal(failed.error.code, 'denied')
assert.equal(failed.response?.status, 200)
const http = await flatRequest(async () => ({ response: new Response(null, { status: 503 }) }))
assert.ok(http.error instanceof ServiceError)
assert.equal(http.error.code, '503')
const offline = new Error('offline')
const normalized = (await flatRequest(() => Promise.reject(offline))).error
assert.ok(normalized instanceof ServiceError)
assert.equal(normalized.message, offline.message)

const signals: AbortSignal[] = []
function wait(signal: AbortSignal) {
  signals.push(signal)
  return new Promise<never>(() => {})
}
const first = flatRequest(wait, { id: 'first' })
const second = flatRequest(wait)
const isolated = createFlatRequest()
const third = isolated(wait, { id: 'first' })
cancelRequest('first')
assert.equal((await first).error?.name, 'AbortError')
assert.deepEqual(
  signals.map((signal) => signal.aborted),
  [true, false, false],
)
cancelAllRequest()
assert.equal((await second).error?.name, 'AbortError')
assert.equal(signals[2]?.aborted, false)
isolated.cancelAllRequest()
assert.equal((await third).error?.name, 'AbortError')
const cancelled = await flatRequest(wait, { signal: AbortSignal.abort() })
assert.equal(cancelled.error?.name, 'AbortError')
assert.equal(signals.length, 3)

// 一项取消不能中断其他请求的续期，取消项也不应被重放。
let token = 'old'
let renewals = 0
let release!: () => void
const gate = new Promise<void>((resolve) => {
  release = resolve
})
const local = createFlatRequest(
  createRequest({
    token: () => token,
    generation: () => 1,
    logout: () => assert.fail('unexpected logout'),
    async refresh() {
      renewals++
      await gate
      token = 'new'
    },
  }),
)
const expired = import.meta.env.VITE_SERVICE_EXPIRED_TOKEN_CODES.split(',')[0]
const send = async () => reply(token === 'old' ? expired : success)
assert.ok((await local(send, { auth: false })).error instanceof ServiceError)
assert.equal(renewals, 0)
let attempts = 0
const dropped = local(
  () => {
    attempts++
    return send()
  },
  { id: 'drop' },
)
const kept = local(send)
await setImmediate()
assert.equal(renewals, 1)
local.cancelRequest('drop')
assert.equal((await dropped).error?.name, 'AbortError')
release()
const result = await kept
assert.equal(result.error, null)
assert.equal(result.data, false)
assert.equal(renewals, 1)
assert.equal(attempts, 1)

// 仅替换 SDK 本次请求的网络传输，保留 OpenAPI 参数处理和中间件。
const client = new QueryClient()
const queryKey = ['exists', 'home']
let code = success
function Probe() {
  const state = useRequest(
    queryKey,
    (signal) =>
      fetchClient.GET('/route/isRouteExist', {
        signal,
        baseUrl: 'https://example.test',
        params: { query: { routeName: 'home' } },
        fetch: async (request) => {
          assert.equal(new URL(request.url).searchParams.get('routeName'), 'home')
          if (code === 'pending') return wait(request.signal)
          return Response.json(reply(code).data)
        },
      }),
    { enabled: false },
  )
  return [state.loading, state.data, state.error?.message].join('/')
}
function render() {
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)))
}
assert.equal(render(), 'false//')
const query = client.getQueryCache().find({ queryKey })
assert.ok(query)
await query.fetch()
assert.equal(render(), 'false/false/')
code = 'denied'
await assert.rejects(query.fetch(), ServiceError)
assert.equal(render(), 'false//fixture')
code = 'pending'
const pending = query.fetch()
await setImmediate()
assert.equal(signals.length, 4)
assert.equal(render(), 'true//fixture')
await client.cancelQueries({ queryKey })
// 取消重新获取时，TanStack Query 返回上次成功缓存的值。
assert.equal(await pending, false)
assert.equal(signals[3]?.aborted, true)
assert.equal(render(), 'false//fixture')
client.clear()
