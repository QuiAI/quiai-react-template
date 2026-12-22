import { createContext, useContext } from 'react'

export function createSharedContext<T>(name = 'context') {
  const Context = createContext<T | undefined>(undefined)
  Context.displayName = name
  function useSharedContext() {
    const value = useContext(Context)
    if (value === undefined) throw new Error(name + ' requires its Provider')
    return value
  }
  return { Provider: Context.Provider, useContext: useSharedContext }
}
