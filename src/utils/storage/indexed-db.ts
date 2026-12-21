const storeName = 'keyvaluepairs'

// 每个命名空间使用独立数据库。首次操作时才打开，SSR 导入不依赖浏览器。
export function createIndexedDB<T extends object>(name: string) {
  type Key = Extract<keyof T, string>
  let connection: Promise<IDBDatabase> | undefined

  function open() {
    connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      if (!globalThis.indexedDB) throw new Error('IndexedDB is unavailable')
      const request = indexedDB.open(name, 1)
      request.addEventListener('upgradeneeded', () => request.result.createObjectStore(storeName))
      request.addEventListener('error', () => reject(request.error))
      request.addEventListener('success', () => {
        const db = request.result
        function close() {
          connection = undefined
          db.close()
        }
        db.addEventListener('versionchange', close)
        db.addEventListener('close', close)
        resolve(db)
      })
    }).catch((error) => {
      connection = undefined
      throw error
    })
    return connection
  }

  // 单个请求成功后事务仍可能回滚，统一等到 complete 再返回。
  async function transaction<R>(
    mode: IDBTransactionMode,
    run: (store: IDBObjectStore, reject: (error: unknown) => void) => IDBRequest<R>,
  ) {
    const db = await open()
    return new Promise<R>((resolve, reject) => {
      const tx = db.transaction(storeName, mode)
      const request = run(tx.objectStore(storeName), reject)
      tx.addEventListener('abort', () =>
        reject(tx.error ?? new Error('IndexedDB transaction aborted')),
      )
      tx.addEventListener('complete', () => resolve(request.result))
    })
  }

  return {
    async ready() {
      await open()
    },
    async get<K extends Key>(key: K): Promise<T[K] | null> {
      const value = await transaction('readonly', (store) => store.get(key))
      return value ?? null
    },
    set: (key: Key, value: T[Key]) => transaction('readwrite', (store) => store.put(value, key)),
    remove: (key: Key) => transaction('readwrite', (store) => store.delete(key)),
    clear: () => transaction('readwrite', (store) => store.clear()),
    length: () => transaction('readonly', (store) => store.count()),
    keys: () => transaction('readonly', (store) => store.getAllKeys()) as Promise<Key[]>,
    async iterate<R>(iterator: (value: T[Key], key: Key, index: number) => R | undefined) {
      let result: R | undefined
      let index = 0
      await transaction('readonly', (store, reject) => {
        const request = store.openCursor()
        request.addEventListener('success', () => {
          const cursor = request.result
          if (!cursor) return
          try {
            result = iterator(cursor.value, cursor.key as Key, ++index)
            if (result === undefined) cursor.continue()
          } catch (error) {
            reject(error)
          }
        })
        return request
      })
      return result
    },
  }
}
