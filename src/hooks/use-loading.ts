'use client'

import { useCallback, useState } from 'react'

/** 手动加载和 run 的任务独立计数，最后一个任务结束后才解除忙碌状态。 */
export function useLoading(initialLoading = false) {
  const [manual, setManual] = useState(initialLoading)
  const [pending, setPending] = useState(0)
  const startLoading = useCallback(() => setManual(true), [])
  const endLoading = useCallback(() => setManual(false), [])

  const run = useCallback(async <Result>(task: () => Promise<Result>) => {
    setPending((count) => count + 1)
    try {
      return await task()
    } finally {
      setPending((count) => count - 1)
    }
  }, [])

  return { loading: manual || pending > 0, pending, startLoading, endLoading, run }
}
