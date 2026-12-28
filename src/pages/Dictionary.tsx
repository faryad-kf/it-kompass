import { useMemo } from 'react'
import { categories, terms, termById } from '../content'
import { T, usePick, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { Head, Name, PriorityTag, STATES, StateDot, prioKey, stateKey } from '../components/common'
import { go, useRoute } from '../router'
import { learningState, useProgress } from '../storage/store'
import { searchTerms } from '../services/dictionary'
import { label } from '../services/quiz'

const vendors = [...new Set(terms.map(x => x.vendor).filter((v): v is string => !!v))].sort()

/** All filters live in the address, so "back" from an entry restores the list. */
export default function Dictionary() {
  const { query } = useRoute(), s = useProgress(), t = useT(), pick = usePick()
  const f = { q: query.get('q') ?? '', thema: query.get('thema') ?? '', prio: query.get('prio') ?? '', niveau: query.get('niveau') ?? '', stand: query.get('stand') ?? '', firma: query.get('firma') ?? '', sort: query.get('sort') ?? '' }
  const set = (k: keyof typeof f, v: string) => {
    const next = new URLSearchParams(query)
    if (v) next.set(k, v); else next.delete(k)
    go(`/lexikon${next.size ? '?' + next : ''}`, true)
  }
  const list = useMemo(() => {
    const base = f.q.trim() ? searchTerms(f.q).map(id => termById.get(id)!) : [...terms].sort((a, b) =>
      (f.sort === 'prio' ? a.priority - b.priority : 0) || pick(label(a)).localeCompare(pick(label(b)), 'de'))
    return base.filter(x => (!f.thema || x.category === f.thema) && (!f.prio || String(x.priority) === f.prio) && (!f.niveau || x.level === f.niveau)
      && (!f.firma || x.vendor === f.firma) && (!f.stand || learningState(s, x.id) === f.stand))
  }, [query.toString(), s])
  const alphabetical = !f.q.trim() && !f.sort
  const letter = (x: typeof terms[number]) => pick(label(x))[0].toUpperCase()
  const letters = alphabetical && list.length > 25 ? [...new Set(list.map(letter))] : []
  const select = (id: keyof typeof f, k: UiKey, options: [string, string][]) => (
    <label className="field"><T k={k} />
      <select id={`filter-${id}`} value={f[id]} onChange={e => set(id, e.target.value)}><option value="">{t('all')}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  )
  return (
    <>
      <Head k="dictionary" />
      <div className="filters">
        <label className="field"><T k="search" /><input id="filter-q" type="search" value={f.q} placeholder={t('searchPlaceholder')} onChange={e => set('q', e.target.value)} autoComplete="off" spellCheck={false} /></label>
        {select('thema', 'category', categories.map(c => [c.id, pick(c.name)]))}
        {select('prio', 'priority', ([1, 2, 3, 4] as const).filter(p => terms.some(x => x.priority === p)).map(p => [String(p), `P${p} ${t(prioKey[p])}`]))}
        {select('niveau', 'level', (['beginner', 'intermediate', 'advanced'] as const).map(l => [l, t(l)]))}
        {select('stand', 'state', STATES.map(x => [x, t(stateKey[x])]))}
        {select('firma', 'vendor', vendors.map(v => [v, v]))}
      </div>
      <div className="row between" style={{ margin: '14px 0' }}>
        <p className="muted small" role="status"><T k={list.length === 1 ? 'oneEntry' : 'entries'} v={{ n: list.length }} /></p>
        <div className="row">
          {[f.q, f.thema, f.prio, f.niveau, f.stand, f.firma].some(Boolean) && <button className="btn quiet" onClick={() => go('/lexikon', true)}><T k="resetFilter" /></button>}
          {!f.q.trim() && <div className="seg" role="group" aria-label={t('sortLabel')}>
            <button aria-pressed={!f.sort} onClick={() => set('sort', '')}>{t('sortAz')}</button><button aria-pressed={f.sort === 'prio'} onClick={() => set('sort', 'prio')}>{t('sortPriority')}</button>
          </div>}
        </div>
      </div>
      {letters.length > 0 && <div className="letters">{letters.map(l => <button key={l} onClick={() => document.getElementById(`letter-${l}`)?.scrollIntoView({ behavior: 'smooth' })}>{l}</button>)}</div>}
      {list.length === 0 ? <div className="empty"><p>{f.q ? <T k="noHits" v={{ q: f.q }} /> : <T k="noFilterHits" />}</p>{f.q && <p className="muted"><T k="noHitsHint" /></p>}</div> : (
        <ul className="rows list">
          {list.map((x, i) => (
            <li key={x.id} id={alphabetical && (i === 0 || letter(list[i - 1]) !== letter(x)) ? `letter-${letter(x)}` : undefined}>
              <a className="item" href={`#/lexikon/${x.id}`}>
                <StateDot id={x.id} />
                <span><strong><Name t={x} /></strong>{x.full && x.full !== x.name && <span className="full" lang="en">{x.full}</span>}</span>
                <span className="muted desc">{pick(x.definition)}</span>
                <PriorityTag p={x.priority} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
