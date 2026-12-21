import { request } from './index'

export type RequestSender<T> = (
  signal: AbortSignal,
) => Promise<{ data?: App.Service.Response<T>; response: Response }>

interface RequestOptions {
  id?: string
  auth?: boolean
  signal?: AbortSignal
}

type FlatResult<T> =
  | { data: T; error: null; response: Response }
  | { data: null; error: Error; response?: Response }

export function createFlatRequest(base = request) {
  const pending = new Map<AbortController, string | undefined>()

  // 同一实例下，相同 id 的在途请求一起取消，匿名请求只参与全部取消。
  function cancelRequest(id: string) {
    for (const [controller, key] of pending) {
      if (key === id) controller.abort()
    }
  }

  function cancelAllRequest() {
    for (const controller of pending.keys()) controller.abort()
  }

  async function run<T>(
    send: RequestSender<T>,
    options: RequestOptions = {},
  ): Promise<FlatResult<T>> {
    const controller = new AbortController()
    const signal = options.signal
      ? AbortSignal.any([controller.signal, options.signal])
      : controller.signal
    pending.set(controller, options.id)
    let response: Response | undefined
    let onAbort: () => void
    const cancelled = new Promise<never>((_, reject) => {
      onAbort = () => reject(signal.reason)
      signal.addEventListener('abort', onAbort, { once: true })
    })

    try {
      // 取消只结束当前等待，不中止共享续期。续期后的重放也必须检查 signal。
      const result = base(async () => {
        signal.throwIfAborted()
        response = undefined
        const reply = await send(signal)
        signal.throwIfAborted()
        response = reply.response
        return reply
      }, options.auth)
      const data = await Promise.race([result, cancelled])
      return { data, error: null, response: response! }
    } catch (cause) {
      const error = cause instanceof Error ? cause : new Error(String(cause))
      return { data: null, error, response }
    } finally {
      signal.removeEventListener('abort', onAbort!)
      pending.delete(controller)
    }
  }

  return Object.assign(run, { cancelRequest, cancelAllRequest })
}

export const flatRequest = createFlatRequest()
export const { cancelRequest, cancelAllRequest } = flatRequest
