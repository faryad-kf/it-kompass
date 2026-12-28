/**
 * Decides for each technology in a job advertisement whether the text calls it mandatory or
 * preferred. Works sentence by sentence with a short list of usual wordings and simple rules.
 * What cannot be assigned safely stays undefined: no label is better than a wrong one.
 */
export type Need = 'required' | 'optional'
export interface Span { at: number; end: number }
interface Marker extends Span { kind: Need | 'neutral'; ahead: boolean }

const word = (body: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})(?![\\p{L}\\p{N}])`, 'giu')
const MUST = '(?:zwingend |unbedingt |absolut |strictly |absolutely )?(?:erforderlich|notwendig|nötig|voraussetzung|vorausgesetzt|verpflichtend|pflicht|required|mandatory|necessary|essential|(?:a |ein )?must|(?:ein )?muss|a requirement|(?:a )?prerequisite)'
const WORDINGS: [Marker['kind'], RegExp][] = [
  // "not required" says neither mandatory nor preferred
  ['neutral', word(`(?:nicht|kein|keine|not|no) ${MUST}`)],
  ['optional', word('(?:von |ein )(?:großem |klarer |klarem )?vorteil(?! (?:für|bei|for))|vorteilhaft|w(?:ü|ue)nschenswert(?:e|er|es)?|gern gesehen|gerne? auch|idealerweise|im idealfall|bestenfalls|ein (?:großes |klares )?plus|(?:ein )?pluspunkt|kann(?=\\s*:)|nice[ -]to[ -]haves?|a (?:big |strong |definite )?plus|a bonus|an? (?:added |clear |distinct )?advantage|advantageous|beneficial|desirable|desired|(?:strongly |highly )?preferred|preferably|ideally|optional')],
  ['required', word('(?:zwingend|unbedingt|absolut) (?:erforderlich|notwendig|nötig|vorausgesetzt)|zwingend|unbedingt|erforderlich|notwendig|voraussetzung(?:en)?|vorausgesetzt|voraus|verpflichtend|pflicht|unverzichtbar|unerlässlich|ein muss|muss(?=\\s*:)|(?:strictly |absolutely )?required|requirements?|mandatory|essential|necessary|must[ -]haves?|a must|(?:a )?prerequisites?|we require|you need')],
]
/** These always speak about what follows them */
const AHEAD = /^(idealerweise|im idealfall|bestenfalls|gerne? auch|ideally|preferably|we require|you need|must[ -]have)$/i
const CLAUSE_START = /(?:^|[,;:(•●▪◦‣]|(?<!\p{L})(?:und|aber|jedoch|sowie|and|but|while))[\s*+–-]*(?:(?:es|ist|sind|wäre|wären|auch|ebenfalls|besonders|sehr|außerdem|it|is|are|would|be|also|you)\s+)*$/iu
const JOINED = /^[\s,(]*(?:ist |is )?(?:aber|jedoch|sondern|but|und|and)\s+(?:(?:auch|sehr|ist|wäre|sind|wären|is|are|would|be|also)\s+)*$/i

const PRONOUN = /(?<!\p{L})(?:Sie|Wir|Du|du|wir|You|you|We|we)(?!\p{L})/u
/** "Erfahrung mit A und B ist": one thing, although two technologies are named */
const MASS = /erfahrung|kenntnis|wissen|umgang|verständnis|know-how|experience|knowledge|familiarity|understanding/i
const SINGULAR = /(?<!\p{L})(?:ist|wäre|is|was)(?!\p{L})/iu
const CONJUNCTION = /(?<!\p{L})(?:und|oder|sowie|bzw\.?|and|or)(?!\p{L})|[&/()+]/iu
const FILLER = new Set('und oder sowie bzw bzw. auch and or as well mit in im von vom der die das den dem des zu zum zur für auf bei aus erste ersten gute guten sehr fundierte solide with of the a an on for basic good solid first some strong initial experience knowledge skills familiarity understanding systems environments tools administration'.split(' '))

/** What stands between two technologies: part of the same list, or something else? */
function link(between: string): 'and' | 'comma' | 'near' | 'stop' {
  const s = between.replace(/^(?:-\p{L}+)+/u, '')
  // "Monitoring (for example Checkmk)": the example belongs to the word before it
  if (/^\s*\([^()]*$/.test(s)) return 'near'
  if (PRONOUN.test(s) || /(?<!\p{L})mit\s*(?:,|und|and)/iu.test(s)) return 'stop'
  for (const w of s.split(/[\s,;/&()+–-]+/).filter(Boolean)) if (!FILLER.has(w.toLowerCase()) && !/^[\p{Lu}\d]/u.test(w)) return 'stop'
  return CONJUNCTION.test(s) ? 'and' : /[,;–]|\s-\s/.test(s) ? 'comma' : 'near'
}

function markersIn(text: string, from: number, to: number): Marker[] {
  const all: Marker[] = []
  for (const [kind, re] of WORDINGS) for (const m of text.slice(from, to).matchAll(re)) all.push({ kind, at: from + m.index, end: from + m.index + m[0].length, ahead: AHEAD.test(m[0]) && !/^\s*\)/.test(text.slice(from + m.index + m[0].length)) })
  // "if necessary" is no requirement
  const real = all.filter(m => !/(?<!\p{L})(?:falls|wenn|sofern|soweit|as|if|where|when) $/iu.test(text.slice(from, m.at)))
  real.sort((a, b) => a.at - b.at || b.end - a.end)
  return real.filter((m, i) => !real.slice(0, i).some(x => x.end > m.at && x.end >= m.end))
}

/** The only need a heading or a remark expresses, if it is clear */
function needOf(text: string, from: number, to: number): Need | undefined {
  const kinds = new Set(markersIn(text, from, to).map(m => m.kind))
  return kinds.size === 1 && !kinds.has('neutral') ? [...kinds][0] as Need : undefined
}

function sentence(text: string, from: number, to: number, terms: Span[], section: Need | undefined, result: Map<Span, Need | undefined>) {
  const inside = (a: number, b: number) => terms.filter(t => t.at >= a && t.end <= b)
  const markers: Marker[] = []
  for (const m of markersIn(text, from, to)) {
    const last = markers.at(-1)
    // "not required, but an advantage" is one statement
    if (last && !inside(last.end, m.at).length && (last.kind === m.kind ? /^[\s,(]*$/.test(text.slice(last.end, m.at)) : (last.kind === 'neutral' || m.kind === 'neutral') && JOINED.test(text.slice(last.end, m.at)))) {
      last.end = m.end
      if (last.kind === 'neutral') last.kind = m.kind
    } else markers.push({ ...m })
  }
  const other = markers.some(m => m.kind !== 'optional') ? undefined : section
  terms.forEach(t => result.set(t, markers.length ? other : section))

  const regions = markers.map((m, i) => {
    const start = markers[i - 1]?.end ?? from
    let stop = markers[i + 1]?.at ?? to
    const lead = text.slice(start, m.at)
    if (lead.lastIndexOf('(') > lead.lastIndexOf(')')) { const close = text.indexOf(')', m.end); if (close >= 0) stop = Math.min(stop, close) }
    const before = inside(start, m.at), after = inside(m.end, stop)
    if (!m.ahead) m.ahead = after.length > 0 && CLAUSE_START.test(lead) && !/^\s*\)/.test(text.slice(m.end))
    return { m, start, stop, before, after }
  })
  const give = (list: Span[], kind: Marker['kind']) => list.forEach(t => result.set(t, kind === 'neutral' ? undefined : kind))

  /** Technologies after the wording: "Ideally Linux and Docker" */
  const forward = (r: typeof regions[number], list: Span[], stop: number) => {
    if (!list.length) return
    const links = list.map((t, i) => link(text.slice(i ? list[i - 1].end : r.m.end, t.at)))
    const lead = text.slice(r.m.end, list[0].at)
    // any words may stand before the first one ("... if you know Linux")
    if (links[0] === 'stop') links[0] = /,(?!.*(?:wenn|falls|dass|if|that)(?!\p{L}))/su.test(lead) && !lead.includes(':') ? 'comma' : 'near'
    const cut = links.indexOf('stop'), chain = cut < 0 ? links : links.slice(0, cut)
    const complete = lead.includes(':') || (cut < 0 && link(text.slice(list.at(-1)!.end, stop).replace(/[.!?;,)\s]+$/, '')) !== 'stop')
    const safe = complete ? chain.length : (() => { const c = chain.findIndex((l, i) => l === 'comma' && !chain.slice(i).includes('and')); return c < 0 ? chain.length : c })()
    give(list.slice(0, safe), r.m.kind)
  }
  /** Technologies before the wording: "Linux and Docker are a plus" */
  const backward = (r: typeof regions[number], list: Span[], bounded: boolean) => {
    if (!list.length) return
    const last = list.at(-1)!, gap = text.slice(last.end, r.m.at).replace(/^(?:-\p{L}+)+/u, '').replace(/\([^()]*\)/g, '').replace(/^\s*\)/, '')
    if (/^\s*\($/.test(gap.trimEnd())) return give([last], r.m.kind)
    const lead = text.slice(r.start, list[0].at), subject = PRONOUN.test(lead), one = SINGULAR.test(gap) && (subject || !MASS.test(lead))
    const tail = gap.replace(/[\s,–-]+$/, ''), comma = tail.lastIndexOf(','), joined = CONJUNCTION.test(tail.slice(comma + 1))
    // "Windows, a driving licence is a plus" says nothing about Windows
    if ((comma >= 0 && !joined) || (joined && one) || (joined && PRONOUN.test(tail))) return
    let seen = joined, i = list.length - 1
    for (; i > 0; i--) {
      const between = text.slice(list[i - 1].end, list[i].at), l = link(between)
      if (l === 'stop' || (l === 'comma' && (subject || (!seen && !bounded)))) break
      if (l === 'and') { if (one && /(?<!\p{L})(?:und|and)(?!\p{L})/iu.test(between)) break; seen = true }
    }
    give(list.slice(i), r.m.kind)
  }

  regions.forEach((r, i) => {
    const next = regions[i + 1], prev = regions[i - 1]
    if (r.m.ahead) {
      if (!next || next.m.ahead) return forward(r, r.after, r.stop)
      // "Required are A and B, C is a plus": both wordings claim the same stretch, so find the border
      const list = r.after
      if (list.length < 2) return
      const gaps = list.slice(1).map((t, n) => text.slice(list[n].end, t.at))
      const strong = gaps.findLastIndex(g => /(?<!\p{L})(?:aber|jedoch|während|but|while|whereas)(?!\p{L})/iu.test(g)), commas = gaps.flatMap((g, n) => g.includes(',') ? [n] : [])
      const border = strong >= 0 ? strong : commas.at(-1) ?? gaps.length - 1
      const front = list.slice(0, border + 1), back = list.slice(border + 1)
      forward(r, strong >= 0 || commas.length === 1 || (commas.length > 1 && back.length === 1) ? front : front.slice(0, 1), list[border + 1].at)
      backward(next, back, true)
    } else if (!prev?.m.ahead) backward(r, r.before, !!prev && !PRONOUN.test(text.slice(r.start, r.m.at)))
  })
}

const BULLET = /^\s*(?:[-*•●▪◦‣·–+]|\d+[.)])\s/u
/** A full stop that does not end a sentence */
const ABBREVIATION = /(?:^|[\s(])(?:\p{L}|bzw|inkl|ca|ggf|evtl|mind|sog|nr|std|e\.g|i\.e|z\.b|d\.h|u\.a|incl|approx|vs)$/iu

/** `terms` are the places of the technologies, in order. The answer has the same order. */
export function classify(text: string, terms: readonly Span[]): (Need | undefined)[] {
  const result = new Map<Span, Need | undefined>()
  const lines: Span[] = []
  for (let at = 0; at <= text.length;) { const n = text.indexOf('\n', at), end = n < 0 ? text.length : n; lines.push({ at, end }); at = end + 1 }

  let section: Need | undefined, filled = false, open: Span | null = null
  const blocks: (Span & { section?: Need })[] = []
  lines.forEach((l, i) => {
    const raw = text.slice(l.at, l.end), plain = raw.trim()
    if (!plain) { if (filled) section = undefined; open = null; return }
    // a sentence that was only wrapped goes on in lower case
    if (open && /^\s*\p{Ll}/u.test(raw)) { open.end = l.end; if (/[.!?:;]$/.test(plain)) open = null; return }
    const has = terms.some(t => t.at >= l.at && t.end <= l.end), more = lines.slice(i + 1).some(x => text.slice(x.at, x.end).trim())
    const heading = plain.length < 60 && !BULLET.test(raw) && (plain.endsWith(':') || (!has && more && !/[.!?]$/.test(plain) && !!needOf(text, l.at, l.end)))
    if (heading) { section = needOf(text, l.at, l.end); filled = false } else filled = true
    const block = { ...l, section: heading ? undefined : section }
    blocks.push(block)
    open = heading || /[.!?:;]$/.test(plain) ? null : block
  })

  for (const b of blocks) {
    let from = b.at
    const close = (to: number) => { const own = terms.filter(t => t.at >= from && t.end <= to); if (own.length) sentence(text, from, to, own, b.section, result); from = to }
    for (const m of text.slice(b.at, b.end).matchAll(/[.!?]+(?=\s)|;|[•●▪◦‣]|(?<=\p{Ll})\.(?=\p{Lu}\p{Ll})/gu)) {
      const at = b.at + m.index, rest = text.slice(at + m[0].length, b.end)
      if (m[0] === '.' && (ABBREVIATION.test(text.slice(from, at)) || /^\s+(?:\p{Ll}|Level)/u.test(rest))) continue
      if (terms.some(t => t.at < at && t.end > at)) continue
      close(at + m[0].length)
    }
    close(b.end)
  }
  return terms.map(t => result.get(t))
}
