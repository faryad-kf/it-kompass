import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { categories, phrases, terms, termById, termsIn } from '../content'
import type { Bi } from '../types/content'
import type { Rating } from '../types/progress'
import { T, Label, useLang, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Head, useTitle } from '../components/common'
import { Speak, Text } from '../components/text'
import { getState, rateCard, useProgress } from '../storage/store'
import { DAY, newCard, review, startOfDay } from '../services/fsrs'
import { cardId, dueCards, parseCard, weakTerms } from '../services/progress'
import { label, shortForm } from '../services/quiz'
import { shuffle } from '../services/text'

interface View { ask: UiKey; front: Bi; back: Bi; long?: boolean; speak?: string; termId?: string }

/** What a stored card shows. Unknown ids (removed content) give null and are skipped. */
export function viewOf(id: string): View | null {
  const { kind, ref, face } = parseCard(id)
  if (kind === 'p') {
    const p = phrases.find(x => x.id === ref)
    return p ? { ask: 'askSay', front: [p.text[0], p.text[0]], back: [p.text[1], p.text[1]], long: true, speak: p.text[0] } : null
  }
  const t = termById.get(ref)
  if (!t) return null
  if (face === 'def') return { ask: 'askDef', front: label(t), back: t.definition, speak: t.name, termId: ref }
  if (face === 'rev') return { ask: 'askTerm', front: t.definition, back: label(t), long: true, termId: ref }
  if (face === 'abbr') { const a = shortForm(t); return a ? { ask: 'askAbbr', front: [a, a], back: [t.full!, t.full!], termId: ref } : null }
  return { ask: 'askSay', front: [t.spoken[0], t.spoken[0]], back: [t.spoken[1], t.spoken[1]], long: true, speak: t.spoken[0], termId: ref }
}

export default function Cards() {
  const s = useProgress(), lang = useLang(), t = useT()
  const now = Date.now()
  const due = dueCards(s.cards.values(), now).filter(c => viewOf(c.id))
  const next = s.cards.size ? Math.min(...[...s.cards.values()].map(c => c.due)) : now
  const when = next < startOfDay(now) + DAY ? t('laterToday') : next < startOfDay(now) + 2 * DAY ? t('tomorrow') : t('onDate', { d: new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { dateStyle: 'medium' }).format(next) })
  const marked = [...s.terms.values()].filter(r => r.bookmarked && termById.has(r.id)).length
  const weak = weakTerms(s.terms.values(), s.cards.values()).filter(id => termById.has(id)).length
  const coll = (key: string, name: Bi, n: number) => <a key={key} className="pick" href={`#/karten/${key}`}><strong><Label v={name} /></strong><span><T k="cardsN" v={{ n }} /></span></a>
  return (
    <>
      <Head k="cards"><p><T k="cardsIntro" /></p></Head>
      <section className="box row between">
        {s.cards.size === 0 ? <div><h2><T k="noCards" /></h2><p className="muted"><T k="noCardsHint" /></p></div>
          : <div><h2><T k="reviewDue" /></h2><p className="muted num">{due.length ? <T k="dueCount" v={{ n: due.length }} /> : <T k="noneDueNext" v={{ d: when }} />}</p></div>}
        {due.length > 0 ? <a className="btn main" href="#/karten/runde"><T k="startReview" /></a> : s.cards.size === 0 && <a className="btn main" href="#/heute"><T k="today" /></a>}
      </section>
      <section className="section">
        <h2><T k="practise" /></h2>
        <p className="muted" style={{ marginBottom: 16 }}><T k="practiseText" /></p>
        <div className="picks">
          {marked > 0 && coll('gemerkt', ['Gemerkte Begriffe', 'Bookmarked terms'], marked)}
          {weak > 0 && coll('schwierig', ['Schwierige Begriffe', 'Difficult terms'], weak)}
          {s.collections.map(c => coll(`sammlung-${c.id}`, [c.name, c.name], c.terms.filter(x => termById.has(x)).length))}
          {categories.map(c => coll(c.id, c.name, termsIn(c.id).length))}
        </div>
        <p className="small muted keys" style={{ marginTop: 16 }}><T k="keysHint" /></p>
      </section>
    </>
  )
}

