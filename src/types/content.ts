/** Every learner-facing text exists in both languages: [Deutsch, English]. */
export type Bi = readonly [de: string, en: string]

export type CategoryId =
  | 'support' | 'itsm' | 'platforms' | 'windows' | 'directory'
  | 'm365' | 'cloud' | 'network' | 'security' | 'infrastructure'
  | 'linux' | 'virtualisation' | 'monitoring' | 'storage'
  | 'tools' | 'devops' | 'applications' | 'ai' | 'jobs'

export interface Category {
  id: CategoryId
  name: Bi
  about: Bi
}

export type Level = 'beginner' | 'intermediate' | 'advanced'
/** 1 essential, 2 important, 3 intermediate, 4 advanced awareness */
export type Priority = 1 | 2 | 3 | 4
export type ProductStatus = 'current' | 'renamed' | 'legacy' | 'retired'

export interface Resource {
  label: string
  url: string
  /** language of the linked page */
  lang: 'de' | 'en'
}

export interface Term {
  /** Permanent. Learning progress is stored under this id, so never change it. */
  id: string
  name: string
  /** English name, if the German one differs */
  nameEn?: string
  /** Abbreviation in use, if the name itself is not the abbreviation */
  abbr?: string
  /** Written-out form of the abbreviation */
  full?: string
  /** Usual German and English wording, where they differ from the name */
  wording?: Bi
  /** Extra names for search and automatic linking */
  aliases?: string[]
  /** Set false if the name is too common a word to be linked inside texts */
  autolink?: false
  category: CategoryId
  level: Level
  priority: Priority
  vendor?: string
  status?: ProductStatus
  /** Explains a rename, retirement or change of version */
  statusNote?: Bi

  /** One phrase that does not contain the name itself (used in cards and quizzes) */
  definition: Bi
  explanation: Bi
  uses: Bi[]
  who: Bi
  why: Bi
  /** Where an IT support employee meets it */
  encounter: Bi
  example: Bi
  ticket?: { title: Bi; text: Bi }
  /** A sentence heard in the IT department */
  spoken: Bi
  /** A typical sentence from a job advertisement */
  jobAd: Bi
  interview: { question: Bi; answer: Bi }
  misconception?: Bi
  commands?: { code: string; note: Bi }[]
  related: string[]
  prerequisites?: string[]
  resources?: Resource[]
  /** ISO date of the last factual review */
  reviewed: string
}

interface QuestionBase {
  id: string
  /** Terms credited with the answer */
  terms: string[]
  question: Bi
  explanation: Bi
}
export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice' | 'scenario'
  /** First option is the correct one; the app shuffles. `why` explains a wrong option. */
  options: { text: Bi; why?: Bi }[]
}
export interface TrueFalseQuestion extends QuestionBase {
  kind: 'truefalse'
  answer: boolean
}
export interface FillQuestion extends QuestionBase {
  kind: 'fill'
  /** Accepted spellings, compared without case and spacing */
  accepted: string[]
}
export type AuthoredQuestion = ChoiceQuestion | TrueFalseQuestion | FillQuestion

export type Situation =
  | 'phone' | 'diagnosis' | 'ticket' | 'escalation' | 'maintenance'
  | 'resolution' | 'team' | 'email' | 'approval' | 'explain' | 'handover' | 'interview'

export interface Phrase {
  id: string
  situation: Situation
  /** Sie: customers and formal contact. du: colleagues. neutral: written notes and both. */
  register: 'Sie' | 'du' | 'neutral'
  text: Bi
  /** When this sentence is used */
  use: Bi
}

export interface LearningPath {
  id: string
  title: Bi
  about: Bi
  days: number
  /** Path recommended after this one */
  next?: string
  stages: { title: Bi; goal: Bi; terms: string[] }[]
}

/** A complete support case, worked through step by step. */
export interface Scenario {
  id: string
  title: Bi
  area: CategoryId
  level: Level
  /** What the user or the system reports */
  problem: Bi
  /** What the technician can already see */
  known: Bi[]
  ask: Bi[]
  tools: Bi[]
  causes: Bi[]
  /** Two decisions. The first option is the best one; every option gets feedback. */
  decisions: { question: Bi; options: { text: Bi; feedback: Bi }[] }[]
  steps: { action: Bi; why: Bi }[]
  /** Another acceptable way */
  alternative?: Bi
  permissions: Bi
  escalate: Bi[]
  workNote: Bi
  reply: Bi
  verify: Bi
  terms: string[]
}

export interface PromptExample {
  id: string
  title: Bi
  /** When this prompt helps */
  use: Bi
  /** Placeholders stand in [square brackets] */
  prompt: Bi
  /** What a person has to check in the answer */
  check: Bi
  terms: string[]
}

export type InterviewGroup = 'motivation' | 'customer' | 'behaviour' | 'troubleshooting'
/** Interview question that does not belong to a single term */
export interface InterviewQuestion {
  id: string
  group: InterviewGroup
  question: Bi
  short: Bi
  detailed: Bi
  /** What the interviewer wants to find out */
  evaluates: Bi
  mistake: Bi
  terms: string[]
}

export interface SampleAd {
  id: string
  title: Bi
  text: Bi
}
