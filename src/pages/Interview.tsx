import { useMemo, useState } from 'react'
import { categories, terms, termById } from '../content'
import type { Term } from '../types/content'
import { T, Label, usePick, useT } from '../i18n'
import { Head, Name, useTitle } from '../components/common'
import { Speak, Text } from '../components/text'
import { go, useRoute } from '../router'
import { rateInterview, useProgress } from '../storage/store'
import { shuffle } from '../services/text'

const scoreKey = { 1: 'unsure', 2: 'okay', 3: 'sure' } as const

export default function Interview() {
  const { query } = useRoute(), t = useT(), pick = usePick(), s = useProgress()
  const cat = query.get('thema') ?? ''
  const list = terms.filter(x => !cat || x.category === cat)
  return (
    <>
      <Head k="interview"><p><T k="interviewIntro" /></p></Head>
      <section className="box row between"><div style={{ flex: '1 1 300px' }}><h2><T k="mock" /></h2><p className="muted"><T k="mockText" /></p><p className="small muted" style={{ marginTop: 8, maxWidth: '68ch' }}><T k="honest" /></p></div><a className="btn main" href="#/interview/probe"><T k="start" /></a></section>
      <div className="row between section" style={{ marginBottom: 14 }}>
        <p className="muted small"><T k="entries" v={{ n: list.length }} /></p>
        <label className="field" style={{ width: 260 }}><T k="category" /><select id="interview-topic" value={cat} onChange={e => go(`/interview${e.target.value ? `?thema=${e.target.value}` : ''}`, true)}><option value="">{t('allCategories')}</option>{categories.map(c => <option key={c.id} value={c.id}>{pick(c.name)}</option>)}</select></label>
      </div>
      <ul className="rows">{list.map(x => {
        const r = s.terms.get(x.id)?.interview
        return <li key={x.id} className="row between" style={{ padding: '13px 0', flexWrap: 'nowrap', alignItems: 'baseline' }}><a href={`#/interview/${x.id}`}><Label v={x.interview.question} /></a>{r && <span className="tag"><T k={scoreKey[r.score]} /></span>}</li>
      })}</ul>
    </>
  )
}

/** One question: think first, then compare and judge yourself. */
function Ask({ term: x, onDone }: { term: Term; onDone: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="flash" style={{ minHeight: 220 }}>
        <p className="small muted"><a href={`#/lexikon/${x.id}`}><Name t={x} /></a></p>
        <div className="face">
          <div className="row between" style={{ flexWrap: 'nowrap' }}><Text v={x.interview.question} className="front long" /><Speak text={x.interview.question[0]} /></div>
          {open && <div className="answer"><h2 className="small muted" style={{ marginBottom: 6 }}><T k="sampleAnswer" /></h2><Text v={x.interview.answer} /></div>}
        </div>
      </div>
      {!open ? <button className="btn main" style={{ minHeight: 52 }} onClick={() => setOpen(true)}><T k="showSample" /></button> : <div className="stack" style={{ gap: 8 }}>
        <p><T k="howWas" /></p>
        <div className="rate" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>{([1, 2, 3] as const).map(n => <button key={n} style={{ minHeight: 48, alignContent: 'center' }} onClick={() => { rateInterview(x.id, n); onDone() }}><T k={scoreKey[n]} /></button>)}</div>
      </div>}
    </>
  )
}

export function InterviewQuestion({ id }: { id: string }) {
  const t = useT(), x = termById.get(id)
  useTitle(t('interview'))
  if (!x) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/interview"><T k="interview" /></a></div>
  return <div className="stage"><div className="row between"><h1 style={{ fontSize: '1.125rem' }}><T k="interviewQ" /></h1><a className="btn quiet" href="#/interview"><T k="endSession" /></a></div><Ask term={x} onDone={() => history.length > 1 ? history.back() : go('/interview')} /></div>
}

export function Mock() {
  const t = useT()
  useTitle(t('mock'))
  const list = useMemo(() => shuffle(terms.filter(x => x.priority <= 2)).slice(0, 5), [])
  const [at, setAt] = useState(0), x = list[at]
  if (!x) return <div className="stage"><h1><T k="mockDone" /></h1><p><T k="mockDoneText" /></p><div><a className="btn main" href="#/interview"><T k="interview" /></a></div></div>
  return <div className="stage"><div className="row between"><h1 style={{ fontSize: '1.125rem' }} className="num"><T k="questionN" v={{ n: at + 1, m: list.length }} /></h1><a className="btn quiet" href="#/interview"><T k="endSession" /></a></div><Ask key={x.id} term={x} onDone={() => setAt(at + 1)} /></div>
}
