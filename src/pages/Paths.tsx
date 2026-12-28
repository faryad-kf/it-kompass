import { useState } from 'react'
import { paths, termById, terms } from '../content'
import { T, Label, useT } from '../i18n'
import { Bar, Confirm, Head, TermChips, useTitle } from '../components/common'
import { usePick } from '../i18n'
import { deleteCollection, learningState, updateSettings, useProgress } from '../storage/store'
import { collectionPath, nextTerms, pathProgress, recommendedPath } from '../services/progress'
import { findPath } from '../services/today'
import { go } from '../router'
import { LuCheck } from 'react-icons/lu'

export default function Paths() {
  const s = useProgress(), now = Date.now()
  return (
    <>
      <Head k="paths"><p><T k="pathsIntro" /></p></Head>
      <ul className="rows">
        {[...paths, ...s.collections.map(collectionPath)].map(p => {
          const g = pathProgress(p, id => learningState(s, id, now)), active = s.settings.activePath === p.id
          return (
            <li key={p.id} className="stack" style={{ padding: '22px 0', gap: 10 }}>
              <div className="row between"><h2><a href={`#/lernpfade/${p.id}`}><Label v={p.title} /></a></h2><span className="row">{active && <span className="tag p1"><T k="activePath" /></span>}<span className="tag num"><T k="days" v={{ n: p.days }} /></span></span></div>
              <p className="muted" style={{ maxWidth: '68ch' }}><Label v={p.about} /></p>
              <Bar value={g.known} soft={g.started - g.known} max={g.total} />
              <p className="small muted num">{g.complete ? <T k="pathComplete" /> : <T k="knownOf" v={{ n: g.known, m: g.total }} />}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export function Path({ id }: { id: string }) {
  const s = useProgress(), pick = usePick(), t = useT(), p = findPath(s, id)
  const [ask, setAsk] = useState(false)
  useTitle(p ? pick(p.title) : '')
  if (!p) return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/lernpfade"><T k="paths" /></a></div>
  const active = s.settings.activePath === p.id, g = pathProgress(p, x => learningState(s, x))
  const own = s.collections.find(c => `collection:${c.id}` === id)
  const next = nextTerms(p, terms, s.cards, 1).length === 0 ? recommendedPath(p, paths, s.cards) : undefined
  return (
    <>
      <header className="head"><h1><Label v={p.title} /></h1><p><Label v={p.about} /></p>
        <div className="row">{active ? <span className="state" style={{ color: 'var(--accent)' }}><LuCheck size={18} /><T k="activePath" /></span> : <button className="btn main" onClick={() => updateSettings({ activePath: p.id })}><T k="makeActive" /></button>}
          <span className="small muted"><T k="activePathHint" /></span></div>
        <Bar value={g.known} soft={g.started - g.known} max={g.total} /><p className="small muted num"><T k="knownOf" v={{ n: g.known, m: g.total }} /></p>
        {own && <div className="row"><a className="btn" href={`#/karten/sammlung-${own.id}`}><T k="collectionCards" /></a><button className="btn quiet" onClick={() => setAsk(true)}><T k="collectionDelete" /></button></div>}
      </header>
      {next && <section className="box row between" style={{ marginBottom: 24 }}><div style={{ flex: '1 1 300px' }}><p><T k={g.complete ? 'pathComplete' : 'pathDone'} /></p><p className="muted"><T k="nextPath" />: <a href={`#/lernpfade/${next.id}`}><Label v={next.title} /></a></p></div><button className="btn main" onClick={() => { updateSettings({ activePath: next.id }); go(`/lernpfade/${next.id}`) }}><T k="startPath" /></button></section>}
      {ask && own && <Confirm text={t('collectionDeleteText', { c: own.name })} yes="collectionDelete" danger onYes={() => { deleteCollection(own.id); go('/lernpfade') }} onClose={() => setAsk(false)} />}
      <ol className="rows">
        {p.stages.map((st, i) => <li key={i} className="stack" style={{ padding: '20px 0' }}>
          <div><p className="small muted"><T k="stage" v={{ n: i + 1 }} /></p><h2><Label v={st.title} /></h2><p className="muted"><Label v={st.goal} /></p></div>
          <TermChips list={st.terms.map(x => termById.get(x)!)} />
        </li>)}
      </ol>
    </>
  )
}
