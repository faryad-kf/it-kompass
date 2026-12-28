/**
 * Small inverted index. Names weigh most, then definitions, then body text.
 * A query word matches exactly, as a prefix, or (from four letters) with typos.
 */
import type { Term } from '../types/content'
import { distance, fold, tokens } from './text'

export interface SearchIndex {
  words: Map<string, Map<string, number>>
  names: { id: string; folded: string[] }[]
}

export function buildIndex(terms: readonly Term[]): SearchIndex {
  const words: SearchIndex['words'] = new Map()
  const names: SearchIndex['names'] = []
  for (const t of terms) {
    const add = (text: string | undefined, weight: number) => {
      for (const w of tokens(text ?? '')) {
        const hits = words.get(w) ?? words.set(w, new Map()).get(w)!
        hits.set(t.id, Math.max(hits.get(t.id) ?? 0, weight))
      }
    }
    const own = [t.name, t.nameEn, t.abbr, t.full, ...(t.wording ?? []), ...(t.aliases ?? [])].filter((x): x is string => !!x)
    names.push({ id: t.id, folded: own.map(fold) })
    own.forEach((n, i) => add(n, i === 0 ? 12 : 9))
    add(t.vendor, 4)
    t.definition.forEach(x => add(x, 4))
    for (const b of [t.explanation, t.encounter, t.example, ...t.uses]) b.forEach(x => add(x, 1.5))
    t.commands?.forEach(c => add(c.code, 3))
  }
  return { words, names }
}

export function search(index: SearchIndex, query: string): string[] {
  const q = tokens(query)
  if (!q.length) return []
  const total = new Map<string, number>()
  const matched = new Map<string, number>()
  for (const word of q) {
    const best = new Map<string, number>()
    const allowed = word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0
    for (const [w, hits] of index.words) {
      let f = 0
      if (w === word) f = 1
      else if (w.startsWith(word)) f = 0.75
      else if (word.length >= 4 && w.includes(word)) f = 0.45
      else if (allowed) {
        const near = distance(word, w, allowed)
        // the typed word may also be the misspelled start of a longer one
        const start = w.length > word.length ? distance(word, w.slice(0, word.length), allowed) : near
        const d = Math.min(near, start + 0.5)
        if (d <= allowed) f = 0.4 / (1 + d)
      }
      if (f) for (const [id, weight] of hits) best.set(id, Math.max(best.get(id) ?? 0, f * weight))
    }
    for (const [id, s] of best) {
      total.set(id, (total.get(id) ?? 0) + s)
      matched.set(id, (matched.get(id) ?? 0) + 1)
    }
  }
  const whole = fold(query.trim())
  for (const n of index.names) {
    if (!total.has(n.id)) continue
    if (n.folded.includes(whole)) total.set(n.id, total.get(n.id)! + 40)
    else if (n.folded.some(x => x.startsWith(whole))) total.set(n.id, total.get(n.id)! + 10)
  }
  return [...total].filter(([id]) => matched.get(id) === q.length)
    .sort((a, b) => b[1] - a[1]).map(([id]) => id)
}
