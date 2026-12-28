import { useState } from 'react'
import { usePick, Label, T } from '../i18n'
import type { Bi } from '../types/content'
import { Choice, Do, Field, Tabs, Window } from './ui'
import type { ViewProps } from './engine'
import * as D from './desk'

type Filter = 'all' | 'INC' | 'req' | 'CHG'
const shown: Record<Filter, (k: D.Kind) => boolean> = { all: () => true, INC: k => k === 'INC', req: k => ['REQ', 'RITM', 'SCTASK'].includes(k), CHG: k => k === 'CHG' }

export function DeskView({ state: s, act }: ViewProps<D.DeskState>) {
  const [filter, setFilter] = useState<Filter>('all')
  const t = s.selected ? D.find(s, s.selected) : undefined
  return (
    <Window title={['Alpenblick Handel GmbH: Service Desk', 'Alpenblick Handel GmbH: service desk']}>
      <Tabs<Filter> name={['Warteschlange', 'Queue']} value={filter} onChange={setFilter} options={[['all', ['Alle', 'All']], ['INC', ['Incidents', 'Incidents']], ['req', ['Anfragen', 'Requests']], ['CHG', ['Changes', 'Changes']]]} />
      <div className="split">
        <ul className="queue">
          {s.tickets.filter(x => shown[filter](x.kind)).map(x => (
            <li key={x.id}><button type="button" aria-current={x.id === s.selected || undefined} onClick={() => act(D.select(x.id))}>
              <span className="mono">{x.id}</span><span className={`prio p${D.priority(x)}`}>{x.kind === 'INC' ? `P${D.priority(x)}` : ''}</span>
              <strong><Label v={x.title} /></strong><span className="small muted"><Label v={D.states[x.state]} /></span>
            </button></li>
          ))}
        </ul>
        {t ? <Detail key={t.id} t={t} s={s} act={act} /> : <p className="muted pad"><T k="pickEntry" /></p>}
      </div>
    </Window>
  )
}

