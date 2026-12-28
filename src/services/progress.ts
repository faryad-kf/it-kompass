/** Pure rules that turn stored facts into learning states and recommendations. */
import type { Term, LearningPath, CategoryId } from '../types/content'
import type { CardRecord, LearningState, TermRecord } from '../types/progress'
import { DAY } from './fsrs'
import { shortForm } from './quiz'

export type Face = 'def' | 'rev' | 'abbr' | 'say'
export const cardId = (term: string, face: Face) => `t:${term}:${face}`
export const phraseCardId = (phrase: string) => `p:${phrase}:de`
export function parseCard(id: string): { kind: 't' | 'p'; ref: string; face: string } {
  const [kind, ref, face] = id.split(':')
  return { kind: kind as 't' | 'p', ref, face }
}

/** Card faces of a term in the order in which they are introduced. */
export const facesOf = (t: Term): Face[] => ['def', 'rev', ...(shortForm(t) ? ['abbr' as const] : []), 'say']
/** Both directions between term and meaning decide whether a term counts as learned. */
const CORE: Face[] = ['def', 'rev']
export const MASTERED_DAYS = 21

type Cards = ReadonlyMap<string, CardRecord>

/**
 * viewed    the entry was opened, nothing more
 * learning  it is in the flashcards or was asked in a quiz
 * learned   both core cards were last answered "good" or better
 * review    learned before, but a core card is due or the latest quiz answer was wrong
 * mastered  both core cards hold for 21 days or more, and at least two correct quiz answers
 */
export function stateOf(term: string, rec: TermRecord | undefined, cards: Cards, now: number): LearningState {
  const core = CORE.map(f => cards.get(cardId(term, f)))
  const answered = core.filter((c): c is CardRecord => !!c && c.reps > 0)
  if (answered.length < CORE.length) {
    if (core[0] || rec?.correct || rec?.wrong) return 'learning'
    return rec?.views ? 'viewed' : 'new'
  }
  const lastCard = Math.max(...answered.map(c => c.last ?? 0))
  const missed = rec?.lastAnswer && !rec.lastAnswer.ok && rec.lastAnswer.at > lastCard
  if (missed || answered.some(c => c.due <= now || (c.lastRating ?? 0) < 2)) return 'review'
  if (answered.some(c => (c.lastRating ?? 0) < 3)) return 'learning'
  if (answered.every(c => c.stability >= MASTERED_DAYS) && (rec?.correct ?? 0) >= 2) return 'mastered'
  return 'learned'
}
export const isKnown = (s: LearningState) => s === 'learned' || s === 'mastered' || s === 'review'

export const dueCards = (cards: Iterable<CardRecord>, now: number) =>
  [...cards].filter(c => c.due <= now).sort((a, b) => a.due - b.due)

/** Terms that go wrong noticeably often, worst first. */
export function weakTerms(recs: Iterable<TermRecord>, cards: Iterable<CardRecord>): string[] {
  const score = new Map<string, number>()
  for (const r of recs) {
    if (r.wrong) score.set(r.id, r.wrong - r.correct * 0.5 + (r.lastAnswer && !r.lastAnswer.ok ? 1 : 0))
  }
  for (const c of cards) {
    const p = parseCard(c.id)
    if (p.kind === 't' && c.lapses) score.set(p.ref, (score.get(p.ref) ?? 0) + c.lapses)
  }
  return [...score].filter(([, s]) => s > 0.5).sort((a, b) => b[1] - a[1]).map(([id]) => id)
}

/** Next unstarted terms: first along the active path, then by priority. */
export function nextTerms(path: LearningPath | undefined, all: readonly Term[], cards: Cards, n: number, category?: CategoryId): Term[] {
  const byId = new Map(all.map(t => [t.id, t]))
  const order = [
    ...(path?.stages.flatMap(s => s.terms) ?? []).map(id => byId.get(id)).filter((t): t is Term => !!t),
    ...[...all].sort((a, b) => a.priority - b.priority),
  ]
  const out: Term[] = []
  for (const t of order) {
    if (out.length >= n) break
    if (cards.has(cardId(t.id, 'def')) || out.includes(t) || (category && t.category !== category)) continue
    out.push(t)
  }
  return out
}

export function pathProgress(path: LearningPath, state: (id: string) => LearningState) {
  const ids = path.stages.flatMap(s => s.terms)
  return { total: ids.length, known: ids.filter(id => isKnown(state(id))).length, started: ids.filter(id => !['new', 'viewed'].includes(state(id))).length }
}

/** Stable daily choice that moves on by one each day. */
export const ofTheDay = <T,>(list: readonly T[], now: number): T | undefined => {
  if (!list.length) return undefined
  const d = new Date(now)
  return list[Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) % list.length)]
}
