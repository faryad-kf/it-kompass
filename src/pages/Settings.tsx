import { useRef, useState, type ReactNode } from 'react'
import { LuCopy, LuDownload, LuUpload } from 'react-icons/lu'
import { phrases, questions, scenarios, terms } from '../content'
import { T, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import type { Lang, ProgressData, Theme } from '../types/progress'
import { Confirm, Head, Signature } from '../components/common'
import { replaceProgress, resetProgress, toData, updateSettings, useProgress } from '../storage/store'
import { parseFile, toFile, type ImportError } from '../storage/schema'
import { saveFile } from '../services/download'
import { dayKey } from '../services/fsrs'

const errors: Record<ImportError, UiKey> = { 'not-json': 'errJson', 'wrong-file': 'errWrong', 'too-new': 'errNew', damaged: 'errDamaged' }

export function Segment<V extends string>({ value, options, onChange, name, className = '' }: { value: V; options: [V, ReactNode, string?][]; onChange: (v: V) => void; name: string; className?: string }) {
  return <div className={`seg ${className}`} role="group" aria-label={name}>{options.map(([v, l, title]) => <button key={v} type="button" aria-pressed={v === value} aria-label={title} title={title} onClick={() => onChange(v)}>{l}</button>)}</div>
}

export default function Settings() {
  const { settings: s, persistent } = useProgress(), t = useT()
  const [msg, setMsg] = useState<UiKey | null>(null), [pending, setPending] = useState<ProgressData | null>(null), [reset, setReset] = useState(false), [paste, setPaste] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const json = () => JSON.stringify(toFile(toData()))
  const load = (text: string) => { const r = parseFile(text); if ('error' in r) setMsg(errors[r.error]); else { setMsg(null); setPending(r.data) } }
  const number = (k: 'newPerDay' | 'reviewsPerDay', l: UiKey, options: number[]) => <label className="field" style={{ maxWidth: 280 }}><T k={l} /><select id={k} value={s[k]} onChange={e => updateSettings({ [k]: Number(e.target.value) })}>{options.map(n => <option key={n}>{n}</option>)}</select></label>
  return (
    <>
      <Head k="settings" />
      <div>
        <section className="set"><h2><T k="language" /></h2><div><Segment<Lang> name={t('language')} value={s.lang} onChange={lang => updateSettings({ lang })} options={[['de', t('langDe')], ['en', t('langEn')], ['both', t('langBoth')]]} /></div></section>
        <section className="set"><h2><T k="theme" /></h2><div><Segment<Theme> name={t('theme')} value={s.theme} onChange={theme => updateSettings({ theme })} options={[['system', t('thSystem')], ['light', t('thLight')], ['dark', t('thDark')]]} /></div></section>
        <section className="set"><h2><T k="goals" /></h2><div className="stack">{number('newPerDay', 'newPerDay', [0, 3, 5, 8, 10, 15])}{number('reviewsPerDay', 'reviewsPerDay', [5, 10, 20, 40, 80])}</div></section>
        <section className="set"><h2><T k="storage" /></h2>
          <div className="stack" style={{ maxWidth: '68ch' }}>
            <p><T k={persistent ? 'storageText' : 'notPersistent'} /></p>
            <div className="row">
              <button className="btn main" onClick={async () => setMsg(await saveFile(`it-kompass-fortschritt-${dayKey(Date.now())}.json`, json()) ? 'saved' : 'saveNot')}><LuDownload size={17} /><T k="exportFile" /></button>
              <button className="btn" onClick={() => navigator.clipboard?.writeText(json()).then(() => setMsg('copied'), () => setMsg('copyFailed')) ?? setMsg('copyFailed')}><LuCopy size={17} /><T k="copy" /></button>
              <button className="btn" onClick={() => file.current?.click()}><LuUpload size={17} /><T k="importFile" /></button>
              <input ref={file} type="file" accept=".json,application/json" hidden aria-label={t('importFile')} onChange={async e => { const f = e.target.files?.[0]; if (f) load(await f.text()); e.target.value = '' }} />
            </div>
            <details><summary className="small" style={{ cursor: 'pointer', color: 'var(--accent)' }}><T k="importPaste" /></summary>
              <div className="stack" style={{ marginTop: 10, justifyItems: 'start' }}><textarea id="import-text" className="code-in" value={paste} onChange={e => setPaste(e.target.value)} aria-label={t('importPaste')} /><button className="btn" disabled={!paste.trim()} onClick={() => load(paste)}><T k="importGo" /></button></div></details>
            <p role="status" className="small" style={{ minHeight: 22, color: msg && ['saved', 'copied', 'importOk'].includes(msg) ? 'var(--ok)' : 'var(--bad)' }}>{msg && <T k={msg} />}</p>
          </div>
        </section>
        <section className="set"><h2><T k="reset" /></h2><div className="stack" style={{ justifyItems: 'start' }}><p className="muted"><T k="resetText" /></p><button className="btn" style={{ color: 'var(--bad)' }} onClick={() => setReset(true)}><T k="reset" /></button></div></section>
        <section className="set"><h2><T k="about" /></h2><div className="stack" style={{ gap: 14 }}><p className="muted" style={{ maxWidth: '68ch' }}><T k="aboutText" v={{ v: __APP_VERSION__, n: terms.length, q: questions.length, p: phrases.length, c: scenarios.length }} /></p><Signature /></div></section>
      </div>
      {pending && <Confirm text={t('importConfirm', { n: pending.terms.length, m: pending.cards.length })} yes="replace" onYes={() => replaceProgress(pending).then(() => setMsg('importOk'), () => setMsg('saveFailed'))} onClose={() => setPending(null)} />}
      {reset && <Confirm text={t('resetConfirm')} yes="resetYes" danger onYes={() => resetProgress()} onClose={() => setReset(false)} />}
    </>
  )
}
