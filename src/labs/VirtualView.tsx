import { useState } from 'react'
import { LuMonitor, LuPower, LuServer } from 'react-icons/lu'
import { Label, T, usePick } from '../i18n'
import { Choice, Do, Field, Meter, Window } from './ui'
import type { ViewProps } from './engine'
import * as V from './virtual'

export function VirtualView({ state: s, act }: ViewProps<V.VirtState>) {
  const pick = usePick(), w = (k: keyof typeof V.words) => V.words[k][s.product]
  const x = s.vms.find(v => v.id === s.selected)
  return (
    <Window title={['Alpenblick Handel GmbH: virtuelle Server', 'Alpenblick Handel GmbH: virtual servers']}>
      <div className="tabs sim-tabs" role="group" aria-label={pick(['Bezeichnungen des Produkts', 'Product terminology'])}>{V.products.map(p => <button key={p.id} type="button" aria-pressed={p.id === s.product} onClick={() => act(V.show(p.id))}>{p.name}</button>)}</div>
      <p className="small muted pad-x"><Label v={['Hier arbeitet man mit', 'Tool used here']} />: <Label v={w('console')} /></p>
      <div className="split">
        <div>
          {s.hosts.map(h => <section key={h.id} className="vhost">
            <h3><LuServer size={17} aria-hidden="true" /> <span className="mono">{h.id}</span> <span className="small muted"><Label v={w('host')} /></span></h3>
            <Meter value={V.percent(V.ramOf(s, h.id), h.ram)} text={`RAM ${V.ramOf(s, h.id)} / ${h.ram} GB`} />
            <Meter value={V.percent(V.cpuOf(s, h.id), h.cpu)} text={`CPU ${V.cpuOf(s, h.id)} / ${h.cpu}`} />
            <ul className="queue plain">{s.vms.filter(v => v.host === h.id).map(v => <li key={v.id}><button type="button" aria-current={v.id === s.selected || undefined} onClick={() => act(V.select(v.id))}><LuMonitor size={17} aria-hidden="true" /><strong className="mono">{v.id}</strong><span className="small muted">{v.on ? <Label v={v.hung ? ['reagiert nicht', 'not responding'] : v.role} /> : <><LuPower size={13} aria-hidden="true" /> <Label v={['ausgeschaltet', 'powered off']} /></>}</span></button></li>)}</ul>
          </section>)}
          <section className="vhost"><h3><Label v={w('store')} /></h3>{s.stores.map(d => <Meter key={d.id} value={V.percent(V.storeUsed(s, d.id), d.size)} text={`${d.id}: ${V.storeUsed(s, d.id)} / ${d.size} GB`} />)}</section>
        </div>
        {x ? <Detail key={x.id} x={x} s={s} act={act} /> : <p className="muted pad"><T k="pickEntry" /></p>}
      </div>
    </Window>
  )
}

