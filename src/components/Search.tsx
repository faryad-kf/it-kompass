import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { LuSearch } from 'react-icons/lu'
import { termById } from '../content'
import { T, usePick, useT } from '../i18n'
import { go } from '../router'
import { searchTerms } from '../services/dictionary'
import { Name } from './common'

/** Search field in the header with suggestions. Opens with "/" or Ctrl/Cmd + K. */
export function Search() {
  const t = useT(), pick = usePick(), listId = useId()
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [at, setAt] = useState(0)
  const input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null)
  const hits = useMemo(() => q.trim() ? searchTerms(q).slice(0, 7).map(id => termById.get(id)!) : [], [q])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select')
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); input.current?.focus() }
    }
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    addEventListener('keydown', key); addEventListener('pointerdown', away)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', away) }
  }, [])

  const choose = (id?: string) => {
    go(id ? `/lexikon/${id}` : `/lexikon?q=${encodeURIComponent(q)}`)
    setQ(''); setOpen(false); input.current?.blur()
  }
  const show = open && q.trim() !== ''
  return (
    <div className="find" ref={box} role="search">
      <LuSearch size={17} aria-hidden="true" />
      <input ref={input} id="global-search" type="search" value={q} placeholder={t('searchPlaceholder')} aria-label={t('search')} role="combobox" aria-expanded={show} aria-controls={listId}
        aria-activedescendant={show && hits[at] ? `${listId}-${at}` : undefined} autoComplete="off" spellCheck={false}
        onChange={e => { setQ(e.target.value); setAt(0); setOpen(true) }} onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(at + 1, hits.length - 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(at - 1, 0)) }
          if (e.key === 'Enter' && q.trim()) choose(hits[at]?.id)
          if (e.key === 'Escape') { setQ(''); setOpen(false) }
        }} />
      {!q && <kbd aria-hidden="true">/</kbd>}
      {show && (hits.length ? (
        <ul className="hits" id={listId} role="listbox" aria-label={t('search')}>
          {hits.map((h, i) => (
            <li key={h.id} id={`${listId}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => choose(h.id)}>
              <strong><Name t={h} /></strong><span>{pick(h.definition)}</span>
            </li>
          ))}
        </ul>
      ) : <div className="hits" style={{ padding: 14 }}><p><T k="noHits" v={{ q }} /></p><p className="small muted"><T k="noHitsHint" /></p></div>)}
    </div>
  )
}
