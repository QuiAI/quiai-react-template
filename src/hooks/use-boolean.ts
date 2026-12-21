'use client'

import { useCallback, useState } from 'react'

export function useBoolean(initialValue = false) {
  const [value, setValue] = useState(initialValue)
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  const toggle = useCallback(() => setValue((previous) => !previous), [])

  return { value, setValue, setTrue, setFalse, toggle }
}