function Detail({ x, s, act }: { x: V.Vm; s: V.VirtState; act: ViewProps<V.VirtState>['act'] }) {
  const w = (k: keyof typeof V.words) => V.words[k][s.product]
  const [sure, setSure] = useState('')
  const twice = (key: string, run: () => void) => { if (sure === key) { run(); setSure('') } else setSure(key) }
  const again = (key: string) => sure === key && <> <Label v={['(bestätigen)', '(confirm)']} /></>
  return (
    <div className="detail">
      <h3><span className="mono">{x.id}</span> <span className="small muted"><Label v={x.role} /></span></h3>
      {x.info && x.snaps.length > 0 && <p className="ticket-text"><Label v={x.info} /></p>}
      <div className="fields">
        <Field name={['Betriebszustand', 'Power state']} help={['Eine VM kann laufen oder ausgeschaltet sein, unabhängig vom Host.', 'A VM can be running or powered off, independently of the host.']}><Label v={!x.on ? ['Ausgeschaltet', 'Powered off'] : x.hung ? ['Läuft, reagiert aber nicht', 'Running but not responding'] : ['Läuft', 'Running']} /></Field>
        <Field name={w('cpu')} help={['Anteil an den Prozessorkernen des Hosts. Mehr zuweisen macht eine VM nicht automatisch schneller.', 'Share of the host’s processor cores. Allocating more does not automatically make a VM faster.']}><Meter value={x.on ? x.load : 0} text={`${x.cpu}, ${x.on ? x.load : 0} %`} /></Field>
        <Field name={['Arbeitsspeicher', 'Memory']} help={['Fest zugewiesene Menge vom Arbeitsspeicher des Hosts. Der Prozentwert zeigt, wie viel die VM davon nutzt.', 'Amount of the host’s memory allocated to the VM. The percentage shows how much of it the VM uses.']}><Meter value={x.on ? x.ramLoad : 0} text={`${x.ram} GB, ${x.on ? x.ramLoad : 0} %`} /></Field>
        <Field name={['Virtuelle Festplatte', 'Virtual disk']} help={['Für die VM eine Festplatte, in Wirklichkeit eine oder mehrere Dateien auf dem gemeinsamen Speicher.', 'A hard disk for the VM; in reality one or more files on shared storage.']}>{x.disk} GB, <span className="mono">{x.store}</span></Field>
        <Field name={['Netzwerk', 'Network']} help={['Virtueller Anschluss. Er bestimmt, in welchem Netz sich die VM befindet.', 'Virtual connection. It determines which network the VM is in.']}>{x.net}</Field>
        <Field name={w('host')} help={['Der echte Server, auf dem die VM gerade läuft. Eine laufende VM kann umziehen.', 'The physical server the VM currently runs on. A running VM can move.']}><Choice id="migrate" label={w('migrate')} value={x.host} options={s.hosts.map(h => [h.id, h.id])} onChange={v => { if (v !== x.host) act(V.migrate(x.id, v)) }} /></Field>
        <Field name={w('snapshot')} help={['Zwischenstand der VM zu einem Zeitpunkt. Praktisch vor Änderungen, kein Ersatz für ein Backup.', 'State of the VM at a point in time. Useful before changes, no replacement for a backup.']}>
          {x.snaps.length === 0 ? <span className="muted">–</span> : <ul className="grouplist">{x.snaps.map(n => <li key={n.id}><span><Label v={n.name} /> <span className="small muted"><Label v={n.days ? [`${n.days} Tage alt, ${n.size} GB`, `${n.days} days old, ${n.size} GB`] : ['gerade erstellt', 'just created']} /></span></span><span className="row"><button type="button" className="link small" onClick={() => twice(`d${n.id}`, () => act(V.deleteSnapshot(x.id, n.id)))}><Label v={['Löschen', 'Delete']} />{again(`d${n.id}`)}</button><button type="button" className="link small" onClick={() => twice(`r${n.id}`, () => act(V.revert(x.id, n.id)))}><Label v={['Zurücksetzen auf diesen Stand', 'Revert to this state']} />{again(`r${n.id}`)}</button></span></li>)}</ul>}
        </Field>
      </div>
      <div className="row actions">
        <Do onClick={() => act(V.takeSnapshot(x.id))}><Label v={[`${w('snapshot')[0]} erstellen`, `Create ${w('snapshot')[1].toLowerCase()}`]} /></Do>
        {x.on && !x.hung && !x.updated && <Do onClick={() => act(V.update(x.id))}><Label v={['Update installieren', 'Install update']} /></Do>}
        {x.on ? <>
          <Do onClick={() => act(V.power(x.id, 'shutdown'))}><Label v={['Herunterfahren', 'Shut down']} /></Do>
          <Do danger onClick={() => twice('off', () => act(V.power(x.id, 'off')))}><Label v={['Hart ausschalten', 'Power off']} />{again('off')}</Do>
        </> : <Do main onClick={() => act(V.power(x.id, 'on'))}><Label v={['Einschalten', 'Power on']} /></Do>}
      </div>
    </div>
  )
}
