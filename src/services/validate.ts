/** Checks all learning content. Runs before every build and in the tests. */
import type { AuthoredQuestion, Bi, Category, InterviewQuestion, LearningPath, Phrase, PromptExample, SampleAd, Scenario, Term } from '../types/content'
import { fold } from './text'

export interface Content {
  terms: Term[]; categories: Category[]; questions: AuthoredQuestion[]; phrases: Phrase[]; paths: LearningPath[]
  scenarios?: Scenario[]; prompts?: PromptExample[]; interviewQuestions?: InterviewQuestion[]; sampleAds?: SampleAd[]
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
  const { scenarios = [], prompts = [], interviewQuestions = [], sampleAds = [] } = c
  unique('case', scenarios); unique('prompt', prompts); unique('ad', sampleAds)
  // General interview questions share their address with terms
  unique('interview question', [...interviewQuestions, ...c.terms.filter(t => interviewQuestions.some(q => q.id === t.id))])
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
  const known = (w: string, list: string[]) => {
    if (!list.length) err(w, 'needs at least one term')
    list.forEach(id => { if (!ids.has(id)) err(w, `unknown term "${id}"`) })
  }
  const all = (w: string, name: string, list: Bi[] | undefined, min: number) => {
    if ((list?.length ?? 0) < min) err(w, `${name} needs at least ${min} entries`)
    list?.forEach((v, i) => bi(`${w}.${name}[${i}]`, v))
  }
  for (const x of scenarios) {
    const w = `case ${x.id}`
    if (!cats.has(x.area)) err(w, `unknown category "${x.area}"`)
    for (const k of ['title', 'problem', 'permissions', 'workNote', 'reply', 'verify'] as const) bi(`${w}.${k}`, x[k])
    if (x.alternative) bi(`${w}.alternative`, x.alternative)
    for (const k of ['known', 'ask', 'tools', 'causes'] as const) all(w, k, x[k], 2)
    all(w, 'escalate', x.escalate, 1)
    if (x.decisions.length < 2) err(w, 'needs two decisions')
    x.decisions.forEach((d, i) => { bi(`${w}.decisions[${i}]`, d.question); if (d.options.length < 3) err(w, `decision ${i + 1} needs at least three options`); d.options.forEach((o, n) => { bi(`${w}.decisions[${i}].options[${n}]`, o.text); bi(`${w}.decisions[${i}].options[${n}].feedback`, o.feedback) }) })
    if (x.steps.length < 3) err(w, 'needs at least three steps')
    x.steps.forEach((st, i) => { bi(`${w}.steps[${i}].action`, st.action); bi(`${w}.steps[${i}].why`, st.why) })
    known(w, x.terms)
  }
  for (const p of prompts) { const w = `prompt ${p.id}`; for (const k of ['title', 'use', 'prompt', 'check'] as const) bi(`${w}.${k}`, p[k]); known(w, p.terms) }
  for (const q of interviewQuestions) { const w = `interview question ${q.id}`; for (const k of ['question', 'short', 'detailed', 'evaluates', 'mistake'] as const) bi(`${w}.${k}`, q[k]); known(w, q.terms) }
  for (const a of sampleAds) { bi(`ad ${a.id}.title`, a.title); bi(`ad ${a.id}.text`, a.text) }
  for (const p of c.phrases) { bi(`phrase ${p.id}.text`, p.text); bi(`phrase ${p.id}.use`, p.use) }
  for (const p of c.paths) {
    bi(`path ${p.id}.title`, p.title); bi(`path ${p.id}.about`, p.about)
    if (p.next && !c.paths.some(x => x.id === p.next && x.id !== p.id)) err(`path ${p.id}`, `unknown next path "${p.next}"`)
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
