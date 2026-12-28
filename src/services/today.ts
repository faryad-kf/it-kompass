import { useMemo } from 'react'
import { paths, phrases, scenarios, terms, termById } from '../content'
import { useProgress, type State } from '../storage/store'
import { dayKey } from './fsrs'
import { collectionPath, dueCards, nextTerms, ofTheDay, recommendedPath } from './progress'
import type { LearningPath, Term } from '../types/content'

/** A learning path or a personal collection, by the id stored in the settings. */
export function findPath(s: State, id: string): LearningPath | undefined {
  const c = s.collections.find(x => `collection:${x.id}` === id)
  return c ? collectionPath({ ...c, terms: c.terms.filter(t => termById.has(t)) }) : paths.find(p => p.id === id)
}

/** The daily routine, derived from progress. Nothing about the plan itself is stored. */
export function planFor(s: State, now: number) {
  const day = s.days.get(dayKey(now))
  const path = findPath(s, s.settings.activePath) ?? paths[0]
  const startedToday = (day?.started ?? []).map(id => termById.get(id)).filter((t): t is Term => !!t)
  const open = nextTerms(path, terms, s.cards, 1000)
  const upcoming = open.slice(0, Math.max(0, s.settings.newPerDay - startedToday.length))
  const due = dueCards(s.cards.values(), now)
  const answered = (day?.correct ?? 0) + (day?.wrong ?? 0)
  const started = [...s.cards.keys()].filter(id => id.startsWith('t:') && id.endsWith(':def')).map(id => termById.get(id.split(':')[1])).filter((t): t is Term => !!t)
  const steps = {
    new: { done: upcoming.length === 0, count: startedToday.length, goal: startedToday.length + upcoming.length },
    review: { done: due.length === 0 && s.cards.size > 0, count: due.length },
    phrase: { done: !!day?.phrase },
    interview: { done: !!day?.interview },
    practice: { done: !!day?.practice },
    quiz: { done: answered >= 5, count: Math.min(answered, 5), goal: 5 },
  }
  // Practical case: beginner cases first, and none twice while others are open.
  const level = { beginner: 0, intermediate: 1, advanced: 2 }
  const cases = scenarios.filter(c => !s.practice.has(`case:${c.id}`)).sort((a, b) => level[a.level] - level[b.level])
  return {
    day, path, startedToday, upcoming, due, steps, started,
    /** All terms of the path are started: offer the next path instead of adding other terms. */
    pathDone: open.length === 0,
    nextPath: open.length === 0 ? recommendedPath(path, paths, s.cards) : undefined,
    phrase: ofTheDay(phrases, now)!,
    question: ofTheDay(started.length >= 5 ? started : path.stages.flatMap(x => x.terms).map(id => termById.get(id)!), now) ?? terms[0],
    case: cases[0] ?? ofTheDay(scenarios, now),
    allDone: Object.values(steps).every(x => x.done),
    anyDone: !!day && (day.started.length > 0 || day.reviews > 0 || answered > 0 || !!day.phrase || !!day.interview || !!day.practice),
  }
}
export function useToday() {
  const s = useProgress()
  return useMemo(() => planFor(s, Date.now()), [s])
}
