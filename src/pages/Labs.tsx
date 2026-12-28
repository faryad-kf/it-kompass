import { LuCheck, LuChevronRight } from 'react-icons/lu'
import { categories, scenarios } from '../content'
import { T, Label, usePick, useT } from '../i18n'
import { Bar, Head } from '../components/common'
import { go, useRoute } from '../router'
import { useProgress } from '../storage/store'
import { labInfo } from '../labs/info'

export default function Labs() {
  const s = useProgress(), t = useT(), pick = usePick(), { query } = useRoute()
  const area = query.get('thema') ?? ''
  const solved = (id: string) => [...s.practice.keys()].filter(k => k.startsWith(`lab:${id}:`)).length
  const list = scenarios.filter(c => !area || c.area === area)
  return (
    <>
      <Head k="labs"><p><T k="labsIntro" /></p></Head>
      <h2 style={{ marginBottom: 12 }}><T k="simulations" /></h2>
      <ul className="rows lab-list">{labInfo.map(l => {
        const n = Math.min(l.count, solved(l.id))
        return (
          <li key={l.id}>
            <div className="stack" style={{ gap: 5 }}><h3><a href={`#/labor/${l.id}`}><Label v={l.title} /></a></h3><p className="muted" style={{ maxWidth: '68ch' }}><Label v={l.about} /></p><p className="small muted"><T k="labProducts" />: <Label v={l.products} /></p></div>
            <div className="stack" style={{ gap: 6 }}><Bar value={n} max={l.count} /><p className="small muted num"><T k="exercisesDone" v={{ n, m: l.count }} /></p></div>
          </li>
        )
      })}</ul>
      <section className="section">
        <div className="row between" style={{ alignItems: 'end', marginBottom: 14 }}>
          <div><h2><T k="cases" /></h2><p className="muted" style={{ maxWidth: '68ch' }}><T k="casesIntro" /></p><p className="small muted num"><T k="casesDone" v={{ n: scenarios.filter(c => s.practice.has(`case:${c.id}`)).length, m: scenarios.length }} /></p></div>
          <label className="field" style={{ width: 240 }}><T k="category" /><select id="case-area" value={area} onChange={e => go(`/labor${e.target.value ? `?thema=${e.target.value}` : ''}`, true)}><option value="">{t('allCategories')}</option>{categories.filter(c => scenarios.some(x => x.area === c.id)).map(c => <option key={c.id} value={c.id}>{pick(c.name)}</option>)}</select></label>
        </div>
        <ul className="rows">{list.map(c => (
          <li key={c.id}><a className="case-row" href={`#/praxisfall/${c.id}`}>
            <span className={`mark ${s.practice.has(`case:${c.id}`) ? 'ok' : ''}`}>{s.practice.has(`case:${c.id}`) ? <LuCheck size={15} aria-label={t('done')} /> : null}</span>
            <strong><Label v={c.title} /></strong><span className="tag"><Label v={categories.find(x => x.id === c.area)!.name} /></span><span className="tag"><T k={c.level} /></span><LuChevronRight size={17} aria-hidden="true" />
          </a></li>
        ))}</ul>
      </section>
    </>
  )
}
