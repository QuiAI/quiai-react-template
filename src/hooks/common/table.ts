import { useState } from 'react'
import { useBoolean } from '../use-boolean'
import { useTable, type TableQuery, type TableResult, type UseTableOptions } from '../use-table'

export function defaultTransform<T>(
  response: Api.Common.PaginatingQueryRecord<T>,
): TableResult<T> & { pageNum: number; pageSize: number } {
  return {
    data: response.records,
    pageNum: response.current,
    pageSize: response.size,
    total: response.total,
  }
}

export function usePaginatedTable<P extends object, T>(
  initialParams: P,
  request: (
    params: P & Api.Common.CommonSearchParams,
    signal: AbortSignal,
  ) => Promise<Api.Common.PaginatingQueryRecord<T>>,
  initialPageSize = 10,
) {
  const options: UseTableOptions<P, T, Api.Common.PaginatingQueryRecord<T>> = {
    initialParams,
    initialPageSize,
    request: ({ page, pageSize, params, signal }: TableQuery<P> & { signal: AbortSignal }) =>
      request({ ...params, current: page, size: pageSize }, signal),
    transform: defaultTransform<T>,
  }
  return useTable<P, T, Api.Common.PaginatingQueryRecord<T>>(options)
}

export function pageAfterDelete(current: number, size: number, total: number, deleted: number) {
  return Math.max(1, Math.min(current, Math.ceil((total - deleted) / size)))
}

export function useTableOperate<T extends { id: string | number }>(table: {
  data: T[]
  total: number
  page: number
  pageSize: number
  setPage: (page: number) => void
  refresh: () => void
}) {
  const dialog = useBoolean()
  const [editingData, setEditingData] = useState<T | null>(null)
  const [checkedRowKeys, setCheckedRowKeys] = useState<T['id'][]>([])
  function handleAdd() {
    setEditingData(null)
    dialog.setTrue()
  }
  function handleEdit(id: T['id']) {
    const row = table.data.find((item) => item.id === id)
    if (!row) return
    setEditingData(structuredClone(row))
    dialog.setTrue()
  }
  function deleted(count: number) {
    const page = pageAfterDelete(table.page, table.pageSize, table.total, count)
    setCheckedRowKeys([])
    if (page !== table.page) table.setPage(page)
    else table.refresh()
  }
  return {
    dialog,
    editingData,
    operateType: editingData ? 'edit' : 'add',
    checkedRowKeys,
    setCheckedRowKeys,
    handleAdd,
    handleEdit,
    onBatchDeleted: () => deleted(checkedRowKeys.length),
    onDeleted: () => deleted(1),
  }
}
