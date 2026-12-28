import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { LuArrowLeft, LuBookmark, LuBookmarkCheck, LuCheck, LuChevronRight, LuExternalLink, LuPlus } from 'react-icons/lu'
import { categories, questions, termById, terms } from '../content'
import type { Term } from '../types/content'
import { T, Label, useLang, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { PriorityTag, StateBadge, TermChips, useTitle } from '../components/common'
import { Question } from '../components/Question'
import { Speak, Text, TextList } from '../components/text'
import { go, useRoute } from '../router'
import { learningState, markViewed, recordAnswer, setNote, startTerm, toggleBookmark, useProgress } from '../storage/store'
import { cardId } from '../services/progress'
import { fromAuthored, label, termToDefinition } from '../services/quiz'

const Row = ({ k, children }: { k: UiKey; children: ReactNode }) => <section><h2><T k={k} /></h2><div>{children}</div></section>

export default function Entry({ id }: { id: string }) {
  const term = termById.get(id)
  if (!term) return <div className="empty"><h1><T k="unknownEntry" /></h1><a className="btn main" href="#/lexikon"><T k="toDictionary" /></a></div>
  return <Sheet key={id} term={term} />
}

function Sheet({ term: x }: { term: Term }) {
  const s = useProgress(), t = useT(), pick = usePick(), lang = useLang(), { query } = useRoute()
  useTitle(pick(label(x)))
  useEffect(() => markViewed(x.id), [x.id])
  const rec = s.terms.get(x.id), inCards = s.cards.has(cardId(x.id, 'def'))
  const list = (ids?: string[]) => (ids ?? []).map(i => termById.get(i)!)
  const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { dateStyle: 'long' }).format(new Date(x.reviewed + 'T12:00'))
  const category = categories.find(c => c.id === x.category)!
  // "neu" carries the list of today's new terms, so that they can be worked through one after another.
  const queue = (query.get('neu') ?? '').split(',').filter(i => termById.has(i)), pos = queue.indexOf(x.id)
  const following = queue[pos + 1]
  return (
    <article>
      <button className="btn quiet" style={{ marginLeft: -8, marginBottom: 10 }} onClick={() => history.length > 1 ? history.back() : go('/lexikon')}><LuArrowLeft size={17} /><T k="back" /></button>
      <header className="entry-head">
        <div className="row between" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <div>
            <h1><Label v={label(x)} /></h1>
            {x.full && x.full !== x.name && <p className="full" lang="en">{x.full}</p>}
          </div>
          <div className="row" style={{ gap: 2, flexWrap: 'nowrap' }}>
            <Speak text={lang === 'en' ? label(x)[1] : x.name} lang={lang === 'en' ? 'en' : 'de'} />
            <button className="icon-btn" aria-pressed={!!rec?.bookmarked} aria-label={t(rec?.bookmarked ? 'bookmarked' : 'bookmark')} title={t(rec?.bookmarked ? 'bookmarked' : 'bookmark')} onClick={() => toggleBookmark(x.id)}>
              {rec?.bookmarked ? <LuBookmarkCheck size={20} /> : <LuBookmark size={20} />}
            </button>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <PriorityTag p={x.priority} /><span className="tag"><T k={x.level} /></span><a className="tag" href={`#/lexikon?thema=${x.category}`}><Label v={category.name} /></a>
          {x.vendor && <span className="tag">{x.vendor}</span>}<span style={{ marginLeft: 4 }}><StateBadge s={learningState(s, x.id)} /></span>
        </div>
      </header>

      {x.statusNote && <div className="notice info"><div><strong><T k={x.status === 'renamed' ? 'statusRenamed' : x.status === 'legacy' ? 'statusLegacy' : x.status === 'retired' ? 'statusRetired' : 'statusCurrent'} />: </strong><Text v={x.statusNote} /></div></div>}

      <div className="sheet">
        <Row k="whatIs"><Text v={x.definition} className="def" /><div style={{ height: 10 }} /><Text v={x.explanation} links self={x.id} /></Row>
        <Row k="usedFor"><TextList list={x.uses} /></Row>
        <Row k={x.category === 'jobs' ? 'whereInJob' : 'whereMeet'}><Text v={x.encounter} links self={x.id} /></Row>
        <Row k="fromWork"><Text v={x.example} links self={x.id} /></Row>
        <Row k={x.category === 'jobs' ? 'heardInJob' : 'heardInTeam'}><div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><Text v={[`„${x.spoken[0]}“`, `"${x.spoken[1]}"`]} className="say" /><Speak text={x.spoken[0]} /></div></Row>
        {x.misconception && <Row k="goodToKnow"><Text v={x.misconception} /></Row>}
        {x.commands && <Row k="commands"><div className="stack">{x.commands.map(c => <div key={c.code}><code className="code">{c.code}</code><Text v={c.note} className="small muted" /></div>)}</div></Row>}
        {x.ticket && <Row k="sampleTicket"><div className="tick-card"><Text v={x.ticket.title} className="ticket-title" /><Text v={x.ticket.text} className="small" /></div></Row>}
      </div>
      <details className="more">
        <summary><LuChevronRight size={18} /><T k="moreDetails" /></summary>
        <div className="sheet">
          <Row k="interviewQ"><Text v={x.interview.question} /></Row>
          <Row k="sampleAnswer"><Text v={x.interview.answer} /></Row>
          <Row k="inJobAd"><Text v={[`„${x.jobAd[0]}“`, `"${x.jobAd[1]}"`]} /></Row>
          <Row k="whoUses"><Text v={x.who} /></Row>
          <Row k="whyMatters"><Text v={x.why} /></Row>
          {x.aliases && <Row k="alsoCalled"><p>{x.aliases.join(', ')}</p></Row>}
        </div>
      </details>
      <div className="sheet">
        <Row k="related"><TermChips list={list(x.related)} /></Row>
        {x.prerequisites && <Row k="before"><TermChips list={list(x.prerequisites)} /></Row>}
        <Row k="resources">
          {x.resources?.length ? <ul className="stack" style={{ gap: 6 }}>{x.resources.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label} <LuExternalLink size={14} aria-hidden="true" /></a> <span className="small muted">(<T k={r.lang === 'en' ? 'inEnglish' : 'inGerman'} />)</span></li>)}</ul> : <p className="muted small"><T k="linkPending" /></p>}
          <p className="small muted" style={{ marginTop: 10 }}><T k="reviewed" v={{ d: date }} /></p>
        </Row>
        <Row k="note"><Note id={x.id} saved={rec?.note ?? ''} /></Row>
        <Row k="quickCheck"><QuickCheck term={x} /></Row>
      </div>

      <div className="dock">
        {pos >= 0 ? <>
          <span className="small muted num"><T k="sessionPos" v={{ n: pos + 1, m: queue.length }} /></span>
          <button className="btn main" onClick={() => { startTerm(x.id); go(following ? `/lexikon/${following}?neu=${queue.join(',')}` : '/heute') }}><T k={following ? 'nextNew' : 'finishNew'} /></button>
        </> : <>
          <StateBadge s={learningState(s, x.id)} />
          {inCards ? <span className="state" style={{ color: 'var(--accent)' }}><LuCheck size={18} /><T k="inCards" /></span>
            : <button className="btn main" onClick={() => startTerm(x.id)}><LuPlus size={18} /><T k="addToCards" /></button>}
        </>}
      </div>
    </article>
  )
}

function Note({ id, saved }: { id: string; saved: string }) {
  const t = useT()
  const [v, setV] = useState(saved)
  return <><textarea id="note" value={v} placeholder={t('notePlaceholder')} aria-label={t('note')} onChange={e => { setV(e.target.value); setNote(id, e.target.value) }} /><p className="small muted"><T k="noteSaved" /></p></>
}

function QuickCheck({ term }: { term: Term }) {
  const item = useMemo(() => {
    const q = questions.find(x => x.terms[0] === term.id) ?? questions.find(x => x.terms.includes(term.id))
    return q ? fromAuthored(q) : termToDefinition(term, terms)
  }, [term])
  return <Question item={item} onAnswer={(ok, wrong) => recordAnswer(ok ? item.terms : wrong, ok)} />
}
