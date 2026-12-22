import { useState } from 'react'
import { useLoading } from './use-loading'
import { useOnline } from './use-online'

export function useLoadingEmpty(initLoading = false, initEmpty = false) {
  const loading = useLoading(initLoading)
  const [empty, setEmpty] = useState(initEmpty)
  const network = useOnline()
  return { ...loading, empty, setEmpty, network }
}
