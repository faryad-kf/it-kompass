import { useState, type ReactNode } from 'react'
import type { Bi } from '../types/content'
import { T, Label, useT, usePick } from '../i18n'
import { proofs, type Proof } from './engine'

/** Frame of the simulated application */
export function Window({ title, tools, children }: { title: Bi; tools?: ReactNode; children: ReactNode }) {
  return (
    <div className="sim">
      <div className="sim-bar"><strong><Label v={title} /></strong><span className="sim-tag"><T k="simulation" /></span>{tools && <div className="sim-tools">{tools}</div>}</div>
      <div className="sim-body">{children}</div>
    </div>
  )
}

/** Label with an explanation that opens on click: the learner can ask what every field means. */
export function Field({ name, help, children }: { name: Bi; help: Bi; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const t = useT(), pick = usePick()
  return (
    <div className="sim-field">
      <button type="button" className="what" aria-expanded={open} title={t('whatIsField')} aria-label={`${pick(name)}: ${t('whatIsField')}`} onClick={() => setOpen(!open)}><Label v={name} /></button>
      <div className="val">{children}</div>
      {open && <p className="help"><Label v={help} /></p>}
    </div>
  )
}

export function Choice<V extends string | number>({ id, label, value, options, onChange }: { id: string; label: Bi; value: V | ''; options: [V, Bi | string][]; onChange: (v: V) => void }) {
  const pick = usePick(), t = useT()
  return (
    <select id={id} aria-label={pick(label)} value={value} onChange={e => onChange(options.find(([v]) => String(v) === e.target.value)![0])}>
      {value === '' && <option value="" disabled>{t('choose')}</option>}
      {options.map(([v, l]) => <option key={v} value={v}>{typeof l === 'string' ? l : pick(l)}</option>)}
    </select>
  )
}

export const Do = ({ children, onClick, main, danger, disabled }: { children: ReactNode; onClick: () => void; main?: boolean; danger?: boolean; disabled?: boolean }) =>
  <button type="button" className={`btn small-btn ${main ? 'main' : ''} ${danger ? 'risky' : ''}`} disabled={disabled} onClick={onClick}>{children}</button>

export const Tabs = <V extends string>({ value, options, onChange, name }: { value: V; options: [V, Bi][]; onChange: (v: V) => void; name: Bi }) => {
  const pick = usePick()
  return <div className="tabs sim-tabs" role="group" aria-label={pick(name)}>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}><Label v={l} /></button>)}</div>
}

export const Meter = ({ value, text }: { value: number; text: string }) => (
  <div className="load"><div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, value)}%` }} className={value >= 90 ? 'crit' : value >= 80 ? 'warn' : ''} /></div><span className="num small">{text}</span></div>
)

/** Records how the identity was checked before a sensitive action. */
export function IdentityCheck({ value, onChange }: { value?: Proof; onChange: (p: Proof) => void }) {
  return (
    <Field name={['Identitätsprüfung', 'Identity check']} help={['Vor jeder Aktion am Konto muss sicher sein, wer anruft. Üblich ist ein Rückruf unter der Nummer, die im System hinterlegt ist, oder eine Bestätigung durch die Führungskraft.', 'Before any action on an account it must be certain who is calling. Usual methods are calling back on the number stored in the system or confirmation by the manager.']}>
      <Choice<Proof> id="identity-check" label={['Identitätsprüfung', 'Identity check']} value={value ?? ''} options={proofs.map(p => [p.id, p.text])} onChange={onChange} />
    </Field>
  )
}
