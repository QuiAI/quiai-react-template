import { createStore } from 'zustand/vanilla'
import { createJSONStorage, persist } from 'zustand/middleware'
import localForage from 'localforage'
import { Crypto } from './crypto'

function ownKeys<T extends object>(values: Partial<T>): (keyof T)[] {
  const keys: (keyof T)[] = []
  for (const key in values) {
    if (Object.hasOwn(values, key)) keys.push(key)
  }
  return keys
}

// 每个命名空间独立持久化。clear 只清除当前模板的键。
export function createStorage<T extends object>(type: 'local' | 'session', prefix: string) {
  type State = { values: Partial<T>; expires: Partial<Record<keyof T, number>> }
  const store = createStore<State>()(
    persist(() => ({ values: {}, expires: {} }), {
      name: prefix + type,
      storage: createJSONStorage<State>(() => (type === 'session' ? sessionStorage : localStorage)),
    }),
  )
  const remove = (key: keyof T) =>
    store.setState(({ values, expires }) => {
      const nextValues = { ...values }
      const nextExpires = { ...expires }
      delete nextValues[key]
      delete nextExpires[key]
      return { values: nextValues, expires: nextExpires }
    })
  const expired = (key: keyof T) => {
    const deadline = store.getState().expires[key]
    return deadline !== undefined && deadline <= Date.now()
  }
  return {
    rehydrate: () => store.persist?.rehydrate(),
    get<K extends keyof T>(key: K): T[K] | null {
      const { values } = store.getState()
      if (expired(key)) {
        remove(key)
        return null
      }
      return Object.hasOwn(values, key) ? (values[key] ?? null) : null
    },
    /** Expiration in seconds. null keeps the value indefinitely. */
    set<K extends keyof T>(
      key: K,
      value: T[K],
      expire: number | null = type === 'local' ? 7 * 24 * 60 * 60 : null,
    ) {
      if (expire !== null && (!Number.isFinite(expire) || expire < 0))
        throw new RangeError('Invalid cache expiration')
      store.setState(({ values, expires }) => {
        const next = { ...expires }
        if (expire === null) delete next[key]
        else next[key] = Date.now() + expire * 1000
        return { values: { ...values, [key]: value }, expires: next }
      })
    },
    remove,
    keys() {
      for (const key of ownKeys(store.getState().values)) if (expired(key)) remove(key)
      return ownKeys(store.getState().values)
    },
    clear() {
      store.setState({ values: {}, expires: {} })
    },
  }
}
const prefix = import.meta.env.VITE_STORAGE_PREFIX
export const localStg = createStorage<StorageType.Local>('local', prefix)
export const sessionStg = createStorage<StorageType.Session>('session', prefix)

/** Optional encrypted browser storage. Supply the key from the host; no shared hard-coded secret. */
export function createEncryptedStorage<T extends object>(
  type: 'local' | 'session',
  namespace: string,
  secret: string,
) {
  const storage = createStorage<{ [K in keyof T]: string }>(type, namespace)
  return {
    async get<K extends keyof T>(key: K): Promise<T[K] | null> {
      const encrypted = storage.get(key)
      if (!encrypted) return null
      const result = await new Crypto<{ value: T[K] }>(secret).decrypt(encrypted)
      return result ? result.value : null
    },
    async set<K extends keyof T>(key: K, value: T[K], expire?: number | null) {
      storage.set(key, await new Crypto<{ value: T[K] }>(secret).encrypt({ value }), expire)
    },
    remove: storage.remove,
    clear: () => storage.clear(),
    keys: () => storage.keys(),
  }
}

type LocalforageDriver = 'local' | 'indexedDB' | 'webSQL'

type LocalForage<T extends object> = Omit<
  typeof localForage,
  'getItem' | 'setItem' | 'removeItem'
> & {
  getItem<K extends Extract<keyof T, string>>(
    key: K,
    callback?: (error: unknown, value: T[K] | null) => void,
  ): Promise<T[K] | null>
  setItem<K extends Extract<keyof T, string>>(
    key: K,
    value: T[K],
    callback?: (error: unknown, value: T[K]) => void,
  ): Promise<T[K]>
  removeItem(key: Extract<keyof T, string>, callback?: (error: unknown) => void): Promise<void>
}

// Preserve the existing database name and store, including data previously written by IndexedDB.
const migrations = new Map<string, Promise<void>>()

export function createLocalforage<T extends object>(driver: LocalforageDriver, name = '') {
  const drivers: Record<LocalforageDriver, string> = {
    local: localForage.LOCALSTORAGE,
    indexedDB: localForage.INDEXEDDB,
    webSQL: localForage.WEBSQL,
  }
  const namespace = prefix + 'async_' + name
  const instance = localForage.createInstance({ name: namespace, driver: drivers[driver] })
  if (driver !== 'local') return instance as LocalForage<T>

  // Migrate the earlier Zustand-backed local cache before its first operation.
  const legacy = createStorage<T>('local', namespace)
  const keys = legacy.keys()
  if (!keys.length && !migrations.has(namespace)) return instance as LocalForage<T>
  function migrate() {
    let pending = migrations.get(namespace)
    if (!pending) {
      pending = (async () => {
        await instance.ready()
        for (const key of keys) {
          const value = legacy.get(key)
          if (value !== null && (await instance.getItem(String(key))) === null) {
            await instance.setItem(String(key), value)
          }
        }
        legacy.clear()
      })().catch((error) => {
        migrations.delete(namespace)
        throw error
      })
      migrations.set(namespace, pending)
    }
    return pending
  }
  const operations = new Set([
    'ready',
    'getItem',
    'setItem',
    'removeItem',
    'clear',
    'keys',
    'key',
    'length',
    'iterate',
    'dropInstance',
  ])
  return new Proxy(instance, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver)
      if (typeof value !== 'function') return value
      if (!operations.has(String(property))) return value.bind(target)
      return (...args: unknown[]) => migrate().then(() => Reflect.apply(value, target, args))
    },
  }) as LocalForage<T>
}

export const localforage = createLocalforage<StorageType.Local>('local')
