import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY, dayKey, newCard, retrievability, review, startOfDay } from '../src/services/fsrs'
import { cardId, collectionPath, facesOf, nextTerms, openTerms, pathProgress, recommendedPath, stateOf, weakTerms } from '../src/services/progress'
import { buildQuiz, checkFill } from '../src/services/quiz'
import { paths, questions, termById, terms } from '../src/content'
import type { CardRecord } from '../src/types/progress'

const now = new Date(2026, 5, 15, 10).getTime()

test('recall is 90 % when the interval equals the stability', () => assert.ok(Math.abs(retrievability(7, 7) - 0.9) < 1e-9))

test('better ratings give longer intervals', () => {
  const due = ([1, 2, 3, 4] as const).map(r => review(newCard('x', now), r, now).due)
  assert.ok(due[0] < due[1] && due[1] < due[2] && due[2] < due[3])
})

test('intervals grow with each success and shrink after forgetting', () => {
  let c = newCard('x', now), at = now
  const gaps: number[] = []
  for (let i = 0; i < 6; i++) { c = review(c, 3, at); gaps.push(c.due - at); at = c.due + 9 * 3600_000 }
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] > gaps[i - 1], `${gaps}`)
  const failed = review(c, 1, at)
  assert.ok(failed.stability < c.stability && failed.lapses === 1)
  assert.ok(failed.due - at <= 10 * 60_000)
})

test('opening an entry never counts as learned', () => {
  const rec = { id: 'dns', views: 50, correct: 0, wrong: 0 }
  assert.equal(stateOf('dns', undefined, new Map(), now), 'new')
  assert.equal(stateOf('dns', rec, new Map(), now), 'viewed')
})

test('learning states follow the reviews', () => {
  const card = (face: 'def' | 'rev', x: Partial<CardRecord> = {}): [string, CardRecord] => { const id = cardId('dns', face); return [id, { ...newCard(id, now + 5 * DAY), reps: 1, last: now - DAY, lastRating: 3, stability: 5, ...x }] }
  const rec = { id: 'dns', views: 1, correct: 2, wrong: 0 }
  assert.equal(stateOf('dns', rec, new Map([card('def')]), now), 'learning')
  assert.equal(stateOf('dns', rec, new Map([card('def'), card('rev')]), now), 'learned')
  assert.equal(stateOf('dns', rec, new Map([card('def'), card('rev', { due: now - 1 })]), now), 'review')
  assert.equal(stateOf('dns', { ...rec, lastAnswer: { at: now, ok: false } }, new Map([card('def'), card('rev')]), now), 'review')
  const strong = { stability: 30, due: now + 30 * DAY }
  assert.equal(stateOf('dns', rec, new Map([card('def', strong), card('rev', strong)]), now), 'mastered')
  assert.equal(stateOf('dns', { ...rec, correct: 1 }, new Map([card('def', strong), card('rev', strong)]), now), 'learned')
})

test('new terms follow the active path and skip started ones', () => {
  const started = new Map([[cardId('service-desk', 'def'), newCard(cardId('service-desk', 'def'), now)]])
  assert.deepEqual(nextTerms(path('first-support-job'), terms, started, 2).map(t => t.id), ['ticket', 'incident'])
})

const path = (id: string) => paths.find(p => p.id === id)!
const allStarted = (ids: string[]) => new Map(ids.map(id => [cardId(id, 'def'), newCard(cardId(id, 'def'), now)]))

test('a finished path gives no terms from elsewhere and names the next path', () => {
  const p = path('express'), ids = p.stages.flatMap(s => s.terms), cards = allStarted(ids)
  assert.equal(nextTerms(p, terms, new Map(), 500).length, ids.length)
  assert.deepEqual(nextTerms(p, terms, cards, 500), [])
  assert.equal(recommendedPath(p, paths, cards)?.id, 'first-support-job')
  assert.ok(openTerms(terms, cards, 5).length === 5, 'other terms are available only on request')
  assert.equal(recommendedPath(p, paths, allStarted(terms.map(t => t.id))), undefined)
})
test('a path is complete only when every term is learned', () => {
  const p = path('ai-support')
  assert.equal(pathProgress(p, () => 'learned').complete, true)
  assert.equal(pathProgress(p, id => id === 'chatgpt' ? 'learning' : 'mastered').complete, false)
  assert.equal(pathProgress(collectionPath({ id: 'x', name: 'x', created: 0, terms: [] }), () => 'learned').complete, false)
})
test('there are six paths in a chain that ends', () => {
  const seen: string[] = []
  for (let p: typeof paths[number] | undefined = paths[0]; p; p = paths.find(x => x.id === p!.next)) { assert.ok(!seen.includes(p.id)); seen.push(p.id) }
  assert.deepEqual(seen, ['express', 'first-support-job', 'enterprise-itsm', 'junior-admin', 'modern-workplace', 'ai-support'])
})

test('weak terms are those answered wrongly', () => {
  assert.deepEqual(weakTerms([{ id: 'dns', views: 0, correct: 0, wrong: 2 }, { id: 'dhcp', views: 0, correct: 4, wrong: 1 }], []), ['dns'])
})

test('abbreviation cards exist only where there is a full form', () => {
  assert.ok(facesOf(termById.get('dns')!).includes('abbr'))
  assert.ok(!facesOf(termById.get('ticket')!).includes('abbr'))
})

test('quizzes are complete and have exactly one right answer', () => {
  for (let i = 0; i < 40; i++) for (const mode of ['mixed', 'abbreviations', 'scenarios'] as const) {
    const quiz = buildQuiz(terms, terms, questions, 10, mode)
    assert.equal(quiz.length, 10, mode)
    assert.equal(new Set(quiz.map(q => q.id)).size, 10)
    for (const q of quiz) {
      if (q.type === 'choice') {
        assert.equal(q.choices.filter(c => c.correct).length, 1, q.id)
        assert.equal(new Set(q.choices.map(c => c.text[0])).size, q.choices.length, q.id)
      }
      if (q.type === 'match') assert.deepEqual([...q.right].sort(), q.pairs.map(p => p.id).sort())
    }
  }
})

test('a small topic still gives a quiz', () => assert.ok(buildQuiz(terms.filter(t => t.category === 'platforms'), terms, questions, 10).length >= 5))

test('typed answers ignore case and spaces', () => {
  assert.ok(checkFill(['ipconfig /all'], ' IPCONFIG/ALL '))
  assert.ok(!checkFill(['443'], '80'))
})

test('days are counted in local time', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 0, 1).getTime()), '2026-01-05')
  assert.equal(startOfDay(now), new Date(2026, 5, 15).getTime())
})
