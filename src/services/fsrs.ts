/**
 * Spaced repetition: FSRS-5 with its published default weights and 90 % target
 * retention. Reference: github.com/open-spaced-repetition (algorithm wiki).
 */
import type { CardRecord, Rating } from '../types/progress'

const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
  1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621]
const DECAY = -0.5
const FACTOR = 19 / 81
export const DAY = 86_400_000
export const RELEARN = 10 * 60_000
const MAX_DAYS = 365

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const initialDifficulty = (g: number) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10)

/** Probability of recall after `days` with the given stability. */
export const retrievability = (days: number, stability: number) =>
  Math.pow(1 + (FACTOR * days) / stability, DECAY)

export const newCard = (id: string, due: number): CardRecord =>
  ({ id, due, stability: 0, difficulty: 0, reps: 0, lapses: 0 })

export function review(card: CardRecord, rating: Rating, now: number): CardRecord {
  let s: number, d: number
  if (card.reps === 0 || !card.last) {
    s = W[rating - 1]
    d = initialDifficulty(rating)
  } else {
    const days = (now - card.last) / DAY
    const r = retrievability(days, card.stability)
    const S = card.stability, D = card.difficulty
    if (days < 1) {
      s = S * Math.exp(W[17] * (rating - 3 + W[18]))
    } else if (rating === 1) {
      s = Math.min(S, W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)))
    } else {
      const grow = Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1)
      s = S * (1 + grow * (rating === 2 ? W[15] : 1) * (rating === 4 ? W[16] : 1))
    }
    const moved = D - W[6] * (rating - 3) * ((10 - D) / 9)
    d = clamp(W[7] * initialDifficulty(4) + (1 - W[7]) * moved, 1, 10)
  }
  s = clamp(s, 0.1, 36500)
  return {
    ...card,
    stability: s,
    difficulty: d,
    reps: card.reps + 1,
    lapses: card.lapses + (rating === 1 && card.reps > 0 ? 1 : 0),
    last: now,
    lastRating: rating,
    // At 90 % retention the interval in days equals the stability.
    due: rating === 1 ? now + RELEARN : startOfDay(now) + clamp(Math.round(s), 1, MAX_DAYS) * DAY,
  }
}

export function startOfDay(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
export function dayKey(t: number) {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
