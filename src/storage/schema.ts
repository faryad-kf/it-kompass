import type { ProgressData, Settings } from '../types/progress'

/**
 * Raise this number when the stored shape changes and add a step to `steps`.
 * The same steps run for the local database and for imported files.
 */
export const SCHEMA = 1

export const defaultSettings: Settings = {
  id: 'settings', lang: 'de', theme: 'system', newPerDay: 5, reviewsPerDay: 20, activePath: 'first-support-job',
}
export const emptyProgress = (): ProgressData => ({ settings: { ...defaultSettings }, terms: [], cards: [], days: [] })

/** steps[n] turns data of schema n into schema n + 1. */
const steps: Record<number, (data: any) => any> = {}

export function migrate(data: any, from: number): ProgressData {
  let d = data
  for (let v = from; v < SCHEMA; v++) d = steps[v] ? steps[v](d) : d
  return { ...emptyProgress(), ...d, settings: { ...defaultSettings, ...d?.settings, id: 'settings' } }
}

export interface ExportFile {
  app: 'it-kompass'
  schema: number
  exported: string
  data: ProgressData
}

export const toFile = (data: ProgressData): ExportFile =>
  ({ app: 'it-kompass', schema: SCHEMA, exported: new Date().toISOString(), data })

export type ImportError = 'not-json' | 'wrong-file' | 'too-new' | 'damaged'

const isNum = (x: unknown) => typeof x === 'number' && Number.isFinite(x)
const isId = (x: unknown) => typeof x === 'string' && x.length > 0 && x.length < 200

/** Reads an export file. Nothing is changed unless the whole file is valid. */
export function parseFile(text: string): { data: ProgressData } | { error: ImportError } {
  let f: any
  try { f = JSON.parse(text) } catch { return { error: 'not-json' } }
  if (f?.app !== 'it-kompass' || !isNum(f.schema) || !f.data) return { error: 'wrong-file' }
  if (f.schema > SCHEMA) return { error: 'too-new' }
  const d = migrate(f.data, f.schema)
  const ok = Array.isArray(d.terms) && Array.isArray(d.cards) && Array.isArray(d.days)
    && ['de', 'en', 'both'].includes(d.settings.lang) && ['system', 'light', 'dark'].includes(d.settings.theme)
    && isNum(d.settings.newPerDay) && isNum(d.settings.reviewsPerDay) && isId(d.settings.activePath)
    && d.terms.every(t => isId(t?.id) && isNum(t.views) && isNum(t.correct) && isNum(t.wrong) && (t.note === undefined || typeof t.note === 'string'))
    && d.cards.every(c => isId(c?.id) && isNum(c.due) && isNum(c.stability) && isNum(c.difficulty) && isNum(c.reps) && isNum(c.lapses))
    && d.days.every(x => /^\d{4}-\d\d-\d\d$/.test(x?.id) && Array.isArray(x.started) && isNum(x.reviews) && isNum(x.correct) && isNum(x.wrong))
  return ok ? { data: d } : { error: 'damaged' }
}
