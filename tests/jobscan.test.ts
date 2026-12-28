import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleAds, terms } from '../src/content'
import { buildScanner } from '../src/services/jobscan'

const scan = buildScanner(terms)
const ids = (s: string) => scan(s).hits.map(h => h.term.id)

test('recognises products, abbreviations, other names and inflected words', () => {
  for (const [text, id] of [['Betreuung unserer VMware-Umgebung (vCenter)', 'vmware-vcenter'], ['Administration von AD und Gruppenrichtlinien', 'active-directory'], ['Kenntnisse in Azure AD', 'microsoft-entra-id'], ['1st-Level-Support', 'first-level-support'],
    ['Linux-Server betreuen', 'linux'], ['Tickets in ServiceNow bearbeiten', 'servicenow'], ['unbefristeter Vertrag', 'fixed-term-contract'], ['Sehr gute Deutschkenntnisse', 'skill-levels'], ['Quereinsteiger willkommen', 'career-changer'], ['K8s and Docker', 'kubernetes'], ['SCCM oder Intune', 'configuration-manager'], ['Windows-Administration', 'windows-11']] as const)
    assert.ok(ids(text).includes(id), `${text}: ${ids(text)}`)
})
test('everyday words are no terms', () => {
  assert.deepEqual(ids('Wir sind ein Team mit Herz und lösen jedes Problem. An ad for a nice job in Wien, it is great.'), [])
  assert.ok(!ids('Radiologie und Reportage').includes('active-directory'))
})
test('knows what is only preferred', () => {
  const r = scan('Anforderungen:\n- Kenntnisse in Windows Server\n- Ansible wünschenswert\n\nVon Vorteil:\n- Docker\n- PowerShell\n\nWir bieten:\n- Gleitzeit')
  const opt = Object.fromEntries(r.hits.map(h => [h.term.id, h.need === 'optional']))
  assert.equal(opt['windows-server'], false); assert.equal(opt.ansible, true); assert.equal(opt.docker, true); assert.equal(opt.powershell, true); assert.equal(opt.flexitime, false)
})
test('keeps the text complete and lists unknown names', () => {
  const text = 'Erfahrung mit NetApp, FortiGate und DNS, IT und GmbH'
  const r = scan(text)
  assert.equal(r.pieces.map(p => typeof p === 'string' ? p : p.text).join(''), text)
  assert.deepEqual(r.unknown, ['NetApp', 'FortiGate'])
})
test('the sample advertisements give a useful result in both languages', () => {
  for (const a of sampleAds) for (const text of a.text) assert.ok(scan(text).hits.length >= 10, `${a.id}: ${ids(text).length}`)
  const [de, en] = sampleAds[0].text.map(ids)
  assert.ok(de.filter(x => en.includes(x)).length >= 12, `${de}\n${en}`)
})
test('is fast enough for a long advertisement', () => {
  const at = performance.now(); scan(sampleAds.map(a => a.text.join('\n')).join('\n').repeat(3)); assert.ok(performance.now() - at < 1500)
})