function Detail({ t, s, act }: { t: D.Ticket } & { s: D.DeskState; act: ViewProps<D.DeskState>['act'] }) {
  const pick = usePick()
  const [text, setText] = useState(''), [tpl, setTpl] = useState(''), [internal, setInternal] = useState(true)
  const isTicket = t.kind !== 'CHG'
  const chosen = D.templates.find(x => x.id === tpl)
  // An unchanged template keeps both languages; own text is stored as typed.
  const body: Bi = chosen && text === pick(chosen.text) ? chosen.text : [text, text]
  return (
    <div className="detail">
      <div className="row between"><h3><span className="mono">{t.id}</span> <Label v={t.title} /></h3>{isTicket && t.assignee !== D.ME && t.state !== 'closed' && <Do main onClick={() => act(D.take(t.id))}><T k="take" /></Do>}</div>
      <p className="ticket-text"><Label v={t.text} /></p>
      <div className="fields">
        <Field name={['Art', 'Type']} help={['Die ersten Buchstaben der Nummer zeigen die Art des Eintrags: INC, REQ, RITM, SCTASK oder CHG.', 'The first letters of the number show the type of record: INC, REQ, RITM, SCTASK or CHG.']}><Label v={D.kinds[t.kind]} /></Field>
        <Field name={['Gemeldet von', 'Caller']} help={['Die Person oder das System, von dem die Meldung stammt. An sie gehen Kommentare und Rückfragen.', 'The person or system that reported the issue. Comments and queries go to them.']}>{t.caller}</Field>
        {t.ci && <Field name={['Configuration Item', 'Configuration item']} help={['Das betroffene Gerät, der Server oder Dienst aus der CMDB. Damit findet man frühere Tickets und geplante Changes zum selben System.', 'The affected device, server or service from the CMDB. It helps to find earlier tickets and planned changes for the same system.']}><span className="mono">{t.ci}</span></Field>}
        {t.parent && <Field name={['Gehört zu', 'Belongs to']} help={['Übergeordneter Eintrag. Eine Aufgabe gehört zu einer Position, eine Position zu einer Anfrage.', 'Parent record. A task belongs to an item, an item to a request.']}><button type="button" className="link mono" onClick={() => act(D.select(t.parent!))}>{t.parent}</button></Field>}
        {t.approval && <Field name={['Genehmigung', 'Approval']} help={['Vor der Ausführung muss eine verantwortliche Person zustimmen, zum Beispiel wegen Kosten, Zugriffsrechten oder Risiko.', 'A responsible person has to agree before the work is done, for example because of costs, access rights or risk.']}><Label v={t.approval === 'approved' ? ['Erteilt', 'Approved'] : ['Angefordert, noch offen', 'Requested, still pending']} /></Field>}
        {t.planned && <Field name={['Geplanter Zeitraum', 'Planned window']} help={['Wartungsfenster, in dem die Änderung durchgeführt wird. In dieser Zeit sind Ausfälle erwartet.', 'Maintenance window in which the change is carried out. Outages are expected during this time.']}><Label v={t.planned} /></Field>}
        {t.kind === 'INC' && <>
          <Field name={['Auswirkung', 'Impact']} help={['Wie viele Personen oder wie wichtige Systeme sind betroffen?', 'How many people or how important systems are affected?']}><Choice id="impact" label={['Auswirkung', 'Impact']} value={t.impact} options={([1, 2, 3] as const).map(n => [n, D.levels[n]])} onChange={v => act(D.setLevel(t.id, 'impact', v))} /></Field>
          <Field name={['Dringlichkeit', 'Urgency']} help={['Wie schnell wird eine Lösung gebraucht?', 'How quickly is a solution needed?']}><Choice id="urgency" label={['Dringlichkeit', 'Urgency']} value={t.urgency} options={([1, 2, 3] as const).map(n => [n, D.levels[n]])} onChange={v => act(D.setLevel(t.id, 'urgency', v))} /></Field>
          <Field name={['Priorität', 'Priority']} help={['Wird aus Auswirkung und Dringlichkeit berechnet und bestimmt die Reihenfolge der Bearbeitung.', 'Calculated from impact and urgency; determines the order of processing.']}><strong className={`prio p${D.priority(t)}`}><Label v={D.prioName[D.priority(t)]} /></strong></Field>
          <Field name={['SLA', 'SLA']} help={['Vereinbarte Frist bis zur Lösung. Sie hängt von der Priorität ab. Die Zeiten hier sind Beispiele.', 'Agreed time until resolution. It depends on the priority. The times here are examples.']}><Label v={D.sla[D.priority(t)]} /></Field>
        </>}
        <Field name={['Assignment Group', 'Assignment group']} help={['Das Team, das für das Ticket zuständig ist. Falsch zugewiesene Tickets kosten Zeit.', 'The team responsible for the ticket. Wrongly assigned tickets cost time.']}>{isTicket ? <Choice id="group" label={['Assignment Group', 'Assignment group']} value={t.group} options={(Object.keys(D.groups) as D.Group[]).map(g => [g, D.groups[g]])} onChange={v => act(D.setGroup(t.id, v))} /> : <Label v={D.groups[t.group]} />}</Field>
        <Field name={['Zugewiesen an', 'Assigned to']} help={['Die Person, die das Ticket gerade bearbeitet.', 'The person currently working on the ticket.']}>{t.assignee ?? <span className="muted">–</span>}</Field>
        <Field name={['Status', 'State']} help={['Zeigt, wo das Ticket steht. Bei „Wartet auf Kunde“ pausiert das SLA in vielen Systemen.', 'Shows where the ticket stands. With "Waiting for customer" the SLA pauses in many systems.']}>{isTicket ? <Choice id="state" label={['Status', 'State']} value={t.state} options={(['new', 'progress', 'waiting', 'resolved'] as const).map(x => [x, D.states[x]])} onChange={v => act(D.setState(t.id, v))} /> : <Label v={D.states[t.state]} />}</Field>
      </div>
      {t.kind === 'INC' && <>
        <ul className="notes">{t.notes.map((n, i) => <li key={i} className={n.internal ? 'internal' : ''}><span className="small muted"><Label v={n.internal ? ['Work Note, intern', 'Work note, internal'] : ['Kommentar an den Benutzer', 'Comment to the user']} />, {n.time}</span><p><Label v={n.text} /></p></li>)}</ul>
        <div className="composer">
          <div className="row"><Choice id="template" label={['Textbaustein', 'Template']} value={tpl} options={D.templates.map(x => [x.id, x.name])} onChange={v => { setTpl(v); setText(pick(D.templates.find(x => x.id === v)!.text)) }} />
            <div className="seg" role="group"><button type="button" aria-pressed={internal} onClick={() => setInternal(true)}><Label v={['Work Note (intern)', 'Work note (internal)']} /></button><button type="button" aria-pressed={!internal} onClick={() => setInternal(false)}><Label v={['Kommentar (Benutzer)', 'Comment (user)']} /></button></div></div>
          <textarea id="note-text" value={text} onChange={e => setText(e.target.value)} aria-label={pick(['Text der Notiz', 'Note text'])} placeholder={pick(['Textbaustein wählen oder selbst schreiben', 'Choose a template or write your own text'])} />
          <div><Do disabled={!text.trim()} onClick={() => { act(D.addNote(t.id, internal, body, chosen && text === pick(chosen.text) ? tpl : undefined)); setText(''); setTpl('') }}><T k="postNote" /></Do></div>
        </div>
        {t.assignee === D.ME && <Resolution t={t} s={s} act={act} />}
      </>}
    </div>
  )
}

function Resolution({ t, act }: { t: D.Ticket; s: D.DeskState; act: ViewProps<D.DeskState>['act'] }) {
  const pick = usePick()
  const [text, setText] = useState(t.resolution ? pick(t.resolution) : '')
  const same = D.resolutions.find(r => pick(r.text) === text)
  return (
    <Field name={['Lösung', 'Resolution']} help={['Beschreibt Ursache, Schritte und Test. Das Feld ist Pflicht, bevor ein Ticket gelöst werden kann.', 'Describes cause, steps and test. The field is mandatory before a ticket can be resolved.']}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="row">{D.resolutions.map(r => <Do key={r.id} onClick={() => setText(pick(r.text))}><Label v={r.id === 'full' ? ['Vorschlag A', 'Suggestion A'] : ['Vorschlag B', 'Suggestion B']} /></Do>)}</div>
        <textarea id="resolution" value={text} onChange={e => setText(e.target.value)} aria-label={pick(['Lösung', 'Resolution'])} />
        <div><Do disabled={!text.trim()} onClick={() => act(D.setResolution(t.id, same ? same.text : [text, text]))}><T k="saveField" /></Do></div>
      </div>
    </Field>
  )
}
