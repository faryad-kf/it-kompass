import { useState } from 'react'
import { Label, T, usePick } from '../i18n'
import type { Bi } from '../types/content'
import { Do, Field, IdentityCheck, Tabs, Window } from './ui'
import type { ViewProps } from './engine'
import * as C from './cloudadmin'

type P = ViewProps<C.CloudState>
const home: Record<C.CloudState['tab'], Bi> = {
  users: ['In echt: Microsoft 365 Admin Center und Entra Admin Center', 'In reality: Microsoft 365 admin centre and Entra admin centre'],
  mailboxes: ['In echt: Exchange Admin Center', 'In reality: Exchange admin centre'],
  devices: ['In echt: Intune Admin Center', 'In reality: Intune admin centre'],
  signins: ['In echt: Entra Admin Center', 'In reality: Entra admin centre'],
}

export function CloudView({ state: s, act }: P) {
  return (
    <Window title={['Alpenblick Handel GmbH: Microsoft-365-Verwaltung', 'Alpenblick Handel GmbH: Microsoft 365 administration']}>
      <Tabs name={['Bereich', 'Area']} value={s.tab} onChange={t => act(C.tab(t))} options={[['users', ['Benutzer', 'Users']], ['mailboxes', ['Postfächer', 'Mailboxes']], ['devices', ['Geräte', 'Devices']], ['signins', ['Anmeldeprotokoll', 'Sign-in log']]]} />
      <p className="small muted pad-x"><Label v={home[s.tab]} /></p>
      {s.tab === 'signins' ? <SignIns s={s} act={act} /> : s.tab === 'mailboxes' ? <Mailboxes state={s} act={act} /> : s.tab === 'devices' ? <Devices state={s} act={act} /> : <Users state={s} act={act} />}
    </Window>
  )
}

const SignIns = ({ s, act }: { s: C.CloudState; act: P['act'] }) => (
  <ul className="log">{[...s.signIns].sort((a, b) => a.time.localeCompare(b.time)).map(x => (
    <li key={x.id}>
      <span className="num">{x.time}</span>
      <button type="button" className="link" onClick={() => act(st => C.select(x.user)(C.tab('users')(st)))}>{C.user(s, x.user).name}</button>
      <span>{x.app}</span><span><Label v={x.place} /></span>
      <span className="row" style={{ gap: 8 }}><span className={`pill ${x.result === 'ok' ? 'OK' : 'CRITICAL'}`}><Label v={x.result === 'ok' ? ['Erfolgreich', 'Success'] : ['Fehler', 'Failure']} /></span><span className="small"><Label v={x.reason} /></span></span>
    </li>
  ))}</ul>
)

function Users({ state: s, act }: P) {
  const u = s.users.find(x => x.id === s.selected)
  return (
    <div className="split">
      <ul className="queue plain">{s.users.map(x => <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(C.select(x.id))}><strong>{x.name}</strong><span className="small muted"><Label v={x.blocked ? ['Anmeldung blockiert', 'Sign-in blocked'] : x.licences.length ? x.job : ['Keine Lizenz', 'Unlicensed']} /></span></button></li>)}</ul>
      {u ? <div className="detail" key={u.id}>
        <h3>{u.name}</h3><p className="mono small muted">{C.upn(u.id)}</p>
        <div className="fields">
          <Field name={['Lizenzen', 'Licences']} help={['Erst eine Lizenz schaltet Postfach, Office-Apps und weitere Dienste frei. Sie kostet pro Benutzer und Monat.', 'Only a licence unlocks mailbox, Office apps and other services. It costs money per user and month.']}>
            <div className="stack" style={{ gap: 6 }}>{(Object.keys(C.licences) as C.Licence[]).map(l => <label key={l} className="tick"><input type="checkbox" checked={u.licences.includes(l)} onChange={() => act(C.toggleLicence(u.id, l))} /><span>{C.licences[l]}<br /><span className="small muted"><Label v={C.licenceInfo[l]} />, <Label v={[`${C.used(s, l)} von ${s.seats[l]} vergeben`, `${C.used(s, l)} of ${s.seats[l]} assigned`]} /></span></span></label>)}</div>
          </Field>
          <Field name={['MFA-Methode', 'MFA method']} help={['Zweiter Nachweis neben dem Kennwort. Bei einem neuen Smartphone muss er neu eingerichtet werden.', 'Second proof besides the password. With a new smartphone it has to be set up again.']}><Label v={u.mfa ?? ['Noch nicht eingerichtet', 'Not set up yet']} /></Field>
          <Field name={['Anmeldung', 'Sign-in']} help={['Blockiert heißt: Neue Anmeldungen sind gesperrt. Bereits offene Sitzungen laufen weiter, bis sie beendet werden.', 'Blocked means that new sign-ins are refused. Sessions already open continue until they are revoked.']}><Label v={u.blocked ? ['Blockiert', 'Blocked'] : ['Erlaubt', 'Allowed']} />, <Label v={[`${u.sessions} aktive Sitzungen`, `${u.sessions} active sessions`]} /></Field>
          <Field name={['Gruppen', 'Groups']} help={['Über Gruppen erhalten Benutzer Zugriff auf Teams, Ordner und oft auch Lizenzen.', 'Through groups users get access to teams, folders and often licences too.']}>{u.groups.join(', ')}</Field>
          <IdentityCheck value={s.proof[u.id]} onChange={p => act(C.verify(u.id, p))} />
        </div>
        <div className="row actions">
          <Do disabled={!u.mfa} onClick={() => act(C.resetMfa(u.id))}><Label v={['MFA neu einrichten lassen', 'Require MFA re-registration']} /></Do>
          <Do onClick={() => act(C.setBlocked(u.id, !u.blocked))}><Label v={u.blocked ? ['Anmeldung erlauben', 'Allow sign-in'] : ['Anmeldung blockieren', 'Block sign-in']} /></Do>
          <Do disabled={!u.sessions} onClick={() => act(C.revoke(u.id))}><Label v={['Sitzungen beenden', 'Revoke sessions']} /></Do>
          <Do disabled={s.informed.includes(u.id)} onClick={() => act(C.inform(u.id))}><Label v={s.informed.includes(u.id) ? ['IT-Sicherheit informiert', 'IT security informed'] : ['IT-Sicherheit informieren', 'Inform IT security']} /></Do>
        </div>
      </div> : <p className="muted pad"><T k="pickEntry" /></p>}
    </div>
  )
}

