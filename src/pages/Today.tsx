import type { ReactNode } from 'react'
import { LuCheck } from 'react-icons/lu'
import { T, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Head, Name, StateDot } from '../components/common'
import { Speak, Text } from '../components/text'
import { markPhraseSeen } from '../storage/store'
import { useToday } from '../services/today'

export default function Today() {
  const plan = useToday(), t = useT(), pick = usePick()
  const queue = plan.upcoming.map(x => x.id).join(',')
  const step = (n: number, k: UiKey, done: boolean, body: ReactNode, act?: ReactNode) => (
    <li className={done ? 'ok' : ''}>
      <span className="mark" aria-label={done ? t('done') : String(n)}>{done ? <LuCheck size={16} /> : n}</span>
      <div className="stack" style={{ gap: 8 }}><h2><T k={k} /></h2>{body}</div>
      <div className="act">{act}</div>
    </li>
  )
  return (
    <>
      <Head k="today"><p><T k={plan.allDone ? 'todayCompleteText' : 'todayIntro'} /></p></Head>
      <ol className="rows steps">
        {step(1, 'stepNew', plan.steps.new.done, <>
          <p className="muted small"><T k="fromPath" v={{ p: pick(plan.path.title) }} /></p>
          {plan.startedToday.length + plan.upcoming.length === 0 && <p><T k="allStarted" /></p>}
          <ul className="mini">
            {plan.startedToday.map(x => <li key={x.id}><StateDot id={x.id} /><a href={`#/lexikon/${x.id}`}><Name t={x} /></a></li>)}
            {plan.upcoming.map(x => <li key={x.id}><StateDot id={x.id} /><a href={`#/lexikon/${x.id}?neu=${queue}`}><Name t={x} /></a></li>)}
          </ul>
        </>, plan.upcoming[0] && <a className="btn main" href={`#/lexikon/${plan.upcoming[0].id}?neu=${queue}`}><T k="start" /></a>)}
        {step(2, 'stepReview', plan.steps.review.done, <p className="muted">{plan.due.length ? <T k="dueCount" v={{ n: plan.due.length }} /> : <T k="nothingDue" />}</p>,
          plan.due.length > 0 && <a className="btn main" href="#/karten/runde"><T k="start" /></a>)}
        {step(3, 'stepPhrase', plan.steps.phrase.done, <>
          <div className="row" style={{ flexWrap: 'nowrap' }}><Text v={plan.phrase.text} className="say" /><Speak text={plan.phrase.text[0]} /></div>
          <Text v={plan.phrase.use} className="muted small" />
        </>, !plan.steps.phrase.done && <button className="btn" onClick={markPhraseSeen}><T k="phraseSeen" /></button>)}
        {step(4, 'stepQuestion', plan.steps.interview.done, <Text v={plan.question.interview.question} />,
          <a className={`btn ${plan.steps.interview.done ? '' : 'main'}`} href={`#/interview/${plan.question.id}`}><T k="start" /></a>)}
        {step(5, 'stepQuiz', plan.steps.quiz.done, <p className="muted num"><T k="nOfM" v={{ n: plan.steps.quiz.count, m: plan.steps.quiz.goal }} /></p>,
          <a className={`btn ${plan.steps.quiz.done ? '' : 'main'}`} href="#/quiz/kurz"><T k="start" /></a>)}
      </ol>
    </>
  )
}
