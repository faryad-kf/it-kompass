import { useMemo, useState } from 'react'
import { LuExternalLink, LuShieldCheck } from 'react-icons/lu'
import { paths, sampleAds, terms, termById } from '../content'
import type { Term } from '../types/content'
import type { LearningState } from '../types/progress'
import { T, Label, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Head, Name, StateDot } from '../components/common'
import { buildScanner, kindOf, type Hit, type Kind } from '../services/jobscan'
import { isKnown } from '../services/progress'
import { createCollection, learningState, useProgress } from '../storage/store'
import { go } from '../router'

let scan: ReturnType<typeof buildScanner> | undefined
/** Kept in memory only, so that the result is still there after opening an entry. Never saved. */
let kept = { text: '', checked: '' }

const kinds: [Kind, UiKey][] = [['product', 'kindProduct'], ['concept', 'kindConcept'], ['method', 'kindMethod'], ['job', 'kindJob']]
const groups: [UiKey, LearningState[]][] = [['adRevise', ['review']], ['adNew2', ['new', 'viewed']], ['adStudying', ['learning']], ['adKnown', ['learned', 'mastered']]]

export default function Ads() {
  const pick = usePick(), t = useT()
  const [text, setText] = useState(kept.text), [checked, setChecked] = useState(kept.checked)
  const check = (x: string) => { kept = { text: x, checked: x }; setText(x); setChecked(x) }
  const result = useMemo(() => checked.trim() ? (scan ??= buildScanner(terms))(checked) : null, [checked])
  return (
    <>
      <Head k="ads"><p><T k="adsIntro" /></p><p className="row small" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', gap: 8 }}><LuShieldCheck size={18} aria-hidden="true" color="var(--accent)" /><span><T k="adsPrivate" /></span></p></Head>
      {!result ? <>
        <form className="stack" onSubmit={e => { e.preventDefault(); check(text) }}>
          <label className="field"><T k="adText" /><textarea id="ad-text" style={{ minHeight: 260 }} value={text} onChange={e => { kept.text = e.target.value; setText(e.target.value) }} spellCheck={false} maxLength={30000} /></label>
          <div><button className="btn main" disabled={!text.trim()}><T k="adCheck" /></button></div>
        </form>
        <section className="section"><h2><T k="adExample" /></h2><div className="picks">{sampleAds.map(a => <button key={a.id} type="button" className="pick" onClick={() => check(pick(a.text))}><strong><Label v={a.title} /></strong></button>)}</div></section>
      </> : <>
        <Result key={checked} hits={result.hits} unknown={result.unknown} />
        <section className="section"><h2><T k="adMarked" /></h2><div className="ad-text">{result.pieces.map((p, i) => typeof p === 'string' ? p : <a key={i} className="term" href={`#/lexikon/${p.id}`}>{p.text}</a>)}</div></section>
        <div className="row" style={{ marginTop: 24 }}><button className="btn" onClick={() => { kept = { text: '', checked: '' }; setText(''); setChecked(''); scrollTo(0, 0) }}>{t('adNew')}</button></div>
      </>}
    </>
  )
}

const Chip = ({ h }: { h: Hit }) => <a href={`#/lexikon/${h.term.id}`}><StateDot id={h.term.id} /><Name t={h.term} />{h.optional && <span className="small muted">(<T k="adOptional" />)</span>}</a>

function Result({ hits, unknown }: { hits: Hit[]; unknown: string[] }) {
  const s = useProgress(), t = useT(), now = Date.now()
  const today = new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(now)
  const [name, setName] = useState(`${t('ads').replace(/-?Check| check/i, '')} ${today}`)
  const state = new Map(hits.map(h => [h.term.id, learningState(s, h.term.id, now)]))
  const open = hits.filter(h => !isKnown(state.get(h.term.id)!) || state.get(h.term.id) === 'review')
  const missing = open.map(h => h.term)
  if (!hits.length) return <p className="muted"><T k="adNone" /></p>
  const path = paths.map(p => ({ p, n: missing.filter(x => p.stages.some(st => st.terms.includes(x.id))).length })).sort((a, b) => b.n - a.n)[0]
  // prerequisites first, then by importance; "preferred" ones last because hits are sorted that way
  const ordered = (list: Term[]) => {
    const out: string[] = [], ids = new Set(list.map(x => x.id))
    const put = (x: Term) => { if (out.includes(x.id)) return; x.prerequisites?.filter(p => ids.has(p)).forEach(p => put(termById.get(p)!)); if (!out.includes(x.id)) out.push(x.id) }
    list.forEach(put)
    return out
  }
  const sources = missing.filter(x => x.resources?.length && kindOf(x) !== 'job').slice(0, 5)
  return (
    <div className="stack" style={{ gap: 28 }}>
      <div><h2><T k="adFound" v={{ n: hits.length }} /></h2><p className="muted" style={{ maxWidth: '68ch' }}><T k="adNoForecast" /></p></div>
      <div className="rows">{groups.map(([k, st]) => {
        const list = hits.filter(h => st.includes(state.get(h.term.id)!))
        return list.length > 0 && <div key={k} className="ad-group"><h3><T k={k} /> <span className="muted num">{list.length}</span></h3><div className="stack">{kinds.map(([kind, label]) => {
          const part = list.filter(h => kindOf(h.term) === kind)
          return part.length > 0 && <div key={kind}><p className="small muted" style={{ marginBottom: 6 }}><T k={label} /></p><div className="chips">{part.map(h => <Chip key={h.term.id} h={h} />)}</div></div>
        })}</div></div>
      })}</div>
      {hits.some(h => h.optional) && <p className="small muted"><T k="adOptionalHint" /></p>}
      {missing.length > 0 ? <section className="box stack"><p><T k="adLearnText" /></p>
        <form className="row" style={{ alignItems: 'end' }} onSubmit={e => { e.preventDefault(); const c = createCollection(name.trim() || today, ordered(missing)); go(`/lernpfade/collection:${c.id}`) }}>
          <label className="field" style={{ flex: '1 1 240px', maxWidth: 360 }}><T k="collectionName" /><input id="collection-name" type="text" value={name} maxLength={80} onChange={e => setName(e.target.value)} /></label>
          <button className="btn main"><T k="adLearn" /></button>
        </form></section> : <p><T k="adAllKnown" /></p>}
      <div className="cols">
        {path.n > 0 && <section><h2><T k="adPath" /></h2><p style={{ marginTop: 6 }}><a href={`#/lernpfade/${path.p.id}`}><Label v={path.p.title} /></a></p><p className="small muted"><T k="adPathMatch" v={{ n: path.n }} /></p></section>}
        {sources.length > 0 && <section><h2><T k="adSources" /></h2><ul className="stack" style={{ gap: 6, marginTop: 6 }}>{sources.map(x => { const r = x.resources![0]; return <li key={x.id}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label} <LuExternalLink size={14} aria-hidden="true" /></a></li> })}</ul></section>}
        <section><h2><T k="adInterview" /></h2><ul className="stack" style={{ gap: 6, marginTop: 6 }}>{hits.filter(h => kindOf(h.term) !== 'job').slice(0, 4).map(h => <li key={h.term.id}><a href={`#/interview/${h.term.id}`}><Label v={h.term.interview.question} /></a></li>)}</ul></section>
        {unknown.length > 0 && <section><h2><T k="adUnknown" /></h2><p className="small muted" style={{ margin: '6px 0' }}><T k="adUnknownText" /></p><p>{unknown.join(', ')}</p></section>}
      </div>
    </div>
  )
}
