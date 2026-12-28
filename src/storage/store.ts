/** Learning progress in memory, saved to IndexedDB after every change. */
import { useSyncExternalStore } from 'react'
import type { CardRecord, Collection, DayRecord, LearningState, PracticeRecord, ProgressData, Rating, Settings, TermRecord } from '../types/progress'
import { termById } from '../content'
import { dayKey, newCard, review, startOfDay, DAY } from '../services/fsrs'
import { cardId, facesOf, parseCard, phraseCardId, stateOf, type Face } from '../services/progress'
import * as db from './db'
import { defaultSettings, emptyProgress } from './schema'

export interface State {
  settings: Settings
  terms: Map<string, TermRecord>
  cards: Map<string, CardRecord>
  days: Map<string, DayRecord>
  practice: Map<string, PracticeRecord>
  collections: Collection[]
  /** false if the browser refuses permanent storage */
  persistent: boolean
  saveFailed: boolean
}

const fromData = (d: ProgressData): Omit<State, 'persistent' | 'saveFailed'> => ({
  settings: d.settings,
  terms: new Map(d.terms.map(x => [x.id, x])),
  cards: new Map(d.cards.map(x => [x.id, x])),
  days: new Map(d.days.map(x => [x.id, x])),
  practice: new Map(d.practice.map(x => [x.id, x])),
  collections: d.collections,
})

let state: State = { ...fromData(emptyProgress()), persistent: true, saveFailed: false }
const listeners = new Set<() => void>()
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('it-kompass')

function set(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach(f => f())
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useProgress = () => useSyncExternalStore(subscribe, () => state)
export const getState = () => state

export async function init() {
  const data = await db.open()
  set({ ...fromData(data), persistent: db.isPersistent() })
  // Another tab changed something: take over its state.
  if (channel) channel.onmessage = async () => set(fromData(await db.read()))
}

function save(work: Promise<void>) {
  work.then(() => {
    if (state.saveFailed) set({ saveFailed: false })
    channel?.postMessage('changed')
  }, e => { console.error('IT-Kompass: saving failed', e); set({ saveFailed: true }) })
}

const today = () => dayKey(Date.now())
const dayOf = (id: string): DayRecord => state.days.get(id) ?? { id, started: [], reviews: 0, correct: 0, wrong: 0 }

function putTerm(id: string, change: (r: TermRecord) => TermRecord) {
  const rec = change(state.terms.get(id) ?? { id, views: 0, correct: 0, wrong: 0 })
  set({ terms: new Map(state.terms).set(id, rec) })
  save(db.put('terms', rec))
}
function putDay(change: (d: DayRecord) => DayRecord) {
  const rec = change(dayOf(today()))
  set({ days: new Map(state.days).set(rec.id, rec) })
  save(db.put('days', rec))
}
function putCards(...cards: CardRecord[]) {
  const map = new Map(state.cards)
  cards.forEach(c => map.set(c.id, c))
  set({ cards: map })
  save(db.put('cards', ...cards))
}

export function updateSettings(change: Partial<Settings>) {
  const settings = { ...state.settings, ...change }
  set({ settings })
  save(db.put('kv', settings))
}

export const markViewed = (id: string) => putTerm(id, r => {
  const now = Date.now()
  return { ...r, firstSeen: r.firstSeen ?? now, lastSeen: now, views: r.views + 1 }
})
export const toggleBookmark = (id: string) => putTerm(id, r => ({ ...r, bookmarked: !r.bookmarked }))
export const setNote = (id: string, note: string) => putTerm(id, r => ({ ...r, note: note.trim() ? note : undefined }))
export const rateInterview = (id: string, score: 1 | 2 | 3) => {
  putTerm(id, r => ({ ...r, interview: { at: Date.now(), score } }))
  putDay(d => ({ ...d, interview: true }))
}
export const markPhraseSeen = () => putDay(d => ({ ...d, phrase: true }))

/** Puts a term into the flashcards. Its first card is due at once. */
export function startTerm(id: string) {
  const first = cardId(id, 'def')
  if (state.cards.has(first)) return
  putCards(newCard(first, Date.now()))
  putDay(d => ({ ...d, started: [...d.started, id] }))
  // Ask the browser to protect the data from automatic clean-up.
  navigator.storage?.persist?.().catch(() => {})
}
export function startPhrase(id: string) {
  const c = phraseCardId(id)
  if (!state.cards.has(c)) putCards(newCard(c, Date.now()))
}

export function rateCard(id: string, rating: Rating) {
  const now = Date.now()
  const card = state.cards.get(id) ?? newCard(id, now)
  const next = [review(card, rating, now)]
  // Once a face is answered well, the next face of the term follows the day after.
  const { kind, ref, face } = parseCard(id)
  const term = kind === 't' ? termById.get(ref) : undefined
  if (term && rating >= 3) {
    const faces = facesOf(term)
    const following = faces[faces.indexOf(face as Face) + 1]
    if (following && !state.cards.has(cardId(ref, following))) next.push(newCard(cardId(ref, following), startOfDay(now) + DAY))
  }
  putCards(...next)
  putDay(d => ({ ...d, reviews: d.reviews + 1 }))
}

export function recordAnswer(termIds: string[], ok: boolean) {
  for (const id of termIds) putTerm(id, r => ({
    ...r, correct: r.correct + (ok ? 1 : 0), wrong: r.wrong + (ok ? 0 : 1), lastAnswer: { at: Date.now(), ok },
  }))
  putDay(d => ({ ...d, correct: d.correct + (ok ? 1 : 0), wrong: d.wrong + (ok ? 0 : 1) }))
}

export function recordPractice(id: string, clean: boolean) {
  const practice = new Map(state.practice).set(id, { id, at: Date.now(), clean })
  set({ practice })
  save(db.put('kv', { id: 'practice', list: [...practice.values()] } as { id: string }))
  if (!dayOf(today()).practice) putDay(d => ({ ...d, practice: true }))
}

function putCollections(collections: Collection[]) {
  set({ collections })
  save(db.put('kv', { id: 'collections', list: collections } as { id: string }))
}
/** Creates a collection and makes it the source of the daily new terms. */
export function createCollection(name: string, terms: string[]): Collection {
  const c = { id: Date.now().toString(36), name, created: Date.now(), terms }
  putCollections([c, ...state.collections])
  updateSettings({ activePath: `collection:${c.id}` })
  return c
}
/** The terms themselves and their flashcards stay. */
export function deleteCollection(id: string) {
  putCollections(state.collections.filter(c => c.id !== id))
  if (state.settings.activePath === `collection:${id}`) updateSettings({ activePath: defaultSettings.activePath })
}

export const toData = (): ProgressData => ({
  settings: state.settings, terms: [...state.terms.values()], cards: [...state.cards.values()], days: [...state.days.values()],
  practice: [...state.practice.values()], collections: state.collections,
})
export async function replaceProgress(data: ProgressData) {
  await db.replaceAll(data)
  set(fromData(data))
  channel?.postMessage('changed')
}
/** Clears progress but keeps language, theme and goals. */
export const resetProgress = () => replaceProgress({ ...emptyProgress(), settings: { ...defaultSettings, ...state.settings } })

export const learningState = (s: State, id: string, now = Date.now()): LearningState => stateOf(id, s.terms.get(id), s.cards, now)
