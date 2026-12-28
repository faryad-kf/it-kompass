/**
 * Small inverted index with two fields. Names decide what an entry is about; texts only
 * show that a word is mentioned. Typing mistakes are forgiven for names only, and only if
 * no name fits exactly: otherwise every unknown word would find some similar-looking one.
 */
import type { Term } from '../types/content'
import { distance, fold, tokens } from './text'

type Hits = Map<string, number>
export interface SearchIndex {
  names: Map<string, Hits>
  texts: Map<string, Hits>
  whole: { id: string; folded: string[] }[]
}

const FILLER = new Set(tokens('der die das ein eine und oder ist was wie mit für von im in the a an is what and or of how to'))

export function buildIndex(terms: readonly Term[]): SearchIndex {
  const names: SearchIndex['names'] = new Map(), texts: SearchIndex['texts'] = new Map()
  const whole: SearchIndex['whole'] = []
  const add = (field: Map<string, Hits>, id: string, text: string | undefined, weight: number) => {
    for (const w of tokens(text ?? '')) {
      const hits = field.get(w) ?? field.set(w, new Map()).get(w)!
      hits.set(id, Math.max(hits.get(id) ?? 0, weight))
    }
  }
  for (const t of terms) {
    const own = [t.name, t.nameEn, t.abbr, t.full, ...(t.aliases ?? []), ...(t.wording ?? [])].filter((x): x is string => !!x)
    whole.push({ id: t.id, folded: own.map(fold) })
    own.forEach((n, i) => add(names, t.id, n, i === 0 ? 12 : 9))
    add(names, t.id, t.vendor, 5)
    t.definition.forEach(x => add(texts, t.id, x, 4))
    for (const b of [t.explanation, t.encounter, t.example, ...t.uses]) b.forEach(x => add(texts, t.id, x, 1.5))
    t.commands?.forEach(c => add(names, t.id, c.code, 3))
  }
  return { names, texts, whole }
}

/** Allowed typing mistakes by word length. Short words are too easily confused. */
const slips = (n: number) => (n >= 9 ? 2 : n >= 5 ? 1 : 0)
/** People rarely miss the first letter; at most they swap the first two. */
const sameStart = (a: string, b: string) => a[0] === b[0] || (a[0] === b[1] && a[1] === b[0])

export function search(index: SearchIndex, query: string): string[] {
  const all = tokens(query), q = all.some(w => !FILLER.has(w)) ? all.filter(w => !FILLER.has(w)) : all
  if (!q.length) return []
  const total = new Map<string, number>(), matched = new Map<string, number>()
  for (const word of q) {
    const best = new Map<string, number>()
    const take = (hits: Hits, factor: number) => hits.forEach((w, id) => best.set(id, Math.max(best.get(id) ?? 0, w * factor)))
    for (const [w, hits] of index.names) {
      if (w === word) take(hits, 1)
      else if (w.startsWith(word)) take(hits, 0.75)
      else if (word.length >= 4 && w.includes(word)) take(hits, 0.45)
    }
    if (!best.size && slips(word.length)) {
      let nearest = slips(word.length)
      let found: Hits[] = []
      for (const [w, hits] of index.names) {
        if (!sameStart(w, word)) continue
        // the typed word may also be the misspelled start of a longer one
        const d = Math.min(distance(word, w, nearest), w.length > word.length ? distance(word, w.slice(0, word.length), nearest) : 99)
        if (d < nearest) { nearest = d; found = [] }
        if (d <= nearest) found.push(hits)
      }
      found.forEach(h => take(h, 0.4))
    }
    index.texts.get(word)?.forEach((w, id) => best.set(id, Math.max(best.get(id) ?? 0, w)))
    if (word.length >= 5) for (const [w, hits] of index.texts) if (w !== word && w.startsWith(word)) take(hits, 0.6)
    for (const [id, s] of best) {
      total.set(id, (total.get(id) ?? 0) + s)
      matched.set(id, (matched.get(id) ?? 0) + 1)
    }
  }
  const phrase = fold(query.trim())
  for (const n of index.whole) {
    if (!total.has(n.id)) continue
    if (n.folded.includes(phrase)) total.set(n.id, total.get(n.id)! + 40)
    else if (n.folded.some(x => x.startsWith(phrase))) total.set(n.id, total.get(n.id)! + 10)
  }
  const list = [...total].filter(([id]) => matched.get(id) === q.length).sort((a, b) => b[1] - a[1])
  // With a clear hit, entries that only mention the word in passing are noise.
  const floor = (list[0]?.[1] ?? 0) >= 40 ? 3 : 0
  return list.filter(([, s]) => s >= floor).map(([id]) => id)
}
