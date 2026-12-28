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
    ['Netzlaufwerk', 'mapped-drive'], ['helpdesk', 'service-desk'], ['Datensicherung', 'backup'], ['2FA', 'mfa'], ['RDP', 'remote-desktop'], ['group policy', 'group-policy']]) assert.equal(first(q), id, q)
})
test('finds commands', () => assert.ok(search(index, 'ipconfig').slice(0, 3).includes('ip-address')))
test('forgives typing mistakes', () => {
  for (const [q, id] of [['Activ Directory', 'active-directory'], ['Pishing', 'phishing'], ['Gruppenrichtline', 'group-policy'], ['Bitloker', 'bitlocker'], ['Druckwarteschalnge', 'print-spooler']]) assert.equal(first(q), id, q)
})
test('a missing name gives nothing instead of similar-looking entries', () => {
  // The report was "vCenter" while no such entry existed.
  const without = buildIndex(terms.filter(t => !t.id.startsWith('vmware') && t.id !== 'vmotion' && !JSON.stringify([t.name, t.aliases, t.definition, t.explanation, t.example, t.encounter, t.uses]).includes('vCenter')))
  assert.deepEqual(search(without, 'vCenter'), [])
  for (const q of ['Salesforce', 'Photoshop', 'Bamboo', 'Quantum', 'zzz', 'Weihnachten']) {
    const hits = search(index, q).map(id => terms.find(t => t.id === id)!)
    assert.ok(hits.every(t => JSON.stringify(t).toLowerCase().includes(q.toLowerCase())), `${q}: ${hits.map(t => t.id)}`)
  }
})
test('an exact name comes first for every entry', () => {
  for (const t of terms) assert.equal(first(t.name), t.id, t.name)
})
test('all products named in the scope of 1.0 are found', () => {
  for (const [q, id] of [['Checkmk', 'checkmk'], ['Nagios', 'nagios'], ['Zabbix', 'zabbix'], ['PRTG', 'prtg'], ['Grafana', 'grafana'], ['Prometheus', 'prometheus'], ['vCenter', 'vmware-vcenter'], ['vSphere', 'vmware-vsphere'], ['ESXi', 'vmware-esxi'], ['Hyper-V', 'hyper-v'],
    ['Proxmox', 'proxmox-ve'], ['Veeam', 'veeam'], ['Azure DevOps', 'azure-devops'], ['Kanban', 'kanban'], ['Scrum', 'scrum'], ['Jira', 'jira'], ['Zendesk', 'zendesk'], ['CMDB', 'cmdb'], ['RITM', 'servicenow-ritm'], ['SCTASK', 'servicenow-sctask'], ['REQ', 'servicenow-req'], ['CHG', 'servicenow-chg'],
    ['Incident Management', 'incident-management'], ['Change Management', 'change-management'], ['Intune', 'microsoft-intune'], ['Autopilot', 'windows-autopilot'], ['Azure', 'azure'], ['SSH', 'ssh'], ['RDP', 'remote-desktop'], ['Linux', 'linux'], ['PowerShell', 'powershell'], ['Docker', 'docker'], ['Kubernetes', 'kubernetes'], ['K8s', 'kubernetes'],
    ['Ansible', 'ansible'], ['Salt Project', 'salt-project'], ['Citrix', 'citrix'], ['Remote Desktop Manager', 'remote-desktop-manager'], ['TeamViewer', 'teamviewer'], ['AnyDesk', 'anydesk'], ['PuTTY', 'putty'], ['WinSCP', 'winscp'], ['SCCM', 'configuration-manager'], ['WSUS', 'wsus'], ['Microsoft Defender', 'microsoft-defender'],
    ['BitLocker', 'bitlocker'], ['DNS', 'dns'], ['DHCP', 'dhcp'], ['MCP', 'model-context-protocol'], ['RAG', 'retrieval-augmented-generation'], ['LLM', 'large-language-model']]) assert.equal(first(q), id, q)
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