function Mailboxes({ state: s, act }: P) {
  const pick = usePick(), m = s.mailboxes.find(x => x.id === s.selected)
  const rights: ['full' | 'sendAs', Bi, Bi][] = [
    ['full', ['Lesen und verwalten (Vollzugriff)', 'Read and manage (Full access)'], ['Öffnet das Postfach in Outlook. Erlaubt nicht automatisch das Senden mit dieser Adresse.', 'Opens the mailbox in Outlook. Does not automatically allow sending from this address.']],
    ['sendAs', ['Senden als', 'Send as'], ['E-Mails erscheinen mit der Adresse des Postfachs als Absender.', 'Emails show the mailbox’s address as the sender.']],
  ]
  return (
    <div className="split">
      <ul className="queue plain">{s.mailboxes.map(x => <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(C.select(x.id))}><strong>{x.id}@</strong><span className="small muted"><Label v={x.name} /></span></button></li>)}</ul>
      {m ? <div className="detail" key={m.id}><h3>{C.upn(m.id)}</h3><div className="fields">{rights.map(([k, name, help]) => (
        <Field key={k} name={name} help={help}><div className="stack" style={{ gap: 6 }}>{s.users.map(u => <label key={u.id} className="tick"><input type="checkbox" checked={m[k].includes(u.id)} aria-label={`${pick(name)}: ${u.name}`} onChange={e => act(C.setAccess(m.id, k, u.id, e.target.checked))} /><span>{u.name}</span></label>)}</div></Field>
      ))}</div></div> : <p className="muted pad"><T k="pickEntry" /></p>}
    </div>
  )
}

function Devices({ state: s, act }: P) {
  const d = s.devices.find(x => x.id === s.selected)
  return (
    <div className="split">
      <ul className="queue plain">{s.devices.map(x => <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(C.select(x.id))}><strong className="mono">{x.id}</strong><span className="small muted">{C.user(s, x.user).name}</span><span className={`pill ${x.compliant ? 'OK' : 'CRITICAL'}`}><Label v={x.compliant ? ['konform', 'compliant'] : ['nicht konform', 'not compliant']} /></span></button></li>)}</ul>
      {d ? <DeviceDetail key={d.id} d={d} s={s} act={act} /> : <p className="muted pad"><T k="pickEntry" /></p>}
    </div>
  )
}
function DeviceDetail({ d, s, act }: { d: C.Device; s: C.CloudState; act: P['act'] }) {
  const [sure, setSure] = useState<'retired' | 'wiped' | null>(null)
  return (
    <div className="detail">
      <h3 className="mono">{d.id}</h3><p><Label v={d.kind} />, {C.user(s, d.user).name}</p>
      <div className="fields">
        <Field name={['Konformität', 'Compliance']} help={['Erfüllt das Gerät die Sicherheitsregeln der Firma? Nicht konforme Geräte können vom Zugriff ausgeschlossen werden.', 'Does the device meet the company’s security rules? Non-compliant devices can be denied access.']}><Label v={d.note} /></Field>
        <Field name={['Eigentum', 'Ownership']} help={['Auf privaten Geräten darf die Firma nur ihre eigenen Daten löschen.', 'On private devices the company may only delete its own data.']}><Label v={d.owner === 'company' ? ['Firmengerät', 'Company device'] : ['Privates Gerät', 'Private device']} /></Field>
        <Field name={['Verwaltung', 'Management']} help={['Zeigt, ob das Gerät noch von Intune verwaltet wird.', 'Shows whether the device is still managed by Intune.']}><Label v={d.state === 'active' ? ['Verwaltet', 'Managed'] : d.state === 'retired' ? ['Abgekoppelt', 'Retired'] : ['Wird zurückgesetzt', 'Being wiped']} /></Field>
      </div>
      {d.state === 'active' && <div className="row actions">
        {!d.compliant && <Do main onClick={() => act(C.fixDevice(d.id))}><Label v={['BitLocker aktivieren und neu prüfen', 'Activate BitLocker and check again']} /></Do>}
        <Do onClick={() => sure === 'retired' ? act(C.deviceAction(d.id, 'retired')) : setSure('retired')}><Label v={['Abkoppeln (Retire)', 'Retire']} />{sure === 'retired' && <> <Label v={['(bestätigen)', '(confirm)']} /></>}</Do>
        <Do danger onClick={() => sure === 'wiped' ? act(C.deviceAction(d.id, 'wiped')) : setSure('wiped')}><Label v={['Zurücksetzen (Wipe)', 'Wipe']} />{sure === 'wiped' && <> <Label v={['(bestätigen)', '(confirm)']} /></>}</Do>
      </div>}
    </div>
  )
}
