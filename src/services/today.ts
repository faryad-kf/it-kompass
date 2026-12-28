import { useMemo } from 'react'
import { paths, phrases, terms, termById } from '../content'
import { useProgress, type State } from '../storage/store'
import { dayKey } from './fsrs'
import { dueCards, nextTerms, ofTheDay } from './progress'
import type { Term } from '../types/content'

/** The daily routine, derived from progress. Nothing about the plan itself is stored. */
export function planFor(s: State, now: number) {
  const day = s.days.get(dayKey(now))
  const path = paths.find(p => p.id === s.settings.activePath) ?? paths[0]
  const startedToday = (day?.started ?? []).map(id => termById.get(id)).filter((t): t is Term => !!t)
  const upcoming = nextTerms(path, terms, s.cards, Math.max(0, s.settings.newPerDay - startedToday.length))
  const due = dueCards(s.cards.values(), now)
  const answered = (day?.correct ?? 0) + (day?.wrong ?? 0)
  const started = [...s.cards.keys()].filter(id => id.startsWith('t:') && id.endsWith(':def')).map(id => termById.get(id.split(':')[1])).filter((t): t is Term => !!t)
  const steps = {
    new: { done: upcoming.length === 0, count: startedToday.length, goal: startedToday.length + upcoming.length },
    review: { done: due.length === 0 && s.cards.size > 0, count: due.length },
    phrase: { done: !!day?.phrase },
    interview: { done: !!day?.interview },
    quiz: { done: answered >= 5, count: Math.min(answered, 5), goal: 5 },
  }
  return {
    day, path, startedToday, upcoming, due, steps, started,
    phrase: ofTheDay(phrases, now)!,
    question: ofTheDay(started.length >= 5 ? started : path.stages.flatMap(x => x.terms).map(id => termById.get(id)!), now)!,
    allDone: Object.values(steps).every(x => x.done),
    anyDone: !!day && (day.started.length > 0 || day.reviews > 0 || answered > 0 || !!day.phrase || !!day.interview),
  }
}
export function useToday() {
  const s = useProgress()
  return useMemo(() => planFor(s, Date.now()), [s])
}