/** which: "runde" for due cards, otherwise a collection */
export function CardSession({ which }: { which: string }) {
  const s = useProgress(), t = useT()
  useTitle(t('cards'))
  const [queue, setQueue] = useState<string[]>(() => {
    const st = getState(), now = Date.now()
    if (which === 'runde') return dueCards(st.cards.values(), now).filter(c => viewOf(c.id)).slice(0, st.settings.reviewsPerDay).map(c => c.id)
    const pool = which === 'gemerkt' ? terms.filter(x => st.terms.get(x.id)?.bookmarked)
      : which === 'schwierig' ? weakTerms(st.terms.values(), st.cards.values()).map(id => termById.get(id)).filter(x => !!x)
        : which.startsWith('sammlung-') ? (st.collections.find(c => `sammlung-${c.id}` === which)?.terms ?? []).map(id => termById.get(id)).filter(x => !!x)
          : terms.filter(x => x.category === which)
    // terms already known forwards are asked in the other direction
    return shuffle(pool.map(x => cardId(x.id, st.cards.get(cardId(x.id, 'rev')) ? 'rev' : 'def')))
  })
  const total = useRef(queue.length), [done, setDone] = useState(0), [open, setOpen] = useState(false)
  const id = queue[0], view = useMemo(() => id ? viewOf(id) : null, [id])

  const rate = useCallback((r: Rating) => {
    if (!open || !id) return
    rateCard(id, r)
    setOpen(false)
    if (r === 1) setQueue(q => [...q.slice(1), id])   // comes back at the end of this session
    else { setQueue(q => q.slice(1)); setDone(d => d + 1) }
  }, [open, id])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === ' ' && !open && view) { e.preventDefault(); setOpen(true) }
      if (open && '1234'.includes(e.key)) rate(Number(e.key) as Rating)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, rate, view])

  if (!id || !view) return (
    <div className="stage"><h1><T k="cardsDone" /></h1><p><T k="cardsDoneText" v={{ n: done }} /></p>
      <div className="row"><a className="btn main" href="#/heute"><T k="today" /></a><a className="btn" href="#/quiz"><T k="quiz" /></a></div></div>
  )
  const card = s.cards.get(id) ?? newCard(id, 0), now = Date.now()
  const inDays = (r: Rating) => {
    if (r === 1) return t('in10min')
    const n = Math.round((review(card, r, now).due - startOfDay(now)) / DAY)
    return n === 1 ? t('in1day') : t('inDays', { n })
  }
  const rates: [Rating, UiKey][] = [[1, 'again'], [2, 'hard'], [3, 'good'], [4, 'easy']]
  return (
    <div className="stage">
      <div className="row between"><h1 style={{ fontSize: '1.125rem' }} className="num"><T k="nOfM" v={{ n: Math.min(done + 1, total.current), m: total.current }} /></h1><a className="btn quiet" href="#/karten"><T k="endSession" /></a></div>
      <div className="flash">
        <p className="muted small"><T k={view.ask} /></p>
        <div className="face" aria-live="polite">
          <div className="row between" style={{ flexWrap: 'nowrap' }}><Text key={id} v={view.front} className={`front ${view.long ? 'long' : ''}`} plain={view.front[0] === view.front[1] || view.ask !== 'askTerm'} />{view.speak && <Speak text={view.speak} />}</div>
          {open && <div className="answer"><Text key={id} v={view.back} plain={view.back[0] === view.back[1]} />{view.termId && <p className="small" style={{ marginTop: 12 }}><a href={`#/lexikon/${view.termId}`}><T k="openEntry" /></a></p>}</div>}
        </div>
      </div>
      {!open ? <button className="btn main" style={{ minHeight: 58 }} onClick={() => setOpen(true)}><T k="showAnswer" /></button>
        : <div className="rate">{rates.map(([r, k]) => <button key={r} onClick={() => rate(r)}><T k={k} /><small className="num">{inDays(r)}</small></button>)}</div>}
      <p className="small muted keys" style={{ textAlign: 'center' }}><T k="keysHint" /></p>
    </div>
  )
}
