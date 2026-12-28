import test from 'node:test'
import assert from 'node:assert/strict'
import { terms } from '../src/content'
import { buildScanner } from '../src/services/jobscan'

const scan = buildScanner(terms)
const AD = 'active-directory', M365 = 'microsoft-365', LX = 'linux', CMK = 'checkmk', DOC = 'docker', WS = 'windows-server', PS = 'powershell', ANS = 'ansible', JIRA = 'jira'
/** [text, mandatory, preferred, not clear] */
type Case = [string, string[], string[], string[]?]
const check = (name: string, cases: Case[]) => test(name, () => {
  for (const [text, required, optional, unclear = []] of cases) {
    const got = Object.fromEntries(scan(text).hits.map(h => [h.term.id, h.need ?? 'unclear']))
    const want = { ...Object.fromEntries(required.map(x => [x, 'required'])), ...Object.fromEntries(optional.map(x => [x, 'optional'])), ...Object.fromEntries(unclear.map(x => [x, 'unclear'])) }
    for (const [id, need] of Object.entries(want)) assert.equal(got[id], need, `${id} in "${text}"`)
    for (const h of scan(text).hits) if (h.term.category !== 'jobs' && !(h.term.id in want)) assert.fail(`${h.term.id} is missing in the expectation for "${text}"`)
  }
})

