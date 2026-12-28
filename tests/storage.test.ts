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
test('incomplete or damaged backups are never accepted silently', () => {
  const file = (change: (f: any) => void) => { const f: any = structuredClone(toFile(data())); change(f); return parseFile(JSON.stringify(f)) }
  for (const k of ['settings', 'terms', 'cards', 'days', 'practice', 'collections']) assert.deepEqual(file(f => { delete f.data[k] }), { error: 'damaged' }, `without ${k}`)
  assert.deepEqual(file(f => { f.data = {} }), { error: 'damaged' })
  assert.deepEqual(file(f => { f.data.cards = [] }), { error: 'damaged' }, 'fewer cards than the file says')
  assert.deepEqual(file(f => { f.data.terms.push(f.data.terms[0]) }), { error: 'damaged' }, 'duplicate')
  assert.deepEqual(file(f => { delete f.data.terms[0].views }), { error: 'damaged' })
  assert.deepEqual(file(f => { f.data.cards[0].stability = null }), { error: 'damaged' })
  const text = JSON.stringify(toFile(data()))
  assert.deepEqual(parseFile(text.slice(0, text.length - 40)), { error: 'not-json' })
})
test('a backup from version 0.1.1 is still accepted and complete', () => {
  const old = JSON.stringify({ app: 'it-kompass', schema: 1, exported: '2026-12-01T10:00:00.000Z', data: {
    settings: { id: 'settings', lang: 'both', theme: 'dark', newPerDay: 3, reviewsPerDay: 20, activePath: 'modern-workplace' },
    terms: [{ id: 'virtual-machine', firstSeen: 1, lastSeen: 2, views: 3, correct: 1, wrong: 0, bookmarked: true, note: 'eigene Notiz' }],
    cards: [{ id: 't:virtual-machine:def', due: 5, stability: 3.2, difficulty: 5.1, reps: 2, lapses: 0, last: 4, lastRating: 3 }],
    days: [{ id: '2026-12-01', started: ['virtual-machine'], reviews: 1, correct: 1, wrong: 0, phrase: true }] } })
  const r = parseFile(old)
  assert.ok('data' in r, JSON.stringify(r))
  assert.equal(r.data.settings.activePath, 'modern-workplace')
  assert.equal(r.data.terms[0].note, 'eigene Notiz')
  assert.equal(r.data.cards[0].stability, 3.2)
  assert.deepEqual([r.data.practice, r.data.collections], [[], []])
})
test('older data gets new settings with their defaults', () => {
  const m = migrate({ terms: [], cards: [], days: [], settings: { id: 'settings', lang: 'en' } }, SCHEMA)
  assert.equal(m.settings.lang, 'en')
  assert.equal(m.settings.newPerDay, defaultSettings.newPerDay)
})
