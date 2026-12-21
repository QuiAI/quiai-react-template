import assert from 'node:assert/strict'
import {
  createLocalforage,
  createStorage,
  localforage,
  localStg,
  sessionStg,
} from '@/utils/storage'

type Cache = { enabled: boolean; count: number; text: string }

assert.equal(localStg.get('token'), null)
assert.equal(sessionStg.get('redirect'), null)
assert.equal(localforage.driver(), 'local')
assert.equal(await localforage.getItem('darkMode'), null)
assert.equal(localforage.supports('local'), true)
assert.equal(localforage.supports('webSQL'), false)
assert.throws(() => createLocalforage<Cache>('webSQL'), /WebSQL/)

const cache = createLocalforage<Cache>('local', 'test_')
const calls: unknown[][] = []
const record = (...args: unknown[]) => calls.push(args)
await cache.ready((error) => record(error))
const write: Promise<boolean> = cache.setItem('enabled', false, record)
assert.deepEqual(calls, [[null]])
assert.equal(await write, false)
const read: boolean | null = await cache.getItem('enabled', record)
assert.equal(read, false)
assert.equal(await cache.setItem('count', 0), 0)
assert.equal(await cache.setItem('text', ''), '')
assert.equal(await cache.length(record), 3)
assert.deepEqual(await cache.keys(record), ['enabled', 'count', 'text'])
assert.equal(await cache.key(0, record), 'enabled')
assert.equal(await cache.key(3), null)
assert.equal(await cache.key(-1), null)

const visits: unknown[][] = []
assert.equal(
  await cache.iterate((value, key, index) => {
    visits.push([value, key, index])
    return key === 'count' ? 0 : undefined
  }, record),
  0,
)
assert.deepEqual(visits, [
  [false, 'enabled', 1],
  [0, 'count', 2],
])
await cache.removeItem('enabled', (error) => record(error))
assert.equal(await cache.getItem('enabled', record), null)
await cache.clear((error) => record(error))
assert.deepEqual(await cache.keys(), [])
assert.equal(await cache.iterate(() => 'unexpected'), undefined)
assert.deepEqual(calls, [
  [null],
  [null, false],
  [null, false],
  [null, 3],
  [null, ['enabled', 'count', 'text']],
  [null, 'enabled'],
  [null, 0],
  [null],
  [null, null],
  [null],
])

// 在 SSR 中仅模拟 Zustand 使用的存储接口，验证旧数据、物理键及清理范围。
const prefix = import.meta.env.VITE_STORAGE_PREFIX
const items = new Map([
  [prefix + 'async_local', JSON.stringify({ state: { values: { darkMode: false } }, version: 0 })],
])
const backing = {
  getItem: (key: string) => items.get(key) ?? null,
  setItem: (key: string, value: string) => items.set(key, value),
  removeItem: (key: string) => items.delete(key),
}
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { localStorage: backing },
})
try {
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: backing })
  const sync = createStorage<StorageType.Local>('local', prefix)
  sync.set('token', 'fixture')
  createStorage<StorageType.Session>('session', prefix).set('redirect', '/home')
  const asyncCache = createLocalforage<StorageType.Local>('local')
  assert.equal(await asyncCache.getItem('darkMode'), false)
  await asyncCache.setItem('lang', 'zh-CN')
  const restored = createLocalforage<StorageType.Local>('local')
  assert.equal(await restored.getItem('lang'), 'zh-CN')
  await restored.setItem('darkMode', true)
  assert.equal(await asyncCache.getItem('darkMode'), true)
  await asyncCache.removeItem('lang')
  assert.deepEqual(await restored.keys(), ['darkMode'])
  await Promise.all([asyncCache.setItem('lang', 'zh-CN'), restored.setItem('darkMode', false)])
  assert.equal(await restored.getItem('lang'), 'zh-CN')
  assert.equal(await asyncCache.getItem('darkMode'), false)
  await restored.clear()
  assert.deepEqual(
    [...items.keys()],
    [prefix + 'async_local', prefix + 'local', prefix + 'session'],
  )
  assert.equal(createStorage<StorageType.Local>('local', prefix).get('token'), 'fixture')
  assert.equal(createStorage<StorageType.Session>('session', prefix).get('redirect'), '/home')
  assert.equal(await createLocalforage<StorageType.Local>('local').length(), 0)
} finally {
  if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession)
  else Reflect.deleteProperty(globalThis, 'sessionStorage')
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
  else Reflect.deleteProperty(globalThis, 'window')
}

// IndexedDB 不可用时，导入和建实例安全，操作返回原始错误，不降级到 local。
const db = createLocalforage<Cache>('indexedDB')
assert.equal(db.driver(), 'indexedDB')
assert.equal(db.supports('indexedDB'), false)
await assert.rejects(db.ready(), /IndexedDB/)
const errors: unknown[] = []
await assert.rejects(
  db.setItem('enabled', true, (error) => errors.push(error)),
  (error) => error === errors[0] && error instanceof Error && /IndexedDB/.test(error.message),
)
assert.equal(errors.length, 1)
