import { useState } from 'react'
import { LuCheck, LuX } from 'react-icons/lu'
import { termById } from '../content'
import { T, Label, usePick, useT } from '../i18n'
import { checkFill, type QuizItem } from '../services/quiz'
import { Name } from './common'
import { Text } from './text'

/** Shows one question, checks the answer and explains it. */
export function Question({ item, onAnswer }: { item: QuizItem; onAnswer: (ok: boolean, wrongTerms: string[]) => void }) {
  if (item.type === 'choice') return <ChoiceQ item={item} onAnswer={onAnswer} />
  if (item.type === 'fill') return <FillQ item={item} onAnswer={onAnswer} />
  return <MatchQ item={item} onAnswer={onAnswer} />
}
type P<K extends QuizItem['type']> = { item: Extract<QuizItem, { type: K }>; onAnswer: (ok: boolean, wrongTerms: string[]) => void }

function Verdict({ ok, terms, children }: { ok: boolean; terms: string[]; children?: React.ReactNode }) {
  return (
    <div className={`verdict ${ok ? '' : 'no'}`} role="status">
      <strong><T k={ok ? 'correct' : 'notCorrect'} /></strong>
      {children}
      <p className="small"><T k="learnMore" />: {terms.map((id, i) => <span key={id}>{i > 0 && ', '}<a href={`#/lexikon/${id}`}><Name t={termById.get(id)!} /></a></span>)}</p>
    </div>
  )
}

function ChoiceQ({ item, onAnswer }: P<'choice'>) {
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  return (
    <div className="question">
      <Text v={item.prompt} className="prompt" />
      {item.quote && <Text v={item.quote} className="quote" />}
      <div className="options">
        {item.choices.map((c, i) => {
          const mark = answered && c.correct ? 'right' : answered && i === picked ? 'wrong' : ''
          return (
            <button key={i} className={`option ${mark}`} disabled={answered} onClick={() => { setPicked(i); onAnswer(c.correct, c.correct ? [] : item.terms) }}>
              <span className="key" aria-hidden="true">{mark === 'right' ? <LuCheck size={15} /> : mark === 'wrong' ? <LuX size={15} /> : 'ABCD'[i]}</span>
              <span>
                <Text v={c.text} plain />
                {answered && !c.correct && c.why && <span className="why"><Label v={c.why} /></span>}
              </span>
            </button>
          )
        })}
      </div>
      {answered && <Verdict ok={item.choices[picked].correct} terms={item.terms}><Text v={item.explanation} /></Verdict>}
    </div>
  )
}

function FillQ({ item, onAnswer }: P<'fill'>) {
  const t = useT()
  const [value, setValue] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)
  return (
    <form className="question" onSubmit={e => {
      e.preventDefault()
      if (ok !== null || !value.trim()) return
      const r = checkFill(item.accepted, value)
      setOk(r); onAnswer(r, r ? [] : item.terms)
    }}>
      <Text v={item.prompt} className="prompt" />
      <div className="row">
        <input id="answer" type="text" style={{ maxWidth: 320 }} value={value} onChange={e => setValue(e.target.value)} readOnly={ok !== null} aria-label={t('yourAnswer')} placeholder={t('yourAnswer')} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        {ok === null && <button className="btn main" disabled={!value.trim()}><T k="check" /></button>}
      </div>
      {ok !== null && <Verdict ok={ok} terms={item.terms}>{!ok && <p><T k="rightAnswer" v={{ a: item.accepted[0] }} /></p>}<Text v={item.explanation} /></Verdict>}
    </form>
  )
}

function MatchQ({ item, onAnswer }: P<'match'>) {
  const t = useT(), pick = usePick()
  const [sel, setSel] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const pair = (id: string) => item.pairs.find(p => p.id === id)!
  const wrong = item.right.filter(id => sel[id] !== id)
  return (
    <form className="question" onSubmit={e => { e.preventDefault(); setDone(true); onAnswer(wrong.length === 0, wrong) }}>
      <Text v={item.prompt} className="prompt" />
      <p className="muted small"><T k="matchHelp" /></p>
      <ul className="rows">
        {item.right.map(id => (
          <li key={id} className="match-row">
            <Text v={pair(id).right} />
            <div>
              <select id={`match-${id}`} aria-label={pick(pair(id).right)} value={sel[id] ?? ''} disabled={done} onChange={e => setSel({ ...sel, [id]: e.target.value })}>
                <option value="" disabled>{t('choose')}</option>
                {item.pairs.map(p => <option key={p.id} value={p.id}>{pick(p.left)}</option>)}
              </select>
              {done && <span className="state" style={{ marginTop: 6, whiteSpace: 'normal', color: sel[id] === id ? 'var(--ok)' : 'var(--bad)' }}>
                {sel[id] === id ? <><LuCheck size={16} /><T k="correct" /></> : <><LuX size={16} /><T k="rightAnswer" v={{ a: pick(pair(id).left) }} /></>}
              </span>}
            </div>
          </li>
        ))}
      </ul>
      {!done ? <div><button className="btn main" disabled={Object.keys(sel).length < item.right.length}><T k="check" /></button></div>
        : <Verdict ok={wrong.length === 0} terms={item.terms} />}
    </form>
  )
}
