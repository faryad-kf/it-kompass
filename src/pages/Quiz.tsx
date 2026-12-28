import { useMemo, useState } from 'react'
import { categories, questions, terms, termById, termsIn } from '../content'
import { T, Label, useT } from '../i18n'
import { Bar, Head, TermChips, useTitle } from '../components/common'
import { Question } from '../components/Question'
import { getState, learningState, recordAnswer, startTerm, useProgress } from '../storage/store'
import { isKnown, weakTerms } from '../services/progress'
import { buildQuiz, type QuizItem } from '../services/quiz'

export default function Quiz() {
  const s = useProgress()
  const weak = weakTerms(s.terms.values(), s.cards.values()).filter(id => termById.has(id)).length
  return (
    <>
      <Head k="quiz"><p><T k="quizIntro" /></p></Head>
      <div className="picks">
        <a className="pick" href="#/quiz/gemischt"><strong><T k="qMixed" /></strong><span><T k="qMixedText" /></span></a>
        <a className="pick" href="#/quiz/faelle"><strong><T k="qScenario" /></strong><span><T k="qScenarioText" /></span></a>
        <a className="pick" href="#/quiz/abkuerzungen"><strong><T k="qAbbr" /></strong><span><T k="qAbbrText" /></span></a>
        {weak > 0 ? <a className="pick" href="#/quiz/schwierig"><strong><T k="qWeak" /></strong><span><T k="qWeakText" /></span></a>
          : <button className="pick" disabled><strong><T k="qWeak" /></strong><span><T k="qWeakNone" /></span></button>}
      </div>
      <section className="section"><h2><T k="byTopic" /></h2>
        <div className="picks">{categories.map(c => <a key={c.id} className="pick" href={`#/quiz/${c.id}`}><strong><Label v={c.name} /></strong><span><Label v={c.about} /></span></a>)}</div>
      </section>
    </>
  )
}

function make(which: string): QuizItem[] {
  const st = getState()
  const started = terms.filter(x => !['new', 'viewed'].includes(learningState(st, x.id)))
  // First what has been started, then the essentials: nobody is quizzed on remote topics at the beginning.
  const essential = terms.filter(x => x.priority === 1)
  const own = started.length >= 5 ? started : essential
  switch (which) {
    case 'kurz': return buildQuiz(own, terms, questions, 5)
    case 'gemischt': return buildQuiz(started.length >= 12 ? started : [...new Set([...started, ...essential])], terms, questions, 10)
    case 'faelle': return buildQuiz(terms, terms, questions, 10, 'scenarios')
    case 'abkuerzungen': return buildQuiz(terms, terms, questions, 10, 'abbreviations')
    case 'schwierig': return buildQuiz(weakTerms(st.terms.values(), st.cards.values()).map(id => termById.get(id)).filter(x => !!x), terms, questions, 10)
    default: {
      const c = categories.find(x => x.id === which)
      return c ? buildQuiz(termsIn(c.id), terms, questions, 10) : []
    }
  }
}

export function QuizSession({ which }: { which: string }) {
  const [round, setRound] = useState(0)
  return <Run key={round} which={which} again={() => setRound(round + 1)} />
}

function Run({ which, again }: { which: string; again: () => void }) {
  const t = useT()
  useTitle(t('quiz'))
  const items = useMemo(() => make(which), [which])
  const [at, setAt] = useState(0), [answers, setAnswers] = useState<boolean[]>([]), [wrong, setWrong] = useState<string[]>([])
  const item = items[at]
  if (!items.length) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/quiz"><T k="quiz" /></a></div>
  if (!item) return <Result right={answers.filter(Boolean).length} total={items.length} wrong={[...new Set(wrong)]} again={again} />
  const answered = answers.length > at
  return (
    <div className="stage">
      <div className="row between"><h1 style={{ fontSize: '1.125rem' }} className="num"><T k="questionN" v={{ n: at + 1, m: items.length }} /></h1><a className="btn quiet" href="#/quiz"><T k="endSession" /></a></div>
      <Bar value={at + (answered ? 1 : 0)} max={items.length} />
      <Question key={item.id} item={item} onAnswer={(ok, bad) => {
        setAnswers([...answers, ok]); setWrong([...wrong, ...bad])
        // In a partly correct matching task only the wrong pairs count against their terms.
        recordAnswer(ok ? item.terms : bad, ok)
      }} />
      {answered && <div><button className="btn main" autoFocus onClick={() => { setAt(at + 1); scrollTo(0, 0) }}><T k={at + 1 < items.length ? 'nextQuestion' : 'showResult'} /></button></div>}
    </div>
  )
}

function Result({ right, total, wrong, again }: { right: number; total: number; wrong: string[]; again: () => void }) {
  const s = useProgress()
  const list = wrong.map(id => termById.get(id)!)
  const open = list.filter(x => !s.cards.has(`t:${x.id}:def`))
  return (
    <div className="stage">
      <h1><T k="result" /></h1>
      <p className="lead num"><T k="resultLine" v={{ n: right, m: total }} /></p>
      <Bar value={right} max={total} />
      {list.length === 0 ? <p><T k="allRight" /></p> : <>
        <h2><T k="reviewThese" /></h2><TermChips list={list} />
        {open.length > 0 && <div><button className="btn" onClick={() => open.forEach(x => startTerm(x.id))}><T k="addWrong" /></button></div>}
      </>}
      <div className="row"><button className="btn main" onClick={again}><T k="newQuiz" /></button><a className="btn" href="#/heute"><T k="today" /></a>
        {list.some(x => isKnown(learningState(s, x.id))) && <a className="btn" href="#/karten"><T k="cards" /></a>}</div>
    </div>
  )
}
