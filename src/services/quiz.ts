/** Builds quizzes from written questions and from dictionary entries. */
import type { AuthoredQuestion, Bi, Term } from '../types/content'
import { fold, shuffle } from './text'

export interface Choice { text: Bi; why?: Bi; correct: boolean; termId?: string }
export type QuizItem =
  | { type: 'choice'; id: string; terms: string[]; prompt: Bi; quote?: Bi; choices: Choice[]; explanation: Bi }
  | { type: 'fill'; id: string; terms: string[]; prompt: Bi; accepted: string[]; explanation: Bi }
  | { type: 'match'; id: string; terms: string[]; prompt: Bi; pairs: { id: string; left: Bi; right: Bi }[]; right: string[] }

const same = (s: string): Bi => [s, s]
export const label = (t: Term): Bi => [t.name, t.nameEn ?? t.name]

/** Wrong answers from the same category first, because they are the most instructive. */
function others(t: Term, all: readonly Term[], n: number): Term[] {
  const rest = all.filter(x => x.id !== t.id)
  return [...shuffle(rest.filter(x => x.category === t.category)), ...shuffle(rest.filter(x => x.category !== t.category))].slice(0, n)
}

export function fromAuthored(q: AuthoredQuestion): QuizItem {
  if (q.kind === 'fill') return { type: 'fill', id: q.id, terms: q.terms, prompt: q.question, accepted: q.accepted, explanation: q.explanation }
  if (q.kind === 'truefalse') return {
    type: 'choice', id: q.id, terms: q.terms, prompt: ['Richtig oder falsch?', 'True or false?'], quote: q.question, explanation: q.explanation,
    choices: [{ text: ['Richtig', 'True'], correct: q.answer }, { text: ['Falsch', 'False'], correct: !q.answer }],
  }
  return {
    type: 'choice', id: q.id, terms: q.terms, prompt: q.question, explanation: q.explanation,
    choices: shuffle(q.options.map((o, i) => ({ text: o.text, why: o.why, correct: i === 0 }))),
  }
}

export function definitionToTerm(t: Term, all: readonly Term[]): QuizItem {
  return {
    type: 'choice', id: `gen-term-${t.id}`, terms: [t.id], prompt: ['Welcher Begriff ist gemeint?', 'Which term is meant?'], quote: t.definition,
    explanation: t.explanation,
    choices: shuffle([{ text: label(t), correct: true, termId: t.id }, ...others(t, all, 3).map(x => ({ text: label(x), correct: false, termId: x.id, why: x.definition }))]),
  }
}
export function termToDefinition(t: Term, all: readonly Term[]): QuizItem {
  return {
    type: 'choice', id: `gen-def-${t.id}`, terms: [t.id], prompt: [`Was beschreibt „${t.name}“?`, `What describes "${label(t)[1]}"?`],
    explanation: t.example,
    choices: shuffle([{ text: t.definition, correct: true }, ...others(t, all, 3).map(x => ({
      text: x.definition, correct: false, why: [`Das ist: ${x.name}.`, `That is: ${label(x)[1]}.`] as const,
    }))]),
  }
}
/** The short form that `full` spells out, if there is one. */
export const shortForm = (t: Term) => t.full ? t.abbr ?? (t.name.length <= 5 ? t.name : null) : null

export function abbreviation(t: Term, all: readonly Term[]): QuizItem | null {
  const short = shortForm(t)
  if (!short) return null
  const wrong = shuffle(all.filter(x => x.id !== t.id && shortForm(x))).slice(0, 3)
  if (wrong.length < 3) return null
  return {
    type: 'choice', id: `gen-abbr-${t.id}`, terms: [t.id], prompt: [`Wofür steht ${short}?`, `What does ${short} stand for?`], explanation: t.definition,
    choices: shuffle([{ text: same(t.full!), correct: true }, ...wrong.map(x => ({ text: same(x.full!), correct: false, why: [`Das ist ${shortForm(x)}.`, `That is ${shortForm(x)}.`] as const }))]),
  }
}
export function matching(four: readonly Term[]): QuizItem {
  return {
    type: 'match', id: `gen-match-${four.map(t => t.id).join('-')}`, terms: four.map(t => t.id),
    prompt: ['Ordnen Sie die Begriffe den Beschreibungen zu.', 'Match the terms with their descriptions.'],
    pairs: four.map(t => ({ id: t.id, left: label(t), right: t.definition })), right: shuffle(four.map(t => t.id)),
  }
}

export type QuizMode = 'mixed' | 'abbreviations' | 'scenarios'

/** `pool` are the terms to ask about, most important first. */
export function buildQuiz(pool: readonly Term[], all: readonly Term[], written: readonly AuthoredQuestion[], size: number, mode: QuizMode = 'mixed'): QuizItem[] {
  const ids = new Set(pool.map(t => t.id))
  const fitting = shuffle(written.filter(q => q.terms.some(id => ids.has(id))))
  if (mode === 'scenarios') return fitting.filter(q => q.kind === 'scenario').slice(0, size).map(fromAuthored)
  if (mode === 'abbreviations') return shuffle(pool).map(t => abbreviation(t, all)).filter((q): q is QuizItem => !!q).slice(0, size)
  const items = fitting.slice(0, Math.ceil(size / 2)).map(fromAuthored)
  const asked = new Set(items.flatMap(q => q.terms))
  const rest = shuffle(pool.filter(t => !asked.has(t.id)))
  if (size >= 8 && rest.length >= 4) items.push(matching(rest.splice(0, 4)))
  for (const [i, t] of [...rest, ...shuffle(pool)].entries()) {
    if (items.length >= size) break
    const q = i % 3 === 0 ? abbreviation(t, all) ?? definitionToTerm(t, all) : i % 3 === 1 ? termToDefinition(t, all) : definitionToTerm(t, all)
    if (!items.some(x => x.id === q.id)) items.push(q)
  }
  return shuffle(items)
}

export const checkFill = (accepted: readonly string[], input: string) => {
  const norm = (s: string) => fold(s).replace(/[\s"'„“]+/g, '')
  return accepted.some(a => norm(a) === norm(input))
}
