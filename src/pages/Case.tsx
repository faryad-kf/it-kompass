import { useMemo, useState, type ReactNode } from 'react'
import { LuArrowLeft, LuCheck, LuX } from 'react-icons/lu'
import { categories, scenarios, termById } from '../content'
import type { Scenario } from '../types/content'
import { T, Label, usePick } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { TermChips, useTitle } from '../components/common'
import { Speak, Text, TextList } from '../components/text'
import { recordPractice, useProgress } from '../storage/store'
import { shuffle } from '../services/text'

const Row = ({ k, children }: { k: UiKey; children: ReactNode }) => <section><h2><T k={k} /></h2><div>{children}</div></section>

export default function Case({ id }: { id: string }) {
  const c = scenarios.find(x => x.id === id)
  if (!c) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/labor"><T k="labs" /></a></div>
  return <Play key={id} c={c} />
}

function Play({ c }: { c: Scenario }) {
  const s = useProgress(), pick = usePick()
  useTitle(pick(c.title))
  const [step, setStep] = useState(0), [clean, setClean] = useState(true)
  const open = step >= c.decisions.length
  const next = scenarios.find(x => x.id !== c.id && !s.practice.has(`case:${x.id}`))
  const solve = (wasClean: boolean) => {
    const all = clean && wasClean
    setClean(all)
    if (step + 1 === c.decisions.length) recordPractice(`case:${c.id}`, all)
    setStep(step + 1)
  }
  return (
    <article>
      <a className="btn quiet" style={{ marginLeft: -8, marginBottom: 10 }} href="#/labor"><LuArrowLeft size={17} /><T k="labs" /></a>
      <header className="entry-head"><p className="small muted"><T k="caseOne" /></p><h1><Label v={c.title} /></h1><div className="row" style={{ gap: 8 }}><span className="tag"><Label v={categories.find(x => x.id === c.area)!.name} /></span><span className="tag"><T k={c.level} /></span></div></header>
      <div className="sheet">
        <Row k="caseProblem"><div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><Text v={c.problem} className="say" /><Speak text={c.problem[0]} /></div></Row>
        <Row k="caseKnown"><TextList list={c.known} /></Row>
        <Row k="caseAsk"><TextList list={c.ask} /></Row>
      </div>
      {c.decisions.slice(0, step + 1).map((d, i) => <Decision key={i} n={i + 1} d={d} onSolved={solve} />)}
      {open && <>
        <div className="sheet" style={{ marginTop: 32 }}>
          <Row k="caseCauses"><TextList list={c.causes} /></Row>
          <Row k="caseTools"><TextList list={c.tools} /></Row>
          <Row k="caseSteps"><ol className="proc">{c.steps.map((x, i) => <li key={i}><Text v={x.action} /><Text v={x.why} className="small muted" plain /></li>)}</ol></Row>
          {c.alternative && <Row k="caseAlternative"><Text v={c.alternative} /></Row>}
          <Row k="casePermissions"><Text v={c.permissions} /></Row>
          <Row k="caseEscalate"><TextList list={c.escalate} /></Row>
          <Row k="caseVerify"><Text v={c.verify} /></Row>
          <Row k="caseNote"><div className="tick-card"><Text v={c.workNote} /></div></Row>
          <Row k="caseReply"><div className="tick-card"><Text v={c.reply} /></div></Row>
          <Row k="related"><TermChips list={c.terms.map(t => termById.get(t)).filter(t => !!t)} /></Row>
        </div>
        <div className="row" style={{ marginTop: 20 }}>{next && <a className="btn main" href={`#/praxisfall/${next.id}`}><T k="nextCase" /></a>}<a className="btn" href="#/labor"><T k="labs" /></a></div>
      </>}
    </article>
  )
}

function Decision({ n, d, onSolved }: { n: number; d: Scenario['decisions'][number]; onSolved: (clean: boolean) => void }) {
  const options = useMemo(() => shuffle(d.options.map((o, i) => ({ ...o, best: i === 0 }))), [d])
  const [tried, setTried] = useState<number[]>([])
  const solved = tried.some(i => options[i].best)
  return (
    <section className="box task" style={{ marginTop: 20 }}>
      <p className="small muted num"><T k="caseDecision" v={{ n }} /></p>
      <Text v={d.question} className="prompt" />
      <div className="options">{options.map((o, i) => {
        const open = tried.includes(i), mark = open ? (o.best ? 'right' : 'wrong') : ''
        return <button key={i} type="button" className={`option ${mark}`} disabled={solved || open} onClick={() => { setTried([...tried, i]); if (o.best) onSolved(tried.length === 0) }}>
          <span className="key" aria-hidden="true">{mark === 'right' ? <LuCheck size={15} /> : mark === 'wrong' ? <LuX size={15} /> : 'ABCD'[i]}</span>
          <span><Text v={o.text} plain />{open && <span className="why"><Label v={o.feedback} /></span>}</span>
        </button>
      })}</div>
    </section>
  )
}
