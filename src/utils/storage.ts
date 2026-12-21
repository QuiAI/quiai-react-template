import { createStore } from 'zustand/vanilla'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createIndexedDB } from './storage/indexed-db'

// 每个命名空间独立持久化。clear 只清除当前模板的键。
export function createStorage<T extends object>(type: 'local' | 'session', prefix: string) {
  type State = { values: Partial<T> }
  const store = createStore<State>()(
    persist(() => ({ values: {} }), {
      name: prefix + type,
      ...(type === 'session' ? { storage: createJSONStorage<State>(() => sessionStorage) } : {}),
    }),
  )
  return {
    rehydrate: () => store.persist?.rehydrate(),
    get<K extends keyof T>(key: K): T[K] | null {
      const { values } = store.getState()
      return Object.hasOwn(values, key) ? (values[key] ?? null) : null
    },
    set<K extends keyof T>(key: K, value: T[K]) {
      store.setState(({ values }) => ({ values: { ...values, [key]: value } }))
    },
    remove(key: keyof T) {
      const values = { ...store.getState().values }
      delete values[key]
      store.setState({ values })
    },
    keys() {
      return Object.keys(store.getState().values) as (keyof T)[]
    },
    clear() {
      store.setState({ values: {} })
    },
  }
}
const prefix = import.meta.env.VITE_STORAGE_PREFIX
export const localStg = createStorage<StorageType.Local>('local', prefix)
export const sessionStg = createStorage<StorageType.Session>('session', prefix)

type LocalforageDriver = 'local' | 'indexedDB' | 'webSQL'
type Callback<V> = (error: unknown, value: V) => void
type Done = (error: unknown) => void

export function createLocalforage<T extends object>(driver: LocalforageDriver, name = '') {
  if (driver === 'webSQL') throw new Error('WebSQL is not supported')
  type Key = Extract<keyof T, string>
  const namespace = prefix + 'async_' + name
  const storage =
    driver === 'indexedDB'
      ? createIndexedDB<T>(namespace)
      : createStorage<Pick<T, Key>>('local', namespace)

  function execute<V>(operation: () => V | Promise<V>, callback?: Callback<V>) {
    const promise = Promise.resolve().then(() => {
      // Zustand 的 local 驱动同步恢复数据，与本次读写放在同一轮，避免同名实例互相覆盖。
      if ('rehydrate' in storage) void storage.rehydrate()
      return operation()
    })
    if (callback) {
      void promise.then(
        (value) => callback(null, value),
        (error) => callback(error, undefined as V),
      )
    }
    return promise
  }

  return {
    driver: () => driver,
    supports(type: LocalforageDriver) {
      return type === 'local' || (type === 'indexedDB' && Boolean(globalThis.indexedDB))
    },
    ready(callback?: Done) {
      return execute(async () => {
        if ('ready' in storage) await storage.ready()
      }, callback)
    },
    getItem<K extends Key>(key: K, callback?: Callback<T[K] | null>) {
      return execute<T[K] | null>(() => storage.get(key), callback)
    },
    setItem<K extends Key>(key: K, value: T[K], callback?: Callback<T[K]>) {
      return execute(async () => {
        await storage.set(key, value)
        return value
      }, callback)
    },
    removeItem(key: Key, callback?: Done) {
      return execute(async () => {
        await storage.remove(key)
      }, callback)
    },
    clear(callback?: Done) {
      return execute(async () => {
        await storage.clear()
      }, callback)
    },
    keys(callback?: Callback<Key[]>) {
      return execute(storage.keys, callback)
    },
    key(index: number, callback?: Callback<Key | null>) {
      return execute(async () => (await storage.keys())[index] ?? null, callback)
    },
    length(callback?: Callback<number>) {
      return execute(
        () => ('length' in storage ? storage.length() : storage.keys().length),
        callback,
      )
    },
    iterate<R>(
      iterator: (value: T[Key], key: Key, iterationNumber: number) => R | undefined,
      callback?: Callback<R | undefined>,
    ) {
      return execute(async () => {
        if ('iterate' in storage) return storage.iterate(iterator)
        let index = 0
        for (const key of storage.keys()) {
          const value = storage.get(key)
          const result = iterator(value as T[Key], key, ++index)
          if (result !== undefined) return result
        }
      }, callback)
    },
  }
}

export const localforage = createLocalforage<StorageType.Local>('local')
