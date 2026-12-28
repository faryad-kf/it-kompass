import { useState } from 'react'
import { LuFolder, LuLaptop, LuUser, LuUserX, LuLock } from 'react-icons/lu'
import { usePick, Label, T } from '../i18n'
import { Choice, Do, Field, IdentityCheck, Window } from './ui'
import type { ViewProps } from './engine'
import * as A from './directory'

export function DirectoryView({ state: s, act }: ViewProps<A.DirState>) {
  const pick = usePick()
  const users = s.users.filter(x => x.ou === s.ou), computers = s.computers.filter(x => x.ou === s.ou)
  const user = s.users.find(x => x.id === s.selected), computer = s.computers.find(x => x.id === s.selected)
  return (
    <Window title={['alpenblick.example: Benutzer und Computer', 'alpenblick.example: users and computers']}>
      <details className="requests" open><summary><Label v={['Anträge', 'Requests']} /></summary><ul>{A.requests.map(r => <li key={r.id}><span className="mono">{r.id}</span> <span className={`tag ${r.approved ? 'p1' : ''}`}><Label v={r.approved ? ['genehmigt', 'approved'] : ['offen', 'pending']} /></span><p className="small"><Label v={r.text} /></p></li>)}</ul></details>
      <div className="tree-split">
        <ul className="tree" aria-label={pick(['Organisationseinheiten', 'Organisational units'])}>
          {A.ous.map(o => <li key={o.id} className={o.parent ? 'child' : ''}><button type="button" aria-current={o.id === s.ou || undefined} onClick={() => act(A.open(o.id))}><LuFolder size={16} aria-hidden="true" /><span><Label v={o.name} /></span></button></li>)}
        </ul>
        <div className="queue-wrap">
          <ul className="queue plain">
            {users.map(x => <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(A.select(x.id))}>{x.enabled ? <LuUser size={17} aria-hidden="true" /> : <LuUserX size={17} aria-hidden="true" />}<strong>{x.name}</strong><span className="small muted">{!x.enabled ? <Label v={['deaktiviert', 'disabled']} /> : x.locked ? <><LuLock size={13} aria-hidden="true" /> <Label v={['gesperrt', 'locked']} /></> : <Label v={x.job} />}</span></button></li>)}
            {computers.map(x => <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(A.select(x.id))}><LuLaptop size={17} aria-hidden="true" /><strong className="mono">{x.id}</strong><span className="small muted"><Label v={['Computer', 'Computer']} /></span></button></li>)}
            {users.length + computers.length === 0 && <li className="muted small pad"><Label v={['Keine Objekte in dieser OU.', 'No objects in this OU.']} /></li>}
          </ul>
          <NewUser key={s.ou} act={act} />
        </div>
      </div>
      {user ? <UserDetail key={user.id} x={user} s={s} act={act} /> : computer ? <div className="detail wide">
        <h3 className="mono">{computer.id}</h3><p><Label v={computer.info} /></p><Move id={computer.id} ou={computer.ou} act={act} />
      </div> : <p className="muted pad"><T k="pickEntry" /></p>}
    </Window>
  )
}
type Act = ViewProps<A.DirState>['act']

const Move = ({ id, ou, act }: { id: string; ou: string; act: Act }) => (
  <Field name={['Organisationseinheit', 'Organisational unit']} help={['Ordner im Verzeichnis. Er bestimmt, welche Gruppenrichtlinien gelten. Berechtigungen kommen dagegen von Gruppen.', 'Folder in the directory. It determines which group policies apply. Permissions, on the other hand, come from groups.']}>
    <Choice id="move-ou" label={['Verschieben nach', 'Move to']} value={ou} options={A.ous.filter(o => o.id !== 'users').map(o => [o.id, o.name])} onChange={v => act(A.move(id, v))} />
  </Field>
)

