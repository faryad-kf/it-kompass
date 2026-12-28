/** Checks all learning content. Runs before every build and in the tests. */
import type { AuthoredQuestion, Bi, Category, LearningPath, Phrase, Term } from '../types/content'
import { fold } from './text'

export interface Content {
  terms: Term[]; categories: Category[]; questions: AuthoredQuestion[]; phrases: Phrase[]; paths: LearningPath[]
}
export interface Report { errors: string[]; warnings: string[] }

const REQUIRED = ['definition', 'explanation', 'who', 'why', 'encounter', 'example', 'spoken', 'jobAd'] as const

export function validate(c: Content): Report {
  const errors: string[] = [], warnings: string[] = []
  const err = (where: string, what: string) => errors.push(`${where}: ${what}`)
  const ids = new Set(c.terms.map(t => t.id))
  const cats = new Set(c.categories.map(x => x.id))

  const bi = (where: string, v: Bi | undefined) => {
    if (!Array.isArray(v) || v.length !== 2) return err(where, 'needs a German and an English text')
    v.forEach((s, i) => { if (typeof s !== 'string' || !s.trim()) err(where, `${i ? 'English' : 'German'} text is missing`) })
    if (v[0] === v[1] && v[0].split(' ').length > 4) err(where, 'German and English text are identical')
  }
  /** Any [string, string] pair anywhere inside a content object */
  const unique = (kind: string, list: { id: string }[]) => {
    const seen = new Set<string>()
    for (const x of list) {
      if (seen.has(x.id)) err(`${kind} ${x.id}`, 'duplicate id')
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id)) err(`${kind} ${x.id}`, 'id must be lower-case words joined by hyphens')
      seen.add(x.id)
    }
  }
  unique('term', c.terms); unique('category', c.categories); unique('question', c.questions)
  unique('phrase', c.phrases); unique('path', c.paths)
  c.categories.forEach(x => { bi(`category ${x.id}.name`, x.name); bi(`category ${x.id}.about`, x.about) })

  const names = new Map<string, string>()
  for (const t of c.terms) {
    const w = `term ${t.id}`
    if (!cats.has(t.category)) err(w, `unknown category "${t.category}"`)
    if (![1, 2, 3, 4].includes(t.priority)) err(w, 'priority must be 1 to 4')
    for (const k of REQUIRED) bi(`${w}.${k}`, t[k])
    if (t.wording) bi(`${w}.wording`, t.wording)
    if (t.statusNote) bi(`${w}.statusNote`, t.statusNote)
    if (t.misconception) bi(`${w}.misconception`, t.misconception)
    if (['renamed', 'legacy', 'retired'].includes(t.status ?? '') && !t.statusNote) err(w, `status "${t.status}" needs a statusNote`)
    if (t.abbr && !t.full) err(w, 'abbr needs the written-out form in "full"')
    if (t.uses.length < 2) err(w, 'needs at least two uses')
    t.uses.forEach((u, i) => bi(`${w}.uses[${i}]`, u))
    bi(`${w}.interview.question`, t.interview?.question); bi(`${w}.interview.answer`, t.interview?.answer)
    if (t.ticket) { bi(`${w}.ticket.title`, t.ticket.title); bi(`${w}.ticket.text`, t.ticket.text) }
    t.commands?.forEach(x => bi(`${w} command ${x.code}`, x.note))
    if (!/^\d{4}-\d\d-\d\d$/.test(t.reviewed)) err(w, 'reviewed must be a date (YYYY-MM-DD)')
    // The definition is a quiz question, so it must not give the answer away.
    for (const d of t.definition) for (const n of [t.name, t.full]) {
      if (n && fold(d).includes(fold(n))) err(w, `definition contains the name "${n}"`)
    }
    for (const [kind, list] of [['related', t.related], ['prerequisites', t.prerequisites ?? []]] as const) {
      if (new Set(list).size !== list.length) err(w, `${kind} has duplicates`)
      for (const id of list) {
        if (id === t.id) err(w, `${kind} refers to itself`)
        else if (!ids.has(id)) err(w, `${kind} refers to unknown term "${id}"`)
      }
    }
    if (!t.related.length) err(w, 'needs at least one related term')
    for (const r of t.resources ?? []) {
      let ok = false
      try { ok = new URL(r.url).protocol === 'https:' } catch { /* reported below */ }
      if (!ok || !r.label) err(w, `invalid link "${r.url}"`)
    }
    if (!t.resources?.length) warnings.push(`${w}: no checked external link yet`)
    for (const n of new Set([t.name, ...(t.aliases ?? [])].map(fold))) {
      const other = names.get(n)
      if (other && other !== t.id) err(w, `name or alias "${n}" is already used by "${other}"`)
      names.set(n, t.id)
    }
  }

  // circular prerequisites
  const state = new Map<string, 1 | 2>()
  const byId = new Map(c.terms.map(t => [t.id, t]))
  const visit = (id: string, trail: string[]) => {
    if (state.get(id) === 2) return
    if (state.get(id) === 1) return err(`term ${id}`, `circular prerequisites: ${[...trail, id].join(' > ')}`)
    state.set(id, 1)
    byId.get(id)?.prerequisites?.forEach(p => visit(p, [...trail, id]))
    state.set(id, 2)
  }
  c.terms.forEach(t => visit(t.id, []))

  for (const q of c.questions) {
    const w = `question ${q.id}`
    bi(`${w}.question`, q.question); bi(`${w}.explanation`, q.explanation)
    if (!q.terms.length) err(w, 'needs at least one term')
    q.terms.forEach(id => { if (!ids.has(id)) err(w, `unknown term "${id}"`) })
    if (q.kind === 'fill') { if (!q.accepted.length) err(w, 'has no accepted answer') }
    else if (q.kind === 'truefalse') { if (typeof q.answer !== 'boolean') err(w, 'has no answer') }
    else {
      if (q.options.length < 3) err(w, 'needs at least three options')
      q.options.forEach((o, i) => {
        bi(`${w}.options[${i}]`, o.text)
        if (i === 0 && o.why) err(w, 'the first option is the correct one and must not have a "why"')
        if (i > 0) bi(`${w}.options[${i}].why`, o.why)
      })
      if (new Set(q.options.map(o => o.text[0])).size !== q.options.length) err(w, 'has identical options')
    }
  }
  for (const p of c.phrases) { bi(`phrase ${p.id}.text`, p.text); bi(`phrase ${p.id}.use`, p.use) }
  for (const p of c.paths) {
    bi(`path ${p.id}.title`, p.title); bi(`path ${p.id}.about`, p.about)
    const seen = new Set<string>()
    for (const s of p.stages) {
      bi(`path ${p.id} stage`, s.title); bi(`path ${p.id} stage goal`, s.goal)
      for (const id of s.terms) {
        if (!ids.has(id)) err(`path ${p.id}`, `unknown term "${id}"`)
        if (seen.has(id)) err(`path ${p.id}`, `term "${id}" appears twice`)
        // a prerequisite that belongs to the path has to come first
        for (const pre of byId.get(id)?.prerequisites ?? []) {
          if (p.stages.some(x => x.terms.includes(pre)) && !seen.has(pre)) err(`path ${p.id}`, `"${id}" comes before its prerequisite "${pre}"`)
        }
        seen.add(id)
      }
    }
  }
  return { errors, warnings }
}
