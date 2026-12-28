import { useEffect, useMemo, useRef, useState } from 'react'
import { LuArrowLeft, LuCheck, LuLightbulb, LuRotateCcw, LuX } from 'react-icons/lu'
import type { Bi } from '../types/content'
import { termById } from '../content'
import { T, Label, usePick, useT } from '../i18n'
import { TermChips, useTitle } from '../components/common'
import { Text } from '../components/text'
import { recordPractice, useProgress } from '../storage/store'
import { shuffle } from '../services/text'
import type { Exercise, Lab } from './engine'

export const exerciseKey = (lab: Lab, e: Exercise<any>) => `lab:${lab.id}:${e.id}`

export function LabPage({ lab }: { lab: Lab }) {
  const t = useT(), pick = usePick()
  useTitle(pick(lab.title))
  const [run, setRun] = useState(0)
  return (
    <>
      <a className="btn quiet" style={{ marginLeft: -8, marginBottom: 10 }} href="#/labor"><LuArrowLeft size={17} /><T k="labs" /></a>
      <header className="head" style={{ marginBottom: 20 }}>
        <div className="row between"><h1><Label v={lab.title} /></h1><button className="btn" onClick={() => setRun(run + 1)} title={t('labResetHint')}><LuRotateCcw size={16} /><T k="labReset" /></button></div>
        <Text v={lab.about} />
        <p className="small muted"><T k="labProducts" />: <Label v={lab.products} /></p>
      </header>
      <Runner key={run} lab={lab} />
    </>
  )
}

function Runner({ lab }: { lab: Lab }) {
  const s = useProgress(), t = useT()
  const first = Math.max(0, lab.exercises.findIndex(e => !s.practice.has(exerciseKey(lab, e))))
  const [at, setAt] = useState(first)
  const [state, setState] = useState(() => prepared(lab, first, lab.initial()))
  const [solved, setSolved] = useState(false), [slip, setSlip] = useState<Bi | null>(null), [clean, setClean] = useState(true)
  const e = lab.exercises[at] as Exercise<any> | undefined

  // Long lists push the result out of sight: bring the details or the feedback back into view.
  const box = useRef<HTMLDivElement>(null)
  const show = (selector: string) => {
    const el = box.current?.querySelector(selector), r = el?.getBoundingClientRect()
    if (el && r && (r.top < 60 || r.top > innerHeight - 140)) el.scrollIntoView({ block: 'start' })
  }
  useEffect(() => { if (state.selected && !solved) show('.detail') }, [state.selected])
  useEffect(() => { if (solved || slip) show('.verdict') }, [solved, slip])

  const finish = (wasClean: boolean) => { setSolved(true); setSlip(null); recordPractice(exerciseKey(lab, e!), wasClean) }
  const act = (change: (x: any) => any) => {
    const next = change(state)
    setState(next)
    if (!e || solved || e.options) return
    if (e.done?.(next)) return finish(clean)
    const m = e.mistake?.(next)
    setSlip(m ?? null)
    if (m) setClean(false)
  }
  const goTo = (n: number) => {
    setAt(n); setSolved(false); setSlip(null); setClean(true)
    setState((x: any) => prepared(lab, n, { ...x, say: undefined }))
  }
  return (
    <div ref={box}>
      <section className="box task" aria-live="polite">
        <nav className="task-steps" aria-label={t('exercises')}>
          {lab.exercises.map((x, i) => {
            const done = s.practice.has(exerciseKey(lab, x))
            return <button key={x.id} type="button" aria-current={i === at ? 'step' : undefined} aria-label={`${t('exerciseN', { n: i + 1, m: lab.exercises.length })}${done ? `, ${t('done')}` : ''}`} className={done ? 'done' : ''} onClick={() => goTo(i)}>{done ? <LuCheck size={14} /> : i + 1}</button>
          })}
        </nav>
        {e ? <Task key={e.id} e={e} n={at} total={lab.exercises.length} solved={solved} slip={slip} onSolved={finish} onSlip={() => setClean(false)} onNext={() => goTo(at + 1)} />
          : <div className="stack"><h2><T k="labFinished" /></h2><p><T k="labFinishedText" /></p><div className="row"><a className="btn main" href="#/labor"><T k="labs" /></a></div></div>}
      </section>
      <lab.View state={state} act={act} />
      <p className={`sim-say ${state.say ? (state.say.ok ? 'ok' : 'no') : ''}`} role="status">{state.say && <Label v={state.say.text} />}</p>
    </div>
  )
}
const prepared = (lab: Lab, n: number, state: any) => lab.exercises[n]?.prepare?.(state) ?? state

function Task({ e, n, total, solved, slip, onSolved, onSlip, onNext }: { e: Exercise<any>; n: number; total: number; solved: boolean; slip: Bi | null; onSolved: (clean: boolean) => void; onSlip: () => void; onNext: () => void }) {
  const [hint, setHint] = useState(false), [tried, setTried] = useState<number[]>([])
  const options = useMemo(() => e.options && shuffle(e.options.map((o, i) => ({ ...o, best: i === 0 }))), [e])
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div><p className="small muted num"><T k="exerciseN" v={{ n: n + 1, m: total }} /></p><h2><Label v={e.title} /></h2></div>
      <Text v={e.task} />
      {options && <div className="options">{options.map((o, i) => {
        const open = tried.includes(i), mark = open ? (o.best ? 'right' : 'wrong') : ''
        return (
          <button key={i} type="button" className={`option ${mark}`} disabled={solved || open} onClick={() => {
            setTried([...tried, i])
            if (o.best) onSolved(tried.length === 0); else onSlip()
          }}>
            <span className="key" aria-hidden="true">{mark === 'right' ? <LuCheck size={15} /> : mark === 'wrong' ? <LuX size={15} /> : 'ABCD'[i]}</span>
            <span><Text v={o.text} plain />{open && <span className="why"><Label v={o.feedback} /></span>}</span>
          </button>
        )
      })}</div>}
      {slip && <div className="verdict no"><Text v={slip} /></div>}
      {solved ? <>
        <div className="verdict"><strong><T k="solved" /></strong><Text v={e.success} /></div>
        <TermChips list={e.terms.map(id => termById.get(id)).filter(x => !!x)} />
        <div><button className="btn main" onClick={onNext}><T k={n + 1 < total ? 'nextExercise' : 'labFinish'} /></button></div>
      </> : hint ? <div className="hint"><LuLightbulb size={17} aria-hidden="true" /><Text v={e.hint} /></div>
        : <div><button type="button" className="btn quiet" style={{ marginLeft: -8 }} onClick={() => setHint(true)}><LuLightbulb size={17} /><T k="hint" /></button></div>}
    </div>
  )
}
