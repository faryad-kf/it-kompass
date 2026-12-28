import type { ReactNode } from 'react'
import type { Bi } from '../types/content'
import { useProgress } from '../storage/store'
import { ui, type UiKey } from './ui'

type Vars = Record<string, string | number>
const fill = (s: string, v?: Vars) => v ? s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? '')) : s

export const useLang = () => useProgress().settings.lang

/** Interface text as a plain string, for attributes, options and titles. */
export function useT() {
  const lang = useLang()
  return (k: UiKey, v?: Vars) => lang === 'en' ? fill(ui[k][1], v) : fill(ui[k][0], v)
}
/** Picks a string from a bilingual pair. */
export function usePick() {
  const lang = useLang()
  return (b: Bi) => b[lang === 'en' ? 1 : 0]
}

/** Interface text. In bilingual mode the English version follows in a quieter tone. */
export function T({ k, v }: { k: UiKey; v?: Vars }) {
  return <Label v={[fill(ui[k][0], v), fill(ui[k][1], v)]} />
}
/** The same for short texts from the content (names, titles). */
export function Label({ v }: { v: Bi }): ReactNode {
  const lang = useLang()
  if (lang === 'en') return <span lang="en">{v[1]}</span>
  if (lang === 'de' || v[0] === v[1]) return <span lang="de">{v[0]}</span>
  return <><span lang="de">{v[0]}</span><span lang="en" className="t2">{v[1]}</span></>
}
