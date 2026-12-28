import { useMemo, useState } from 'react'
import { categories, interviewQuestions, terms, termById } from '../content'
import type { Bi, InterviewGroup, InterviewQuestion as General, Term } from '../types/content'
import { T, Label, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Head, Name, TermChips, useTitle } from '../components/common'
import { Speak, Text } from '../components/text'
import { go, useRoute } from '../router'
import { rateInterview, useProgress } from '../storage/store'
import { shuffle } from '../services/text'

const scoreKey = { 1: 'unsure', 2: 'okay', 3: 'sure' } as const
const groupKey: Record<InterviewGroup, UiKey> = { motivation: 'gMotivation', customer: 'gCustomer', behaviour: 'gBehaviour', troubleshooting: 'gTroubleshooting' }
const groups = Object.keys(groupKey) as InterviewGroup[]

/** A question about a term or a general one, in the same shape. Ratings are stored under `key`. */
interface Item { id: string; key: string; question: Bi; answer: Bi; term?: Term; general?: General }
const fromTerm = (x: Term): Item => ({ id: x.id, key: x.id, question: x.interview.question, answer: x.interview.answer, term: x })
const fromGeneral = (x: General): Item => ({ id: x.id, key: `interview-${x.id}`, question: x.question, answer: x.short, general: x })
const itemById = (id: string): Item | undefined => {
  const g = interviewQuestions.find(x => x.id === id), t = termById.get(id)
  return g ? fromGeneral(g) : t && fromTerm(t)
}

export default function Interview() {
  const { query } = useRoute(), t = useT(), pick = usePick(), s = useProgress()
  const cat = query.get('thema') ?? ''
  const general = interviewQuestions.filter(x => !cat || x.group === cat)
  const technical = terms.filter(x => !cat || x.category === cat)
  const row = (x: Item) => {
    const r = s.terms.get(x.key)?.interview
    return <li key={x.id} className="row between" style={{ padding: '13px 0', flexWrap: 'nowrap', alignItems: 'baseline' }}><a href={`#/interview/${x.id}`}><Label v={x.question} /></a>{r && <span className="tag"><T k={scoreKey[r.score]} /></span>}</li>
  }
  return (
    <>
      <Head k="interview"><p><T k="interviewIntro" /></p></Head>
      <section className="box row between"><div style={{ flex: '1 1 300px' }}><h2><T k="mock" /></h2><p className="muted"><T k="mockText" /></p><p className="small muted" style={{ marginTop: 8, maxWidth: '68ch' }}><T k="honest" /></p></div><a className="btn main" href="#/interview/probe"><T k="start" /></a></section>
      <div className="row between section" style={{ marginBottom: 14 }}>
        <p className="muted small"><T k="entries" v={{ n: general.length + technical.length }} /></p>
        <label className="field" style={{ width: 280 }}><T k="category" /><select id="interview-topic" value={cat} onChange={e => go(`/interview${e.target.value ? `?thema=${e.target.value}` : ''}`, true)}><option value="">{t('allCategories')}</option>
          <optgroup label={t('generalQuestions')}>{groups.map(g => <option key={g} value={g}>{t(groupKey[g])}</option>)}</optgroup>
          <optgroup label={t('technicalQuestions')}>{categories.map(c => <option key={c.id} value={c.id}>{pick(c.name)}</option>)}</optgroup></select></label>
      </div>
      {general.length > 0 && <section><h2 style={{ marginBottom: 10 }}><T k="generalQuestions" /></h2><ul className="rows">{general.map(x => row(fromGeneral(x)))}</ul></section>}
      {technical.length > 0 && <section className={general.length ? 'section' : ''}><h2 style={{ marginBottom: 10 }}><T k="technicalQuestions" /></h2><ul className="rows">{technical.map(x => row(fromTerm(x)))}</ul></section>}
    </>
  )
}

/** One question: think first, then compare and judge yourself. */
function Ask({ item: x, onDone }: { item: Item; onDone: () => void }) {
  const [open, setOpen] = useState(false), g = x.general
  return (
    <>
      <div className="flash" style={{ minHeight: 220 }}>
        <p className="small muted">{x.term ? <a href={`#/lexikon/${x.term.id}`}><Name t={x.term} /></a> : <T k={groupKey[g!.group]} />}</p>
        <div className="face">
          <div className="row between" style={{ flexWrap: 'nowrap' }}><Text v={x.question} className="front long" /><Speak text={x.question[0]} /></div>
          {open && <div className="answer stack">
            <div><h2 className="small muted" style={{ marginBottom: 6 }}><T k={g ? 'shortAnswer' : 'sampleAnswer'} /></h2><Text v={x.answer} /></div>
            {g && <>
              <details><summary className="small" style={{ cursor: 'pointer', color: 'var(--accent)' }}><T k="detailedAnswer" /></summary><Text v={g.detailed} /></details>
              <div><h2 className="small muted"><T k="evaluates" /></h2><Text v={g.evaluates} className="small" /></div>
              <div><h2 className="small muted"><T k="commonMistake" /></h2><Text v={g.mistake} className="small" /></div>
              <TermChips list={g.terms.map(id => termById.get(id)).filter(t => !!t)} />
            </>}
          </div>}
        </div>
      </div>
      {!open ? <button className="btn main" style={{ minHeight: 52 }} onClick={() => setOpen(true)}><T k="showSample" /></button> : <div className="stack" style={{ gap: 8 }}>
        <p><T k="howWas" /></p>
        <div className="rate" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>{([1, 2, 3] as const).map(n => <button key={n} style={{ minHeight: 48, alignContent: 'center' }} onClick={() => { rateInterview(x.key, n); onDone() }}><T k={scoreKey[n]} /></button>)}</div>
      </div>}
    </>
  )
}

export function InterviewQuestion({ id }: { id: string }) {
  const t = useT(), x = itemById(id)
  useTitle(t('interview'))
  if (!x) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/interview"><T k="interview" /></a></div>
  return <div className="stage"><div className="row between"><h1 style={{ fontSize: '1.125rem' }}><T k="interviewQ" /></h1><a className="btn quiet" href="#/interview"><T k="endSession" /></a></div><Ask item={x} onDone={() => history.length > 1 ? history.back() : go('/interview')} /></div>
}

/** Two personal questions and three technical ones, as in a first interview. */
export function Mock() {
  const t = useT()
  useTitle(t('mock'))
  const list = useMemo(() => [...shuffle(interviewQuestions).slice(0, 2).map(fromGeneral), ...shuffle(terms.filter(x => x.priority === 1 && x.category !== 'jobs')).slice(0, 3).map(fromTerm)], [])
  const [at, setAt] = useState(0), x = list[at]
  if (!x) return <div className="stage"><h1><T k="mockDone" /></h1><p><T k="mockDoneText" /></p><div><a className="btn main" href="#/interview"><T k="interview" /></a></div></div>
  return <div className="stage"><div className="row between"><h1 style={{ fontSize: '1.125rem' }} className="num"><T k="questionN" v={{ n: at + 1, m: list.length }} /></h1><a className="btn quiet" href="#/interview"><T k="endSession" /></a></div><Ask key={x.id} item={x} onDone={() => setAt(at + 1)} /></div>
}
