import { useCallback, useEffect, useRef, useState } from 'react'

export interface TableQuery<Params> {
  /** 页码从 1 开始 */
  page: number
  pageSize: number
  params: Params
}

export interface TableResult<Row> {
  data: Row[]
  total: number
}

type Request<Params, Response> = (
  query: TableQuery<Params> & { signal: AbortSignal },
) => Promise<Response>

export type UseTableOptions<Params, Row, Response = TableResult<Row>> = {
  initialParams: Params
  initialPage?: number
  initialPageSize?: number
  immediate?: boolean
} & (
  | { request: Request<Params, TableResult<Row>>; transform?: never }
  | { request: Request<Params, Response>; transform: (response: Response) => TableResult<Row> }
)

function positiveInteger(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : 1
}

/** 查询条件通过 setParams 更新。切换条件或每页条数时自动回到第一页。 */
export function useTable<Params, Row, Response = TableResult<Row>>(
  options: UseTableOptions<Params, Row, Response>,
) {
  const [query, setQuery] = useState(() => ({
    params: options.initialParams,
    page: positiveInteger(options.initialPage ?? 1),
    pageSize: positiveInteger(options.initialPageSize ?? 10),
    enabled: options.immediate ?? true,
  }))
  const [result, setResult] = useState<{
    query: typeof query
    data: Row[]
    total: number
    error: Error | null
  }>()

  // 允许调用方内联 request 和 transform，只有查询变化或主动刷新才发请求。
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  }, [options])

  useEffect(() => {
    if (!query.enabled) return undefined
    const controller = new AbortController()
    const { signal } = controller
    const { page, pageSize, params } = query
    const { request, transform } = latest.current

    async function load() {
      try {
        const input = { page, pageSize, params, signal }
        let response: TableResult<Row>
        if (transform) {
          const raw = await request(input)
          if (signal.aborted) return
          response = transform(raw)
        } else {
          response = await request(input)
        }
        if (signal.aborted) return

        // 删除末页最后一条记录后，重新请求最近的有效页。
        const lastPage = Math.max(1, Math.ceil(response.total / pageSize))
        if (page > lastPage) {
          setQuery((current) => (current === query ? { ...current, page: lastPage } : current))
          return
        }
        setResult({ query, data: response.data, total: response.total, error: null })
      } catch (cause) {
        if (signal.aborted) return
        const error = cause instanceof Error ? cause : new Error(String(cause))
        setResult({ query, data: [], total: 0, error })
      }
    }

    void load()
    return () => controller.abort()
  }, [query])

  const setPage = useCallback((page: number) => {
    setQuery((current) => ({ ...current, page: positiveInteger(page), enabled: true }))
  }, [])
  const setPageSize = useCallback((pageSize: number) => {
    setQuery((current) => ({
      ...current,
      pageSize: positiveInteger(pageSize),
      page: 1,
      enabled: true,
    }))
  }, [])
  const setParams = useCallback((params: Params) => {
    setQuery((current) => ({ ...current, params, page: 1, enabled: true }))
  }, [])
  const refresh = useCallback(() => {
    setQuery((current) => ({ ...current, enabled: true }))
  }, [])

  const current = result?.query === query ? result : undefined
  const total = result && Object.is(result.query.params, query.params) ? result.total : 0
  return {
    params: query.params,
    page: query.page,
    pageSize: query.pageSize,
    pageCount: Math.ceil(total / query.pageSize),
    total,
    data: current?.data ?? [],
    loading: query.enabled && !current,
    error: current?.error ?? null,
    empty: !!current && !current.error && current.data.length === 0,
    setParams,
    setPage,
    setPageSize,
    refresh,
  }
}
