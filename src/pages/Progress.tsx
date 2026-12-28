import { categories, paths, terms, termById, termsIn } from '../content'
import { T, Label, useLang } from '../i18n'
import { Bar, Head, STATES, StateBadge, TermChips } from '../components/common'
import { learningState, useProgress } from '../storage/store'
import { DAY, dayKey } from '../services/fsrs'
import { isKnown, nextTerms, pathProgress, weakTerms } from '../services/progress'
import { findPath } from '../services/today'

export default function Progress() {
  const s = useProgress(), lang = useLang(), now = Date.now()
  const st = new Map(terms.map(x => [x.id, learningState(s, x.id, now)]))
  const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'de-AT', { weekday: 'short', day: 'numeric', month: 'numeric' })
  const week = Array.from({ length: 7 }, (_, i) => ({ at: now - i * DAY, d: s.days.get(dayKey(now - i * DAY)) }))
  const active = week.some(w => w.d)
  // A topic is compared only after enough answers to say something about it.
  const rate = categories.map(c => {
    const r = termsIn(c.id).map(x => s.terms.get(x.id)).filter(x => !!x)
    const ok = r.reduce((n, x) => n + x.correct, 0), all = ok + r.reduce((n, x) => n + x.wrong, 0)
    return { c, all, share: all ? ok / all : 0 }
  }).filter(x => x.all >= 5).sort((a, b) => b.share - a.share)
  const weak = weakTerms(s.terms.values(), s.cards.values()).map(id => termById.get(id)).filter(x => !!x).slice(0, 10)
  const path = findPath(s, s.settings.activePath) ?? paths[0], upNext = nextTerms(path, terms, s.cards, 5)
  const row = (key: string, name: React.ReactNode, ids: string[]) => {
    const known = ids.filter(i => isKnown(st.get(i)!)).length, started = ids.filter(i => !['new', 'viewed'].includes(st.get(i)!)).length
    return <div key={key} className="meter"><span>{name}</span><Bar value={known} soft={started - known} max={ids.length} /><span className="num">{known} / {ids.length}</span></div>
  }
  return (
    <>
      <Head k="progress" />
      <div className="legend" style={{ marginBottom: 28, marginTop: 0 }}>{STATES.map(x => <span key={x} className="row" style={{ gap: 6 }}><StateBadge s={x} /><strong className="num">{[...st.values()].filter(y => y === x).length}</strong></span>)}</div>
      <div className="cols">
        <section><h2><T k="last7" /></h2>
          {!active ? <p className="muted" style={{ marginTop: 10 }}><T k="noActivity" /></p> : <table><thead><tr><th /><th><T k="newLabel" /></th><th><T k="reviewsLabel" /></th><th><T k="quizLabel" /></th></tr></thead>
            <tbody>{week.map(w => <tr key={w.at}><td>{fmt.format(w.at)}</td><td>{w.d?.started.length ?? 0}</td><td>{w.d?.reviews ?? 0}</td><td>{(w.d?.correct ?? 0) + (w.d?.wrong ?? 0)}</td></tr>)}</tbody></table>}
        </section>
        <div className="stack" style={{ gap: 26, alignContent: 'start' }}>
          <section><h2><T k="toRevise" /></h2><div style={{ marginTop: 10 }}>{weak.length ? <TermChips list={weak} /> : <p className="muted"><T k="qWeakNone" /></p>}</div></section>
          <section><h2><T k="strongest" /></h2><p style={{ marginTop: 6 }}>{rate.length >= 2 ? <><Label v={rate[0].c.name} /> <span className="muted num">{Math.round(rate[0].share * 100)} %</span></> : <span className="muted"><T k="notEnough" /></span>}</p></section>
          {rate.length >= 2 && <section><h2><T k="weakest" /></h2><p style={{ marginTop: 6 }}><Label v={rate.at(-1)!.c.name} /> <span className="muted num">{Math.round(rate.at(-1)!.share * 100)} %</span></p></section>}
          <section><h2><T k="nextTopics" /></h2><div style={{ marginTop: 10 }}>{upNext.length ? <TermChips list={upNext} /> : <p className="muted"><T k="pathDone" /> <a href="#/lernpfade"><T k="paths" /></a></p>}</div></section>
        </div>
      </div>
      <section className="section"><h2><T k="byCategory" /></h2><div className="rows">{categories.map(c => row(c.id, <Label v={c.name} />, termsIn(c.id).map(x => x.id)))}</div></section>
      <section className="section"><h2><T k="byPath" /></h2><div className="rows">{paths.map(p => { const g = pathProgress(p, id => st.get(id)!); return <div key={p.id} className="meter"><a href={`#/lernpfade/${p.id}`}><Label v={p.title} /></a><Bar value={g.known} soft={g.started - g.known} max={g.total} /><span className="num">{g.known} / {g.total}</span></div> })}</div></section>
      <section className="section"><h2><T k="howStates" /></h2><p className="muted" style={{ maxWidth: '72ch' }}><T k="howStatesText" /></p></section>
    </>
  )
}
