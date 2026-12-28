import test from 'node:test'
import assert from 'node:assert/strict'
import { terms } from '../src/content'
import { buildIndex, search } from '../src/services/search'
import { buildLinker } from '../src/services/linkify'
import { distance } from '../src/services/text'

const index = buildIndex(terms)
const first = (q: string) => search(index, q)[0]

test('finds names, abbreviations, aliases and both languages', () => {
  for (const [q, id] of [['DNS', 'dns'], ['ad', 'active-directory'], ['Azure AD', 'microsoft-entra-id'], ['Störung', 'incident'], ['stoerung', 'incident'], ['network drive', 'mapped-drive'],
    ['Netzlaufwerk', 'mapped-drive'], ['helpdesk', 'service-desk'], ['Datensicherung', 'backup'], ['2FA', 'mfa'], ['ipconfig', 'ip-address'], ['RDP', 'remote-desktop'], ['group policy', 'group-policy']]) assert.equal(first(q), id, q)
})
test('forgives typing mistakes', () => {
  for (const [q, id] of [['Activ Directory', 'active-directory'], ['Pishing', 'phishing'], ['Gruppenrichtline', 'group-policy'], ['Bitloker', 'bitlocker'], ['Druckwarteschalnge', 'print-spooler']]) assert.equal(first(q), id, q)
})
test('gives nothing for nonsense', () => assert.deepEqual(search(index, 'xqzwvk'), []))
test('distance counts swapped letters once', () => { assert.equal(distance('abcd', 'abdc', 2), 1); assert.equal(distance('a', 'abcdef', 2), 3) })

test('is fast with several thousand entries', () => {
  const many = Array.from({ length: 60 }, (_, i) => terms.map(t => ({ ...t, id: `${t.id}-${i}`, name: `${t.name} ${i}` }))).flat()
  const big = buildIndex(many)
  const at = performance.now()
  for (const q of ['aktive', 'netzwerk', 'pishing', 'kennwort']) search(big, q)
  assert.ok((performance.now() - at) / 4 < 150, `${many.length} entries: ${((performance.now() - at) / 4).toFixed(0)} ms per search`)
})

test('links terms in texts, but not to themselves and not inside words', () => {
  const link = buildLinker(terms)
  const ids = (s: string, self?: string) => link(s, self).filter(p => typeof p !== 'string').map(p => (p as { id: string }).id)
  assert.deepEqual(ids('Der DNS-Server und mehrere Tickets'), ['dns', 'ticket'])
  assert.deepEqual(ids('DNS und DHCP', 'dns'), ['dhcp'])
  assert.deepEqual(ids('Radiologie, Reportage, VMwarexy'), [])
  assert.equal(link('a DNS b DNS').map(p => typeof p === 'string' ? p : p.text).join(''), 'a DNS b DNS')
})
