import { LuCircle, LuCircleCheck } from 'react-icons/lu'
import { categories, terms, termById, termsIn } from '../content'
import { T, Label, useLang, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Bar, STATES, StateBadge, TermChips, stateKey, useTitle } from '../components/common'
import { learningState, useProgress } from '../storage/store'
import { DAY, dayKey } from '../services/fsrs'
import { isKnown, pathProgress } from '../services/progress'
import { label } from '../services/quiz'
import { useToday } from '../services/today'

export default function Dashboard() {
  const s = useProgress(), t = useT(), pick = usePick(), plan = useToday()
  useTitle(t('overview'))
  const now = Date.now()
  const states = new Map(terms.map(x => [x.id, learningState(s, x.id, now)]))
  const known = [...states.values()].filter(isKnown).length
  const recs = [...s.terms.values()].filter(r => r.lastSeen && termById.has(r.id)).sort((a, b) => b.lastSeen! - a.lastSeen!)
  const right = recs.reduce((n, r) => n + r.correct, 0), asked = right + recs.reduce((n, r) => n + r.wrong, 0)
  const path = pathProgress(plan.path, id => states.get(id)!)
  const fresh = s.cards.size === 0 && recs.length === 0
  const ticks: [UiKey, boolean, string?][] = [
    ['stepNew', plan.steps.new.done, t('nOfM', { n: plan.steps.new.count, m: plan.steps.new.goal })],
    ['stepReview', plan.steps.review.done, plan.due.length ? t('dueCount', { n: plan.due.length }) : undefined],
    ['stepPhrase', plan.steps.phrase.done], ['stepQuestion', plan.steps.interview.done], ['stepCase', plan.steps.practice.done],
    ['stepQuiz', plan.steps.quiz.done, t('nOfM', { n: plan.steps.quiz.count, m: plan.steps.quiz.goal })],
  ]
  return (
    <>
      <div className="dash">
        <section className="plan">
          <h1><T k={fresh ? 'welcomeNew' : plan.allDone ? 'todayDone' : 'welcomeBack'} /></h1>
          {fresh && <p><T k="welcomeNewText" /></p>}
          {plan.allDone && <p><T k="todayCompleteText" /></p>}
          <ul className="ticks">
            {ticks.map(([k, ok, n]) => <li key={k} className={ok ? 'ok' : ''}>{ok ? <LuCircleCheck size={18} aria-label={t('done')} /> : <LuCircle size={18} aria-label={t('open')} />}<span><T k={k} /></span>{n && <span className="num">{n}</span>}</li>)}
          </ul>
          <div><a className="btn main" href={plan.allDone ? '#/quiz' : '#/heute'}><T k={plan.allDone ? 'newQuiz' : plan.anyDone ? 'continueToday' : 'startToday'} /></a></div>
        </section>
        <div>
          <dl className="figures">
            <div><dt><T k="termsKnown" /></dt><dd>{known}</dd></div>
            <div><dt><T k="termsMastered" /></dt><dd>{[...states.values()].filter(x => x === 'mastered').length}</dd></div>
            <div><dt><T k="termsDue" /></dt><dd>{plan.due.length}</dd></div>
            <div><dt><T k="quizRate" /></dt><dd>{asked ? `${Math.round((right / asked) * 100)} %` : '–'}</dd></div>
          </dl>
          <h2 style={{ fontSize: '.9375rem', margin: '20px 0 10px' }}><T k="last7" /></h2>
          <Week />
          <div className="stack" style={{ gap: 8, marginTop: 24 }}>
            <h2 style={{ fontSize: '.9375rem' }}><T k="activePath" /></h2>
            <p><a href={`#/lernpfade/${plan.path.id}`}><Label v={plan.path.title} /></a></p>
            <Bar value={path.known} soft={path.started - path.known} max={path.total} />
            <p className="small muted num"><T k="knownOf" v={{ n: path.known, m: path.total }} /></p>
            {plan.nextPath && <p className="small"><T k="nextPath" />: <a href={`#/lernpfade/${plan.nextPath.id}`}><Label v={plan.nextPath.title} /></a></p>}
          </div>
        </div>
      </div>

      <section className="section">
        <h2><T k="panel" /></h2>
        <p className="muted small" style={{ marginBottom: 14, maxWidth: '68ch' }}><T k="panelText" /></p>
        <div className="patch">
          {categories.map(c => {
            const list = termsIn(c.id)
            return (
              <div className="patch-row" key={c.id}>
                <a href={`#/lexikon?thema=${c.id}`}><Label v={c.name} /></a>
                <div className="ports">{list.map(x => {
                  const st = states.get(x.id)!, text = `${pick(label(x))}: ${t(stateKey[st])}`
                  return <a key={x.id} className={`port ${st}`} href={`#/lexikon/${x.id}`} title={text} aria-label={text} />
                })}</div>
                <span className="num" aria-label={t('knownOf', { n: list.filter(x => isKnown(states.get(x.id)!)).length, m: list.length })}>{list.filter(x => isKnown(states.get(x.id)!)).length} / {list.length}</span>
              </div>
            )
          })}
        </div>
        <div className="legend">{STATES.map(x => <StateBadge key={x} s={x} />)}</div>
      </section>

      {recs.length > 0 && <section className="section"><h2><T k="recently" /></h2><TermChips list={recs.slice(0, 8).map(r => termById.get(r.id)!)} /></section>}
    </>
  )
}

export function Week() {
  const s = useProgress(), t = useT(), lang = useLang(), now = Date.now()
  const days = Array.from({ length: 7 }, (_, i) => {
    const at = now - (6 - i) * DAY, d = s.days.get(dayKey(at))
    return { at, n: d ? d.reviews + d.correct + d.wrong + d.started.length : 0 }
  })
  const max = Math.max(10, ...days.map(d => d.n))
  const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { weekday: 'short' })
  return (
    <div className="week" role="img" aria-label={t('activeDays', { n: days.filter(d => d.n).length })}>
      {days.map(d => <div key={d.at} className={d.n ? '' : 'none'} title={t('activity', { n: d.n })}><i style={{ height: `${(d.n / max) * 100}%` }} />{fmt.format(d.at)}</div>)}
    </div>
  )
}
