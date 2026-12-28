/** Finds dictionary terms inside a text so that they can be shown as links. */
import type { Term } from '../types/content'

export type Piece = string | { text: string; id: string }

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function buildLinker(terms: readonly Term[]) {
  const byName = new Map<string, string>()
  for (const t of terms) {
    if (t.autolink === false) continue
    for (const n of [t.name, t.nameEn, t.full, ...(t.aliases ?? [])]) if (n && !byName.has(n)) byName.set(n, t.id)
  }
  const list = [...byName.keys()].sort((a, b) => b.length - a.length).map(escape)
  // Names are matched with common German endings (Tickets, Servern, Domänen).
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}-])(${list.join('|')})(?:s|n|en|es|e)?(?![\\p{L}\\p{N}-])`, 'gu')

  /** Each term is linked once per `seen` set, and never to itself. */
  return (text: string, self?: string, seen = new Set<string>()): Piece[] => {
    const out: Piece[] = []
    let at = 0
    for (const m of text.matchAll(pattern)) {
      const id = byName.get(m[1])!
      if (id === self || seen.has(id)) continue
      seen.add(id)
      if (m.index > at) out.push(text.slice(at, m.index))
      out.push({ text: m[0], id })
      at = m.index + m[0].length
    }
    if (at < text.length) out.push(text.slice(at))
    return out
  }
}
