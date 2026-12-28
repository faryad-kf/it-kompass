export type Lang = 'de' | 'en' | 'both'
export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  id: 'settings'
  lang: Lang
  theme: Theme
  newPerDay: number
  reviewsPerDay: number
  /** Id of a learning path, or collection:<id> */
  activePath: string
}

/** What is known about one term. Its learning state is derived, never stored. */
export interface TermRecord {
  id: string
  firstSeen?: number
  lastSeen?: number
  views: number
  correct: number
  wrong: number
  lastAnswer?: { at: number; ok: boolean }
  bookmarked?: boolean
  note?: string
  /** Self-assessment in the interview trainer */
  interview?: { at: number; score: 1 | 2 | 3 }
}

export type Rating = 1 | 2 | 3 | 4 // again, hard, good, easy

export interface CardRecord {
  /** t:<termId>:<face> or p:<phraseId>:de */
  id: string
  due: number
  stability: number
  difficulty: number
  reps: number
  lapses: number
  last?: number
  lastRating?: Rating
}

export interface DayRecord {
  /** Local date, YYYY-MM-DD */
  id: string
  started: string[]
  reviews: number
  correct: number
  wrong: number
  phrase?: boolean
  interview?: boolean
  /** A practical case or lab exercise was solved */
  practice?: boolean
}

/** Result of a lab exercise (lab:<lab>:<exercise>) or a practical case (case:<id>) */
export interface PracticeRecord {
  id: string
  at: number
  /** Solved without a wrong decision at the latest attempt */
  clean: boolean
}

/** Personal study collection, for example from a job advertisement */
export interface Collection {
  id: string
  name: string
  created: number
  terms: string[]
}

export interface ProgressData {
  settings: Settings
  terms: TermRecord[]
  cards: CardRecord[]
  days: DayRecord[]
  practice: PracticeRecord[]
  collections: Collection[]
}

export type LearningState = 'new' | 'viewed' | 'learning' | 'learned' | 'review' | 'mastered'
