import test from 'node:test'
import assert from 'node:assert/strict'
import * as content from '../src/content'
import { validate, type Content } from '../src/services/validate'
import { ui } from '../src/i18n/ui'

test('all published content is valid', () => assert.deepEqual(validate(content).errors, []))

test('interface texts exist in both languages with the same placeholders', () => {
  for (const [k, v] of Object.entries(ui)) {
    assert.ok(v[0].trim() && v[1].trim(), k)
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
    assert.equal(vars(v[0]), vars(v[1]), k)
  }
})

test('the validator finds broken content', () => {
  const copy = (): Content => structuredClone({ terms: content.terms, categories: content.categories, questions: content.questions, phrases: content.phrases, paths: content.paths })
  const broken = (change: (c: any) => void) => { const c = copy(); change(c); return validate(c).errors.join('\n') }
  assert.match(broken(c => { c.terms[0].explanation = ['nur Deutsch', ''] }), /English text is missing/)
  assert.match(broken(c => c.terms.push(c.terms[0])), /duplicate id/)
  assert.match(broken(c => { c.terms[0].related = ['gibt-es-nicht'] }), /unknown term/)
  assert.match(broken(c => { c.terms[0].category = 'x' }), /unknown category/)
  assert.match(broken(c => { c.terms[0].prerequisites = [c.terms[1].id]; c.terms[1].prerequisites = [c.terms[0].id] }), /circular/)
  assert.match(broken(c => { c.terms[0].resources = [{ label: 'x', url: 'http://unsicher', lang: 'de' }] }), /invalid link/)
  assert.match(broken(c => { c.questions[0].options[0].why = ['a', 'b'] }), /first option/)
  assert.match(broken(c => { c.questions[0].options = c.questions[0].options.slice(0, 1) }), /at least three/)
  assert.match(broken(c => c.paths[0].stages[0].terms.push('nichts')), /unknown term/)
})
