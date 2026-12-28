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
    const data = await read()
    return await takeOverUnsaved() ? await read() : data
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
  const entry = (id: string) => kv.find(x => x.id === id)
  const data = migrate({ terms, cards, days, settings: entry('settings'), practice: entry('practice')?.list ?? [], collections: entry('collections')?.list ?? [] }, schema)
  if (schema < SCHEMA) await replaceAll(data)
  return data
}

/**
 * Changes wait here until they are safely stored. They are written in bundles, so a
 * slow device does not build up a queue. If the page is closed while something is still
 * waiting, it goes to localStorage (which writes at once) and is taken over at the next start.
 */
const JOURNAL = 'it-kompass-unsaved'
type Change = { store: Store; record: { id: string } }
let waiting = new Map<string, Change>()
let writing = new Map<string, Change>()
let running: Promise<void> | null = null

export function put(store: Store, ...records: { id: string }[]): Promise<void> {
  if (!db) return Promise.resolve()
  records.forEach(record => waiting.set(`${store}/${record.id}`, { store, record }))
  return running ??= flush().finally(() => { running = null })
}

async function flush() {
  await Promise.resolve() // collects everything from the same action
  while (waiting.size && db) {
    writing = waiting
    waiting = new Map()
    try {
      const tx = db.transaction(STORES, 'readwrite')
      writing.forEach(c => tx.objectStore(c.store).put(c.record))
      tx.objectStore('kv').put({ id: 'schema', value: SCHEMA })
      await done(tx)
    } catch (e) {
      waiting = new Map([...writing, ...waiting]) // tried again with the next change
      throw e
    } finally { writing = new Map() }
  }
  try { localStorage.removeItem(JOURNAL) } catch { /* no localStorage */ }
}

function keepUnsaved() {
  const open = [...new Map([...writing, ...waiting]).values()]
  if (!open.length) return
  try { localStorage.setItem(JOURNAL, JSON.stringify({ schema: SCHEMA, changes: open })) } catch { /* no localStorage */ }
}
if (typeof addEventListener === 'function') {
  addEventListener('pagehide', keepUnsaved)
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keepUnsaved() })
}

/** Returns true if something was taken over. Also accepts what version 0.1.x left behind. */
async function takeOverUnsaved(): Promise<boolean> {
  let kept: { schema: number; changes: Change[] } | null = null
  try { kept = JSON.parse(localStorage.getItem(JOURNAL) ?? 'null') } catch { /* unreadable */ }
  const changes = kept && kept.schema <= SCHEMA && Array.isArray(kept.changes) ? kept.changes.filter(c => STORES.includes(c.store) && c.record?.id) : []
  for (const c of changes) await put(c.store, c.record)
  try { localStorage.removeItem(JOURNAL) } catch { /* no localStorage */ }
  return changes.length > 0
}

/** One transaction: either everything is replaced or nothing is. */
export async function replaceAll(d: ProgressData) {
  if (!db) return
  waiting = new Map()
  await running?.catch(() => {})
  const tx = db.transaction(STORES, 'readwrite')
  STORES.forEach(s => tx.objectStore(s).clear())
  d.terms.forEach(x => tx.objectStore('terms').put(x))
  d.cards.forEach(x => tx.objectStore('cards').put(x))
  d.days.forEach(x => tx.objectStore('days').put(x))
  tx.objectStore('kv').put(d.settings)
  tx.objectStore('kv').put({ id: 'practice', list: d.practice })
  tx.objectStore('kv').put({ id: 'collections', list: d.collections })
  tx.objectStore('kv').put({ id: 'schema', value: SCHEMA })
  await done(tx)
}
