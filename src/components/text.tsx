import { useState } from 'react'
import { LuVolume2 } from 'react-icons/lu'
import type { Bi } from '../types/content'
import { useLang, useT } from '../i18n'
import { linkTerms } from '../services/dictionary'
import { canSpeak, speak } from '../services/speech'

function Linked({ text, self }: { text: string; self?: string }) {
  return <>{linkTerms(text, self).map((p, i) => typeof p === 'string' ? p : <a key={i} className="term" href={`#/lexikon/${p.id}`}>{p.text}</a>)}</>
}

/**
 * Learning text in the chosen language. German mode offers the English version
 * of just this text; bilingual mode shows both side by side.
 */
export function Text({ v, links, self, className = '', plain }: { v: Bi; links?: boolean; self?: string; className?: string; plain?: boolean }) {
  const lang = useLang()
  const t = useT()
  const [open, setOpen] = useState(false)
  const show = (s: string) => links ? <Linked text={s} self={self} /> : s
  if (lang === 'en') return <div className={`bi ${className}`} lang="en">{show(v[1])}</div>
  if (lang === 'both') return (
    <div className={`bi bi-both ${className}`}>
      <div lang="de">{show(v[0])}</div><div lang="en" className="en">{show(v[1])}</div>
    </div>
  )
  return (
    <div className={`bi ${className}`}>
      <span lang="de">{show(v[0])}</span>
      {!plain && <button type="button" className="en-btn" aria-expanded={open} aria-label={t(open ? 'hideEn' : 'showEn')} title={t(open ? 'hideEn' : 'showEn')} onClick={() => setOpen(!open)}>EN</button>}
      {open && <span lang="en" className="reveal">{v[1]}</span>}
    </div>
  )
}

/** A list with one language switch for all its points. */
export function TextList({ list }: { list: readonly Bi[] }) {
  const lang = useLang(), t = useT()
  const [open, setOpen] = useState(false)
  const ul = (i: 0 | 1) => <ul className={`bul ${i && lang !== 'en' ? 'en' : ''}`} lang={i ? 'en' : 'de'}>{list.map((b, n) => <li key={n}>{b[i]}</li>)}</ul>
  if (lang === 'en') return ul(1)
  if (lang === 'both') return <ul className="bul">{list.map((b, n) => <li key={n}><Text v={b} /></li>)}</ul>
  return <>{ul(0)}<button type="button" className="en-btn" aria-expanded={open} aria-label={t(open ? 'hideEn' : 'showEn')} title={t(open ? 'hideEn' : 'showEn')} onClick={() => setOpen(!open)}>EN</button>{open && ul(1)}</>
}

export function Speak({ text, lang = 'de' }: { text: string; lang?: 'de' | 'en' }) {
  const t = useT()
  if (!canSpeak()) return null
  return <button type="button" className="icon-btn" aria-label={`${t('listen')}: ${text}`} title={t('listen')} onClick={() => speak(text, lang)}><LuVolume2 size={18} /></button>
}