test('the reported advertisement', () => {
  const text = 'Active Directory und Microsoft 365 sind zwingend erforderlich. Linux und Checkmk sind von Vorteil.'
  for (const t of [text, text.replace('. ', '.\n'), text.replace('. ', '.\n\n')])
    assert.deepEqual(Object.fromEntries(scan(t).hits.filter(h => h.term.category !== 'jobs').map(h => [h.term.id, h.need])), { [AD]: 'required', [M365]: 'required', [LX]: 'optional', [CMK]: 'optional' })
})
check('German: mandatory and preferred in one paragraph', [
  ['Linux und Checkmk sind von Vorteil. Active Directory und Microsoft 365 sind zwingend erforderlich.', [AD, M365], [LX, CMK]],
  ['Active Directory ist Voraussetzung, Linux ist von Vorteil.', [AD], [LX]],
  ['Active Directory ist zwingend erforderlich und Linux wünschenswert.', [AD], [LX]],
  ['Erforderlich sind Active Directory und Microsoft 365, von Vorteil sind Linux und Checkmk.', [AD, M365], [LX, CMK]],
  ['Erforderlich sind Active Directory und Microsoft 365, Linux ist von Vorteil.', [AD, M365], [LX]],
  ['Active Directory setzen wir voraus, idealerweise kennen Sie auch Linux und Docker.', [AD], [LX, DOC]],
  ['Sie arbeiten mit Active Directory. Linux wäre von Vorteil. Wir nutzen Jira.', [], [LX], [AD, JIRA]],
  ['Kenntnisse in Active Directory (zwingend) und Linux (von Vorteil).', [AD], [LX]],
  ['Active Directory und Microsoft 365 sind zwingend\nerforderlich. Linux und Checkmk sind\nvon Vorteil.', [AD, M365], [LX, CMK]],
])
check('German: separated by punctuation', [
  ['Active Directory: zwingend erforderlich; Linux: von Vorteil; Docker: wünschenswert', [AD], [LX, DOC]],
  ['Zwingend erforderlich: Active Directory, Microsoft 365. Von Vorteil: Linux, Checkmk, Docker.', [AD, M365], [LX, CMK, DOC]],
  ['Muss: Active Directory! Kann: Linux', [AD], [LX]],
  ['Active Directory (z. B. Gruppenverwaltung) ist ein Muss. Linux ist ein Plus.', [AD], [LX]],
  ['Active Directory (z. B. aus dem 1. Level) ist ein Muss. Linux ist ein Plus.', [AD, 'first-level-support'], [LX]],
  ['Active Directory ist Pflicht.Linux ist ein Plus.', [AD], [LX]],
])
check('German: bullet points and headings', [
  ['- Active Directory zwingend erforderlich\n- Microsoft 365\n- Linux von Vorteil', [AD], [LX], [M365]],
  ['• Active Directory zwingend erforderlich • Linux von Vorteil • Docker', [AD], [LX], [DOC]],
  ['Zwingend erforderlich:\n- Active Directory\n- Microsoft 365\n\nVon Vorteil:\n\n- Linux\n- Checkmk\n\nWir arbeiten mit Jira.', [AD, M365], [LX, CMK], [JIRA]],
  ['Wünschenswert\n* Linux\n* Docker\nAnforderungen:\n* Active Directory', [], [LX, DOC], [AD, 'service-request']],
  ['Von Vorteil:\n- Linux\n- PowerShell ist zwingend erforderlich', [PS], [LX]],
])
check('German: several technologies share one qualification', [
  ['Linux, Docker und Ansible sind von Vorteil.', [], [LX, DOC, ANS]],
  ['Erfahrung mit Linux und Checkmk ist wünschenswert.', [], [LX, CMK]],
  ['Erste Erfahrung mit Linux oder Docker ist von Vorteil, aber kein Muss.', [], [LX, DOC]],
  ['Linux-, Docker- und PowerShell-Kenntnisse sind zwingend erforderlich.', [LX, DOC, PS], []],
  ['Idealerweise bringen Sie Kenntnisse in Linux, Docker und Ansible mit.', [], [LX, DOC, ANS]],
])
check('English: required and preferred', [
  ['Active Directory and Microsoft 365 are required. Linux and Checkmk are a plus.', [AD, M365], [LX, CMK]],
  ['Active Directory and Microsoft 365 are required. Linux and Checkmk are preferred.', [AD, M365], [LX, CMK]],
  ['Active Directory (must have), Linux (nice to have), Docker', [AD], [LX], [DOC]],
  ['Active Directory is mandatory, while Linux and Docker are preferred.', [AD], [LX, DOC]],
  ['Required: Active Directory, Microsoft 365. Preferred: Linux, Docker.', [AD, M365], [LX, DOC]],
  ['We require Active Directory and Microsoft 365, but Linux and Docker are nice to have.', [AD, M365], [LX, DOC]],
  ['You must have experience with Active Directory; ideally you also know Linux and Docker.', [AD], [LX, DOC]],
  ['Experience with Linux, Docker and Ansible is desirable.', [], [LX, DOC, ANS]],
  ['Linux is not required but would be an advantage.', [], [LX]],
  ['Required qualifications:\n- Active Directory\n- Microsoft 365\n\nPreferred qualifications:\n- Linux\n- Docker', [AD, M365], [LX, DOC]],
  ['• Active Directory (required)\n• Linux (preferred)\n• Jira', [AD], [LX], [JIRA]],
])
check('ambiguous wording stays without a label', [
  ['Sie haben Erfahrung mit Windows Server, Linux ist von Vorteil.', [], [LX], [WS]],
  ['Sie betreuen Windows Server und Linux ist von Vorteil.', [], [LX], [WS]],
  ['Sie betreuen Windows Server, ein Führerschein ist von Vorteil.', [], [], [WS]],
  ['Ein Führerschein ist von Vorteil, Linux setzen Sie täglich ein.', [], [], [LX]],
  ['Ein Vorteil für Sie: Sie arbeiten täglich mit Docker.', [], [], [DOC]],
  ['You support Linux as required.', [], [], [LX]],
  ['Führerschein erforderlich, Sie betreuen Linux.', [], [], [LX]],
  ['Active Directory ist erforderlich, Linux nicht.', [AD], [], [LX]],
  ['Kenntnisse in Linux sind nicht erforderlich.', [], [], [LX]],
  ['You will work with Active Directory, Linux is a plus.', [], [LX], [AD]],
  ['Wir arbeiten mit Linux und Docker.', [], [], [LX, DOC]],
  ['Linux ist von Vorteil. Sie administrieren unsere Linux-Server.', [], [], [LX]],
  ['Linux ist von Vorteil. Für diese Stelle ist Linux aber zwingend erforderlich.', [LX], []],
])
