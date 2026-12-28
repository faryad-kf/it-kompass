/** Thin wrapper around IndexedDB. Falls back to memory if the browser refuses storage. */
import type { ProgressData } from '../types/progress'
import { SCHEMA, emptyProgress, migrate } from './schema'

export type Store = 'terms' | 'cards' | 'days' | 'kv'
const STORES: Store[] = ['terms', 'cards', 'days', 'kv']
const NAME = 'it-kompass'

let db: IDBDatabase | null = null
export const isPersistent = () => db !== null

const done = (tx: IDBTransaction) => new Promise<void>((ok, fail) => {
  tx.oncomplete = () => ok()
  tx.onerror = tx.onabort = () => fail(tx.error)
})
const all = (tx: IDBTransaction, s: Store) => new Promise<any[]>((ok, fail) => {
  const r = tx.objectStore(s).getAll()
  r.onsuccess = () => ok(r.result)
  r.onerror = () => fail(r.error)
})

export async function open(): Promise<ProgressData> {
  try {
    db = await new Promise<IDBDatabase>((ok, fail) => {
      // The browser's version number only creates stores; the data shape has its own SCHEMA number.
      const r = indexedDB.open(NAME, 1)
      r.onupgradeneeded = () => STORES.forEach(s => {
        if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' })
      })
      r.onsuccess = () => ok(r.result)
      r.onerror = r.onblocked = () => fail(r.error)
    })
    db.onversionchange = () => db?.close()
    return await read()
  } catch (e) {
    console.warn('IT-Kompass: storage unavailable, progress is kept for this visit only.', e)
    db = null
    return emptyProgress()
  }
}

export async function read(): Promise<ProgressData> {
  if (!db) return emptyProgress()
  const tx = db.transaction(STORES)
  const [terms, cards, days, kv] = await Promise.all(STORES.map(s => all(tx, s)))
  const schema = kv.find(x => x.id === 'schema')?.value ?? SCHEMA
  const data = migrate({ terms, cards, days, settings: kv.find(x => x.id === 'settings') }, schema)
  if (schema < SCHEMA) await replaceAll(data)
  return data
}

export async function put(store: Store, ...records: { id: string }[]) {
  if (!db) return
  const tx = db.transaction([store, 'kv'], 'readwrite')
  records.forEach(r => tx.objectStore(store).put(r))
  tx.objectStore('kv').put({ id: 'schema', value: SCHEMA })
  await done(tx)
}

export async function remove(store: Store, ids: string[]) {
  if (!db) return
  const tx = db.transaction(store, 'readwrite')
  ids.forEach(id => tx.objectStore(store).delete(id))
  await done(tx)
}

/** One transaction: either everything is replaced or nothing is. */
export async function replaceAll(d: ProgressData) {
  if (!db) return
  const tx = db.transaction(STORES, 'readwrite')
  STORES.forEach(s => tx.objectStore(s).clear())
  d.terms.forEach(x => tx.objectStore('terms').put(x))
  d.cards.forEach(x => tx.objectStore('cards').put(x))
  d.days.forEach(x => tx.objectStore('days').put(x))
  tx.objectStore('kv').put(d.settings)
  tx.objectStore('kv').put({ id: 'schema', value: SCHEMA })
  await done(tx)
}
