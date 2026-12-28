import test from 'node:test'
import assert from 'node:assert/strict'
import { SCHEMA, defaultSettings, emptyProgress, migrate, parseFile, toFile } from '../src/storage/schema'

const data = () => ({ ...emptyProgress(), terms: [{ id: 'dns', views: 2, correct: 1, wrong: 0, note: 'Telefonbuch „Ü“' }], cards: [{ id: 't:dns:def', due: 1, stability: 3, difficulty: 5, reps: 1, lapses: 0 }], days: [{ id: '2026-06-15', started: ['dns'], reviews: 1, correct: 1, wrong: 0 }] })

test('export and import keep everything', () => {
  const r = parseFile(JSON.stringify(toFile(data())))
  assert.ok('data' in r)
  assert.deepEqual(r.data, data())
})
test('unusable files are refused with a reason', () => {
  const file = (change: (f: any) => void) => { const f: any = structuredClone(toFile(data())); change(f); return parseFile(JSON.stringify(f)) }
  assert.deepEqual(parseFile('kein json'), { error: 'not-json' })
  assert.deepEqual(parseFile('{"a":1}'), { error: 'wrong-file' })
  assert.deepEqual(parseFile('null'), { error: 'wrong-file' })
  assert.deepEqual(file(f => { f.schema = SCHEMA + 1 }), { error: 'too-new' })
  assert.deepEqual(file(f => { f.data.cards[0].due = 'morgen' }), { error: 'damaged' })
  assert.deepEqual(file(f => { f.data.terms = {} }), { error: 'damaged' })
  assert.deepEqual(file(f => { f.data.settings.lang = 'xx' }), { error: 'damaged' })
})
test('older data gets new settings with their defaults', () => {
  const m = migrate({ terms: [], cards: [], days: [], settings: { id: 'settings', lang: 'en' } }, SCHEMA)
  assert.equal(m.settings.lang, 'en')
  assert.equal(m.settings.newPerDay, defaultSettings.newPerDay)
})
