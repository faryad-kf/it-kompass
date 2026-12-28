import { useState } from 'react'
import { Label, T } from '../i18n'
import { Choice, Do, Field, Meter, Tabs, Window } from './ui'
import type { ViewProps } from './engine'
import * as W from './watch'

const STATES: W.State[] = ['OK', 'WARNING', 'CRITICAL', 'UNKNOWN']
const Pill = ({ s }: { s: W.State }) => <span className={`pill ${s}`}>{s}</span>

export function WatchView({ state: s, act }: ViewProps<W.WatchState>) {
  const [filter, setFilter] = useState<'all' | 'problems'>('all')
  const [hostId, checkId] = (s.selected ?? '').split('/')
  const host = s.hosts.find(h => h.id === hostId), check = host?.checks.find(c => c.id === checkId)
  return (
    <Window title={['Alpenblick Handel GmbH: Monitoring', 'Alpenblick Handel GmbH: monitoring']}>
      <div className="sim-counts">{STATES.map(x => <span key={x}><Pill s={x} /> <strong className="num">{W.count(s, x)}</strong></span>)}</div>
      <Tabs name={['Ansicht', 'View']} value={filter} onChange={setFilter} options={[['all', ['Alle Hosts', 'All hosts']], ['problems', ['Nur Probleme', 'Problems only']]]} />
      <div className="split">
        <ul className="hosts">
          {s.hosts.filter(h => filter === 'all' || h.checks.some(c => c.state !== 'OK')).map(h => (
            <li key={h.id}>
              <button type="button" className="host" aria-current={s.selected === h.id || undefined} onClick={() => act(W.select(h.id))}><span className={`pill ${h.up ? 'OK' : 'CRITICAL'}`}>{h.up ? 'UP' : 'DOWN'}</span><strong className="mono">{h.id}</strong><span className="small muted"><Label v={h.role} /></span>{s.downtimes[h.id] && <span className="tag"><Label v={['Downtime geplant', 'Downtime scheduled']} /></span>}</button>
              <ul>{h.checks.filter(c => filter === 'all' || c.state !== 'OK').map(c => (
                <li key={c.id}><button type="button" className="check" aria-current={s.selected === `${h.id}/${c.id}` || undefined} onClick={() => act(W.select(`${h.id}/${c.id}`))}><Pill s={c.state} /><span><Label v={c.name} /></span>{s.acks[`${h.id}/${c.id}`] && <span className="tag"><Label v={['quittiert', 'acknowledged']} /></span>}</button></li>
              ))}</ul>
            </li>
          ))}
        </ul>
        {host ? check ? <CheckDetail key={s.selected} id={s.selected!} host={host} c={check} s={s} act={act} /> : <HostDetail key={host.id} h={host} s={s} act={act} /> : <p className="muted pad"><T k="pickEntry" /></p>}
      </div>
    </Window>
  )
}
type A = ViewProps<W.WatchState>['act']

function CheckDetail({ id, host, c, s, act }: { id: string; host: W.Host; c: W.Check; s: W.WatchState; act: A }) {
  const [reason, setReason] = useState('')
  return (
    <div className="detail">
      <h3><span className="mono">{host.id}</span> <Label v={c.name} /></h3>
      <code className="code">{c.output}</code>
      <div className="fields">
        <Field name={['Status', 'State']} help={['OK: alles in Ordnung. WARNING: bald handeln. CRITICAL: jetzt handeln. UNKNOWN: Die Prüfung liefert kein Ergebnis.', 'OK: everything is fine. WARNING: act soon. CRITICAL: act now. UNKNOWN: the check gives no result.']}><Pill s={c.state} /></Field>
        <Field name={['Seit', 'Since']} help={['Wie lange der jetzige Zustand schon besteht. Bei mehreren Meldungen zeigt der Vergleich oft, was zuerst da war.', 'How long the current state has lasted. With several alerts, comparing them often shows what came first.']}><Label v={c.since} /></Field>
        {c.load !== undefined && <Field name={['Messwert', 'Value']} help={['Aktueller Wert der Prüfung. Schwellenwerte in diesem Beispiel: 80 % WARNING, 90 % CRITICAL.', 'Current value of the check. Thresholds in this example: 80% WARNING, 90% CRITICAL.']}><Meter value={c.load} text={`${c.load} %`} /></Field>}
        <Field name={['Bedeutung', 'Meaning']} help={['Hier übersetzt die App die Meldung. In echten Systemen müssen Sie diese Deutung selbst leisten.', 'Here the app translates the alert. In real systems you have to interpret it yourself.']}><Label v={c.meaning} /></Field>
        {s.acks[id] && <Field name={['Quittierung', 'Acknowledgement']} help={['Zeigt, wer sich kümmert. Das Problem selbst besteht weiter.', 'Shows who is taking care of it. The problem itself continues.']}><Label v={s.acks[id]} /></Field>}
      </div>
      <div className="row"><Do onClick={() => act(W.recheck(id))}><Label v={['Jetzt prüfen', 'Check now']} /></Do></div>
      {c.state !== 'OK' && !s.acks[id] && <div className="row"><Choice id="ack-reason" label={['Kommentar', 'Comment']} value={reason} options={W.reasons.map(r => [r.id, r.text])} onChange={setReason} /><Do main onClick={() => act(W.acknowledge(id, W.reasons.find(r => r.id === reason)?.text))}><Label v={['Quittieren', 'Acknowledge']} /></Do></div>}
    </div>
  )
}

function HostDetail({ h, s, act }: { h: W.Host; s: W.WatchState; act: A }) {
  return (
    <div className="detail">
      <h3><span className="mono">{h.id}</span></h3>
      <div className="fields">
        <Field name={['Aufgabe', 'Role']} help={['Wofür dieses System genutzt wird. Das hilft einzuschätzen, wer betroffen ist.', 'What this system is used for. This helps to judge who is affected.']}><Label v={h.role} /></Field>
        <Field name={['Host-Status', 'Host state']} help={['UP: Das System antwortet. DOWN: keine Antwort. Einzelne Dienste können trotz UP gestört sein.', 'UP: the system responds. DOWN: no response. Individual services can fail even when the host is UP.']}>{h.up ? 'UP' : 'DOWN'}</Field>
        {s.downtimes[h.id] && <Field name={['Geplante Downtime', 'Scheduled downtime']} help={['In dieser Zeit werden keine Benachrichtigungen verschickt.', 'No notifications are sent during this time.']}><Label v={s.downtimes[h.id]} /></Field>}
      </div>
      {!s.downtimes[h.id] && <div className="row"><Do main onClick={() => act(W.downtime(h.id, W.reasons[1].text))}><Label v={['Downtime heute 20 bis 22 Uhr eintragen', 'Set downtime today 8 to 10 p.m.']} /></Do></div>}
    </div>
  )
}
