import { termById } from '../content'
import { T, usePick } from '../i18n'
import { Head, Name, StateDot } from '../components/common'
import { useProgress } from '../storage/store'

export default function Favourites() {
  const s = useProgress(), pick = usePick()
  const list = [...s.terms.values()].filter(r => (r.bookmarked || r.note) && termById.has(r.id)).sort((a, b) => (b.lastSeen ?? 0) - (a.lastSeen ?? 0))
  return (
    <>
      <Head k="favourites"><p><T k="favIntro" /></p></Head>
      {list.length === 0 ? <div className="empty"><h2><T k="noFavs" /></h2><p className="muted"><T k="noFavsHint" /></p><a className="btn main" href="#/lexikon"><T k="toDictionary" /></a></div> : <>
        {list.some(r => r.bookmarked) && <p style={{ marginBottom: 16 }}><a className="btn" href="#/karten/gemerkt"><T k="practise" /></a></p>}
        <ul className="rows list">{list.map(r => { const x = termById.get(r.id)!; return (
          <li key={x.id}><a className="item" href={`#/lexikon/${x.id}`}><StateDot id={x.id} /><strong><Name t={x} /></strong><span className="desc muted">{pick(x.definition)}{r.note && <span style={{ display: 'block', color: 'var(--ink)', whiteSpace: 'pre-wrap', marginTop: 6 }}>{r.note}</span>}</span><span>{r.note && <span className="tag"><T k="withNote" /></span>}</span></a></li>
        ) })}</ul></>}
    </>
  )
}
