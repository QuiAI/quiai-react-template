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
await localforage.ready()
assert.equal(localforage.driver(), localforage.LOCALSTORAGE)
assert.equal(await localforage.getItem('darkMode'), null)
assert.equal(localforage.supports(localforage.LOCALSTORAGE), true)
assert.equal(localforage.supports(localforage.WEBSQL), false)

const cache = createLocalforage<Cache>('local', 'test_')
const record: unknown[][] = []
await cache.ready()
assert.equal(await cache.setItem('enabled', false, (...args) => record.push(args)), false)
assert.equal(await cache.getItem('enabled', (...args) => record.push(args)), false)
assert.equal(await cache.setItem('count', 0), 0)
assert.equal(await cache.setItem('text', ''), '')
assert.equal(await cache.length(), 3)
assert.deepEqual(await cache.keys(), ['enabled', 'count', 'text'])
assert.equal(await cache.key(0), 'enabled')
assert.equal(await cache.key(3), null)
assert.equal(await cache.iterate((value, key) => (key === 'count' ? value : undefined)), 0)
assert.deepEqual(record, [
  [null, false],
  [null, false],
])
await cache.removeItem('enabled')
assert.equal(await cache.getItem('enabled'), null)
await cache.clear()
assert.deepEqual(await cache.keys(), [])

// Legacy Zustand cache is upgraded once; independent namespaces remain intact.
const prefix = import.meta.env.VITE_STORAGE_PREFIX
localStorage.setItem(
  prefix + 'async_legacylocal',
  JSON.stringify({ state: { values: { enabled: false, count: 0 } }, version: 0 }),
)
const legacy = createLocalforage<Cache>('local', 'legacy')
const restored = createLocalforage<Cache>('local', 'legacy')
assert.equal(await legacy.getItem('enabled'), false)
assert.equal(await restored.getItem('count'), 0)
await Promise.all([legacy.setItem('text', 'x'), restored.setItem('enabled', true)])
assert.equal(await restored.getItem('text'), 'x')
assert.equal(await legacy.getItem('enabled'), true)
const sync = createStorage<StorageType.Local>('local', prefix)
sync.set('token', 'fixture')
await restored.clear()
assert.equal(sync.get('token'), 'fixture')
sync.remove('token')
assert.deepEqual(await legacy.keys(), [])

const db = createLocalforage<Cache>('indexedDB')
assert.equal(db.supports(db.INDEXEDDB), false)
await assert.rejects(db.ready(), /No available storage method/)
const webSQL = createLocalforage<Cache>('webSQL')
await assert.rejects(webSQL.ready(), /No available storage method/)
