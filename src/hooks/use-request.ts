import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { flatRequest, type RequestSender } from '@/service/request/flat'
import { useOnline } from './use-online'

/** queryKey 应包含所有请求参数。同一 key 的调用共享缓存、在途请求和取消操作。 */
export function useRequest<T>(
  queryKey: QueryKey,
  send: RequestSender<T>,
  { enabled = true, auth = true, id }: { enabled?: boolean; auth?: boolean; id?: string } = {},
) {
  const client = useQueryClient()
  const network = useOnline()
  const query = useQuery({
    queryKey,
    enabled,
    retry: false,
    queryFn: async ({ signal }) => {
      const result = await flatRequest(send, { signal, auth, id })
      if (result.error) throw result.error
      return result.data
    },
  })

  return {
    data: query.error ? null : (query.data ?? null),
    error: query.error,
    loading: query.isFetching,
    network,
    refetch: query.refetch,
    cancel: () => client.cancelQueries({ queryKey, exact: true }),
  }
}
