import test from 'node:test'
import assert from 'node:assert/strict'
import { termById } from '../src/content'
import { labInfo } from '../src/labs/info'
import type { Exercise } from '../src/labs/engine'
import * as desk from '../src/labs/desk'
import * as watch from '../src/labs/watch'
import * as dir from '../src/labs/directory'
import * as virt from '../src/labs/virtual'
import * as cloud from '../src/labs/cloudadmin'

const labs = { 'service-desk': desk, monitoring: watch, 'active-directory': dir, virtualisation: virt, 'microsoft-365': cloud } as unknown as Record<string, { initial: () => any; exercises: Exercise<any>[] }>
type Step = (s: any) => any
const T0 = desk.templates[0].text, T1 = desk.templates[1].text

/** The intended way through every exercise that is solved by acting. */
const solutions: Record<string, Step[]> = {
  'service-desk/take': [desk.select('INC0010245'), desk.take('INC0010245')],
  'service-desk/priority': [desk.setLevel('INC0010249', 'impact', 1), desk.setLevel('INC0010249', 'urgency', 1)],
  'service-desk/group': [desk.setGroup('INC0010247', 'server')],
  'service-desk/notes': [desk.addNote('INC0010246', false, T0, 'webmail'), desk.addNote('INC0010246', true, T1, 'analysis')],
  'service-desk/resolve': [desk.setResolution('INC0010245', desk.resolutions[0].text), desk.setState('INC0010245', 'resolved')],
  'monitoring/find': [watch.select('LINUX01/var')],
  'monitoring/ack': [watch.acknowledge('LINUX01/var', watch.reasons[0].text)],
  'monitoring/root': [watch.select('SWITCH-OG2/ping')],
  'monitoring/backup': [watch.select('BACKUP01/repo')],
  'monitoring/downtime': [watch.downtime('APP01', watch.reasons[1].text)],
  'monitoring/recheck': [watch.recheck('LINUX01/var')],
  'active-directory/unlock': [dir.verify('p.lindner', 'callback'), dir.unlock('p.lindner')],
  'active-directory/group': [dir.addGroup('e.aydin', 'FS_Einkauf_Lesen')],
  'active-directory/computer': [dir.move('NB-0417', 'laptops')],
  'active-directory/onboarding': [dir.create('Lena Brandt', 'sales'), dir.addGroup('l.brandt', 'GG_Vertrieb'), dir.addGroup('l.brandt', 'VPN_Benutzer')],
  'active-directory/offboarding': [dir.setEnabled('m.novak', false), ...['GG_Alle_Mitarbeiter', 'GG_Einkauf', 'FS_Einkauf_Aendern', 'VPN_Benutzer'].map(g => dir.removeGroup('m.novak', g)), dir.move('m.novak', 'left')],
  'virtualisation/migrate': [virt.migrate('APP01', 'HOST-B')],
  'virtualisation/snapshot': [virt.takeSnapshot('WEB01'), virt.update('WEB01')],
  'virtualisation/old-snapshot': [virt.deleteSnapshot('DB01', 'old')],
  'virtualisation/hung': [virt.power('PRINT01', 'shutdown'), virt.power('PRINT01', 'off'), virt.power('PRINT01', 'on')],
  'microsoft-365/licence': [cloud.toggleLicence('l.brandt', 'premium')],
  'microsoft-365/signin': [cloud.fixDevice('NB-0402')],
  'microsoft-365/mfa': [cloud.verify('e.aydin', 'callback'), cloud.resetMfa('e.aydin')],
  'microsoft-365/mailbox': [cloud.setAccess('info', 'full', 's.kern', true), cloud.setAccess('info', 'sendAs', 's.kern', true)],
  'microsoft-365/suspicious': [cloud.setBlocked('s.kern', true), cloud.revoke('s.kern'), cloud.inform('s.kern')],
  'microsoft-365/lost': [cloud.deviceAction('PH-0117', 'wiped')],
}
/** Typical mistakes: they give feedback and do not solve the exercise. */
const mistakes: Record<string, Step[]> = {
  'service-desk/priority': [desk.setLevel('INC0010249', 'impact', 1)],
  'service-desk/group': [desk.setGroup('INC0010247', 'network')],
  'service-desk/notes': [desk.addNote('INC0010246', false, T1, 'analysis')],
  'service-desk/resolve': [desk.setResolution('INC0010245', desk.resolutions[1].text), desk.setState('INC0010245', 'resolved')],
  'monitoring/ack': [watch.acknowledge('LINUX01/var', ['ok', 'ok'])],
  'monitoring/root': [watch.select('AP-OG2')],
  'active-directory/unlock': [dir.unlock('p.lindner')],
  'active-directory/group': [dir.addGroup('e.aydin', 'FS_Einkauf_Aendern')],
  'active-directory/offboarding': [dir.remove('m.novak')],
  'virtualisation/migrate': [virt.migrate('DC01', 'HOST-B')],
  'virtualisation/snapshot': [virt.update('WEB01')],
  'virtualisation/old-snapshot': [virt.revert('DB01', 'old')],
  'virtualisation/hung': [virt.power('PRINT01', 'off')],
  'microsoft-365/licence': [cloud.toggleLicence('l.brandt', 'basic')],
  'microsoft-365/mfa': [cloud.resetMfa('e.aydin')],
  'microsoft-365/mailbox': [cloud.setAccess('info', 'full', 's.kern', true)],
  'microsoft-365/lost': [cloud.deviceAction('PH-0117', 'retired')],
}

