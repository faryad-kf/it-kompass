/** Pure rules that turn stored facts into learning states and recommendations. */
import type { Term, LearningPath } from '../types/content'
import type { CardRecord, Collection, LearningState, TermRecord } from '../types/progress'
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

const isStarted = (id: string, cards: Cards) => cards.has(cardId(id, 'def'))

/** Next unstarted terms of a path, in its order. Nothing is added after its last term. */
export function nextTerms(path: LearningPath, all: readonly Term[], cards: Cards, n: number): Term[] {
  const byId = new Map(all.map(t => [t.id, t]))
  return path.stages.flatMap(s => s.terms).map(id => byId.get(id)).filter((t): t is Term => !!t && !isStarted(t.id, cards)).slice(0, n)
}

/** Terms that belong to no started path yet, most important first. Used only when asked for. */
export const openTerms = (all: readonly Term[], cards: Cards, n: number): Term[] =>
  all.filter(t => !isStarted(t.id, cards)).sort((a, b) => a.priority - b.priority).slice(0, n)

export function pathProgress(path: LearningPath, state: (id: string) => LearningState) {
  const ids = path.stages.flatMap(s => s.terms), states = ids.map(state)
  const known = states.filter(isKnown).length, started = states.filter(s => s !== 'new' && s !== 'viewed').length
  return { total: ids.length, known, started, /** every term is learned */ complete: ids.length > 0 && known === ids.length }
}

/** The path to suggest once all terms of the current one are started. */
export function recommendedPath(current: LearningPath, paths: readonly LearningPath[], cards: Cards): LearningPath | undefined {
  const open = (p: LearningPath) => p.id !== current.id && p.stages.some(s => s.terms.some(id => !isStarted(id, cards)))
  const next = paths.find(p => p.id === current.next)
  return next && open(next) ? next : paths.find(open)
}

/** A study collection behaves like a path with a single stage. */
export const collectionPath = (c: Collection): LearningPath => ({
  id: `collection:${c.id}`, title: [c.name, c.name], days: Math.max(1, Math.ceil(c.terms.length / 5)),
  about: ['Persönliche Lernsammlung', 'Personal study collection'],
  stages: [{ title: ['Begriffe der Sammlung', 'Terms in the collection'], goal: ['Sie verstehen die Begriffe aus dieser Sammlung.', 'You understand the terms in this collection.'], terms: c.terms }],
})

/** Stable daily choice that moves on by one each day. */
export const ofTheDay = <T,>(list: readonly T[], now: number): T | undefined => {
  if (!list.length) return undefined
  const d = new Date(now)
  return list[Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) % list.length)]
}
