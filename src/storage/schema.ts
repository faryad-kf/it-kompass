import type { ProgressData, Settings } from '../types/progress'

/**
 * Raise this number when the stored shape changes and add a step to `steps`.
 * The same steps run for the local database and for imported files.
 *   1  0.1.x
 *   2  1.0: practice results and study collections
 */
export const SCHEMA = 2

export const defaultSettings: Settings = {
  id: 'settings', lang: 'de', theme: 'system', newPerDay: 5, reviewsPerDay: 20, activePath: 'first-support-job',
}
export const emptyProgress = (): ProgressData =>
  ({ settings: { ...defaultSettings }, terms: [], cards: [], days: [], practice: [], collections: [] })

/**
 * steps[n] turns data of schema n into schema n + 1. A step must be safe to run twice:
 * an old tab that is still open can write the old schema number again.
 */
const steps: Record<number, (data: any) => any> = {
  1: d => ({ ...d, practice: d.practice ?? [], collections: d.collections ?? [] }),
}

export function migrate(data: any, from: number): ProgressData {
  let d = data
  for (let v = from; v < SCHEMA; v++) d = steps[v] ? steps[v](d) : d
  return { ...emptyProgress(), ...d, settings: { ...defaultSettings, ...d?.settings, id: 'settings' } }
}

export interface ExportFile {
  app: 'it-kompass'
  schema: number
  exported: string
  /** Number of records, to notice a file that lost some of them (since schema 2) */
  count?: Record<string, number>
  data: ProgressData
}

const lists = ['terms', 'cards', 'days', 'practice', 'collections'] as const

export const toFile = (data: ProgressData): ExportFile => ({
  app: 'it-kompass', schema: SCHEMA, exported: new Date().toISOString(),
  count: Object.fromEntries(lists.map(k => [k, data[k].length])), data,
})

export type ImportError = 'not-json' | 'wrong-file' | 'too-new' | 'damaged'

const isObj = (x: any) => typeof x === 'object' && x !== null && !Array.isArray(x)
const isNum = (x: unknown) => typeof x === 'number' && Number.isFinite(x)
const isId = (x: unknown) => typeof x === 'string' && x.length > 0 && x.length < 200
const isIds = (x: unknown) => Array.isArray(x) && x.every(isId)
const opt = (x: unknown, check: (x: unknown) => boolean) => x === undefined || check(x)
const isBool = (x: unknown) => typeof x === 'boolean'

const valid = {
  settings: (s: any) => isObj(s) && ['de', 'en', 'both'].includes(s.lang) && ['system', 'light', 'dark'].includes(s.theme)
    && opt(s.newPerDay, isNum) && opt(s.reviewsPerDay, isNum) && opt(s.activePath, isId),
  terms: (t: any) => isObj(t) && isId(t.id) && isNum(t.views) && isNum(t.correct) && isNum(t.wrong)
    && opt(t.firstSeen, isNum) && opt(t.lastSeen, isNum) && opt(t.note, x => typeof x === 'string') && opt(t.bookmarked, isBool)
    && opt(t.lastAnswer, (x: any) => isObj(x) && isNum(x.at) && isBool(x.ok))
    && opt(t.interview, (x: any) => isObj(x) && isNum(x.at) && [1, 2, 3].includes(x.score)),
  cards: (c: any) => isObj(c) && isId(c.id) && [c.due, c.stability, c.difficulty, c.reps, c.lapses].every(isNum)
    && opt(c.last, isNum) && opt(c.lastRating, (x: any) => [1, 2, 3, 4].includes(x)),
  days: (d: any) => isObj(d) && /^\d{4}-\d\d-\d\d$/.test(d.id) && isIds(d.started) && [d.reviews, d.correct, d.wrong].every(isNum),
  practice: (p: any) => isObj(p) && isId(p.id) && isNum(p.at) && isBool(p.clean),
  collections: (c: any) => isObj(c) && isId(c.id) && typeof c.name === 'string' && isNum(c.created) && isIds(c.terms),
}

/**
 * Reads an export file. The file is checked exactly as it was written, before any default
 * is filled in: a missing part means that the backup is incomplete, not that it is empty.
 */
export function parseFile(text: string): { data: ProgressData } | { error: ImportError } {
  let f: any
  try { f = JSON.parse(text) } catch { return { error: 'not-json' } }
  if (!isObj(f) || f.app !== 'it-kompass') return { error: 'wrong-file' }
  if (!Number.isInteger(f.schema) || f.schema < 1 || !isObj(f.data)) return { error: 'damaged' }
  if (f.schema > SCHEMA) return { error: 'too-new' }
  const required = f.schema >= 2 ? lists : lists.slice(0, 3)
  const ok = valid.settings(f.data.settings) && required.every(k =>
    Array.isArray(f.data[k])
    && f.data[k].every(valid[k])
    && new Set(f.data[k].map((x: any) => x.id)).size === f.data[k].length
    && (f.schema < 2 || f.count?.[k] === f.data[k].length))
  return ok ? { data: migrate(f.data, f.schema) } : { error: 'damaged' }
}