test('overview and simulations agree', () => {
  assert.deepEqual(labInfo.map(l => l.id), Object.keys(labs))
  for (const l of labInfo) assert.equal(l.count, labs[l.id].exercises.length, l.id)
})
test('exercises are complete in both languages', () => {
  for (const [id, lab] of Object.entries(labs)) {
    assert.equal(new Set(lab.exercises.map(e => e.id)).size, lab.exercises.length)
    for (const e of lab.exercises) {
      const w = `${id}/${e.id}`
      for (const b of [e.title, e.task, e.hint, e.success, ...(e.options ?? []).flatMap(o => [o.text, o.feedback])]) assert.ok(b[0].trim() && b[1].trim(), w)
      for (const t of e.terms) assert.ok(termById.has(t), `${w}: unknown term ${t}`)
      assert.ok(e.options ? e.options.length >= 3 : e.done, `${w} cannot be solved`)
      assert.equal(!!e.options, !solutions[w], `${w}: solution script`)
    }
  }
})
const run = (lab: string, n: number, steps: Step[]) => {
  // Exercises are played one after another in the same system, as in the app.
  let s = labs[lab].initial()
  labs[lab].exercises.slice(0, n).forEach(e => { s = e.prepare?.(s) ?? s; for (const f of solutions[`${lab}/${e.id}`] ?? []) s = f(s) })
  const e = labs[lab].exercises[n]
  s = e.prepare?.(s) ?? s
  assert.ok(!e.done?.(s), `${lab}/${e.id} is already solved at the start`)
  return { e, s: steps.reduce((x, f) => f(x), s) }
}
for (const [w, steps] of Object.entries(solutions)) test(`${w} can be solved`, () => {
  const [lab, id] = w.split('/'), { e, s } = run(lab, labs[lab].exercises.findIndex(x => x.id === id), steps)
  assert.ok(e.done!(s)); assert.ok(s.say || w.includes('find') || w.includes('root') || w.includes('backup'))
})
for (const [w, steps] of Object.entries(mistakes)) test(`${w} explains a typical mistake`, () => {
  const [lab, id] = w.split('/'), { e, s } = run(lab, labs[lab].exercises.findIndex(x => x.id === id), steps)
  assert.ok(!e.done!(s), 'not solved'); assert.ok(e.mistake?.(s), 'feedback')
})
test('acting never changes the previous state', () => {
  const a = dir.initial(), copy = structuredClone(a)
  dir.move('NB-0417', 'laptops')(dir.addGroup('e.aydin', 'VPN_Benutzer')(a))
  assert.deepEqual(a, copy)
})