function UserDetail({ x, s, act }: { x: A.User; s: A.DirState; act: Act }) {
  const pick = usePick(), [group, setGroup] = useState(''), [sure, setSure] = useState(false)
  return (
    <div className="detail wide">
      <h3>{x.name} <span className="mono small muted">{x.id}</span></h3>
      {x.info && <p className="ticket-text"><Label v={x.info} /></p>}
      <div className="fields">
        <Field name={['Kontostatus', 'Account state']} help={['Gesperrt: zu viele falsche Kennwörter. Deaktiviert: bewusst abgeschaltet, zum Beispiel beim Austritt.', 'Locked: too many wrong passwords. Disabled: switched off deliberately, for example when someone leaves.']}><Label v={!x.enabled ? ['Deaktiviert', 'Disabled'] : x.locked ? ['Gesperrt', 'Locked'] : ['Aktiv', 'Active']} />{x.mustChange && <span className="tag"><Label v={['Kennwortänderung nötig', 'Password change required']} /></span>}</Field>
        <IdentityCheck value={s.proof[x.id]} onChange={p => act(A.verify(x.id, p))} />
        <Move id={x.id} ou={x.ou} act={act} />
        <Field name={['Gruppen', 'Groups']} help={['Über Gruppen erhält das Konto Zugriff auf Ordner, Anwendungen und VPN.', 'Through groups the account gets access to folders, applications and VPN.']}>
          <ul className="grouplist">{x.groups.map(g => <li key={g}><span><span className="mono">{g}</span> <span className="small muted"><Label v={A.groupInfo[g]} /></span></span><button type="button" className="link small" aria-label={`${pick(['Entfernen', 'Remove'])}: ${g}`} onClick={() => act(A.removeGroup(x.id, g))}><Label v={['Entfernen', 'Remove']} /></button></li>)}</ul>
          <div className="row" style={{ marginTop: 8 }}><Choice id="add-group" label={['Gruppe hinzufügen', 'Add group']} value={group} options={Object.keys(A.groupInfo).filter(g => !x.groups.includes(g)).map(g => [g, `${g}: ${pick(A.groupInfo[g])}`])} onChange={setGroup} /><Do disabled={!group} onClick={() => { act(A.addGroup(x.id, group)); setGroup('') }}><Label v={['Hinzufügen', 'Add']} /></Do></div>
        </Field>
      </div>
      <div className="row actions">
        {x.locked && <Do main onClick={() => act(A.unlock(x.id))}><Label v={['Konto entsperren', 'Unlock account']} /></Do>}
        <Do onClick={() => act(A.resetPassword(x.id))}><Label v={['Kennwort zurücksetzen', 'Reset password']} /></Do>
        <Do onClick={() => act(A.setEnabled(x.id, !x.enabled))}><Label v={x.enabled ? ['Konto deaktivieren', 'Disable account'] : ['Konto aktivieren', 'Enable account']} /></Do>
        {!sure ? <Do danger onClick={() => setSure(true)}><Label v={['Löschen …', 'Delete …']} /></Do> : <Do danger onClick={() => act(A.remove(x.id))}><Label v={['Endgültig löschen', 'Delete permanently']} /></Do>}
      </div>
    </div>
  )
}

function NewUser({ act }: { act: Act }) {
  const pick = usePick(), [name, setName] = useState(''), [ou, setOu] = useState('')
  return (
    <details className="new-user"><summary><Label v={['Neuer Benutzer', 'New user']} /></summary>
      <form className="stack" style={{ gap: 8 }} onSubmit={e => { e.preventDefault(); if (name.trim().includes(' ') && ou) { act(A.create(name, ou)); setName('') } }}>
        <input id="new-name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder={pick(['Vorname Nachname', 'First name Last name'])} aria-label={pick(['Vorname und Nachname', 'First and last name'])} autoComplete="off" />
        <Choice id="new-ou" label={['Organisationseinheit', 'Organisational unit']} value={ou} options={A.ous.filter(o => o.parent).map(o => [o.id, o.name])} onChange={setOu} />
        <div><button className="btn small-btn" disabled={!name.trim().includes(' ') || !ou}><Label v={['Anlegen', 'Create']} /></button></div>
      </form>
    </details>
  )
}
