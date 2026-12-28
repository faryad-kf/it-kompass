/**
 * Recognises dictionary terms in a job advertisement. Runs entirely in the browser:
 * the text is neither stored nor sent anywhere.
 */
import type { CategoryId, Term } from '../types/content'

export type Kind = 'product' | 'concept' | 'method' | 'job'
export interface Hit { term: Term; count: number; /** mentioned only as "nice to have" */ optional: boolean }
export interface Scan {
  hits: Hit[]
  /** The advertisement cut into plain text and recognised terms */
  pieces: (string | { text: string; id: string })[]
  /** Abbreviations and product-like names the dictionary does not know */
  unknown: string[]
}

/** Wordings that are typical of advertisements but too loose for links inside learning texts */
const EXTRA: Record<string, string[]> = {
  'windows-11': ['Windows', 'Windows 10', 'Windows-Betriebssysteme', 'MS Windows', 'Windows Client', 'Windows Clients'],
  'exchange-online': ['Exchange'], 'microsoft-teams': ['Teams', 'MS Teams'], 'sharepoint-online': ['SharePoint'], 'microsoft-365': ['M365', 'Office 365', 'O365', 'MS Office', 'MS 365', 'Office-Paket'],
  'microsoft-intune': ['Intune'], 'microsoft-entra-id': ['Entra ID', 'Azure AD', 'Entra'], 'windows-autopilot': ['Autopilot'], 'azure': ['Azure'],
  'first-level-support': ['1st Level', '1st-Level', 'First Level', 'First-Level', '1st Level Support', '1st-Level-Support', '1. Level'], 'second-level-support': ['2nd Level', '2nd-Level', 'Second Level', 'Second-Level', '2nd Level Support', '2nd-Level-Support', '2. Level'],
  'third-level-support': ['3rd Level', '3rd-Level', '3rd Level Support', '3rd-Level-Support'],
  'ticket': ['Ticketsystem', 'Ticketsysteme', 'Ticketing', 'Ticketsystemen', 'ticketing system', 'Anfragen im Ticketsystem'], 'incident': ['Störungen', 'Störung', 'Störungsbehebung'], 'service-request': ['Service Requests', 'Serviceanfragen'],
  'troubleshooting': ['Fehleranalyse', 'Fehlersuche', 'Fehlerbehebung', 'Störungsanalyse', 'Problemlösung'], 'service-desk': ['Helpdesk', 'Help Desk', 'IT-Helpdesk', 'Servicedesk'],
  'network-printer': ['Drucker', 'Druckern', 'printers', 'printer'], 'tcp-ip': ['Netzwerkkenntnisse', 'Netzwerktechnik', 'Netzwerken', 'Netzwerke', 'networking'], 'virtual-machine': ['Virtualisierung', 'virtualisation', 'virtualization', 'virtuelle Umgebung', 'virtuellen Umgebung', 'virtuelle Maschinen'],
  'monitoring': ['Überwachung', 'Systemüberwachung'], 'mobile-device-management': ['MDM', 'Gerätemanagement', 'device management'], 'device-provisioning': ['Onboarding', 'Rollout', 'Hardware-Rollout', 'Staging'], 'change-request': ['Changes', 'Change Requests'],
  'proxmox-ve': ['Proxmox'], 'vmware-vsphere': ['vSphere'], 'vmware-vcenter': ['vCenter'], 'vmware-esxi': ['ESXi', 'ESX'], 'gdpr': ['Datenschutz', 'data protection'], 'information-security': ['IT-Sicherheit', 'IT security', 'Informationssicherheit'],
  'skill-levels': ['Grundkenntnisse', 'Grundkenntnissen', 'Gute Kenntnisse', 'Gute PC-Kenntnisse', 'Fundierte Kenntnisse', 'Sehr gute Kenntnisse', 'Sehr gute Deutschkenntnisse', 'Gute Deutschkenntnisse', 'Verhandlungssichere Deutschkenntnisse', 'Deutsch verhandlungssicher', 'basic knowledge', 'good knowledge', 'solid knowledge', 'very good knowledge'],
  'must-have-requirements': ['von Vorteil', 'wünschenswert', 'idealerweise', 'zwingend erforderlich', 'zwingend', 'Voraussetzung', 'desirable', 'ideally', 'an advantage', 'nice to have', 'ein Plus', 'a plus', 'kein Muss'],
  'job-experience': ['einschlägige Berufserfahrung', 'relevante Berufserfahrung', 'erste Erfahrung', 'erste Erfahrungen', 'mehrjährige Erfahrung', 'first experience', 'professional experience'], 'career-changer': ['Quereinstieg', 'Quereinsteigerinnen', 'career changers'],
  'comparable-qualification': ['Abgeschlossene Ausbildung', 'vergleichbare Ausbildung', 'Technische Ausbildung', 'Completed apprenticeship', 'Technical education'], 'it-specialist-apprenticeship': ['Fachinformatiker', 'Fachinformatikerin', 'Systemintegration'],
  'working-student': ['Werkstudent', 'Werkstudentin', 'Werkstudenten', 'working student'], 'fixed-term-contract': ['befristet', 'unbefristet', 'unbefristeten Vertrag', 'unbefristeter Vertrag', 'unbefristete Anstellung', 'permanent contract', 'limited to 12 months'],
  'salary-expectation': ['Gehaltsvorstellungen', 'Gehaltswunsch'], 'gross-annual-salary': ['Jahresgehalt', 'Jahresbruttogehalt', 'Mindestgehalt', 'brutto pro Monat', 'gross per month'], 'hybrid-working': ['Homeoffice', 'Home-Office', 'Home Office', 'Remote-Arbeit', 'mobiles Arbeiten', 'home working', 'hybrid'],
  'flexitime': ['flexible Arbeitszeiten', 'flexible Arbeitszeit'], 'shift-work': ['Schichtarbeit', 'Schichtbetrieb'], 'on-call-duty': ['Bereitschaftsdienst', 'on-call duty'], 'overpayment': ['Überzahlung', 'Bereitschaft zur Überzahlung'], 'collective-agreement': ['Kollektivvertrag', 'KV', 'Tarifvertrag'], 'all-in-contract': ['All-in', 'All-In-Vertrag'],
  'hands-on-mentality': ['Hands-on', 'Hands-on Mentalität'], 'it-asset-management': ['Inventarisierung', 'Asset Management', 'Inventur'], 'artificial-intelligence': ['KI', 'AI', 'KI-Tools', 'KI-Werkzeuge'], 'microsoft-365-copilot': ['Copilot'],
}
/** Names that are ordinary words in an advertisement */
const IGNORE = new Set(['Problem', 'Problems', 'Kunde', 'Host', 'Hosts', 'Token', 'Alarm', 'Prompt', 'Rolle', 'Rollen', 'Forest', 'Gruppe', 'Dienst', 'Dienste', 'Ping', 'Metrik', 'Port', 'Ports', 'Priorität', 'Priority', 'Freigabe', 'IP', 'Lease', 'Image', 'Images', 'Change', 'Alert', 'Restore', 'CI'])
const OPTIONAL = /von vorteil|w(ü|ue)nschenswert|idealerweise|nice.to.have|ein plus|a plus|kein muss|not a must|desirable|ideally|an advantage|vorteilhaft|gerne auch|optional/i
/** Abbreviations every advertisement contains and nobody has to learn */
const COMMON = new Set('IT EDV PC DE EN AT CH EU UG AG KG SE GMBH MBH OG CO MA TOP VZ TZ HTL FH TU BA MSC BSC UND ODER WIR DU SIE CV HR USB TV WC OK ID NR TEL FAQ ÖPNV PLZ OÖ NÖ WG UVM ETC'.split(' '))

const METHODS = new Set<CategoryId>(['support', 'itsm'])
const AGILE = new Set(['agile', 'scrum', 'kanban', 'sprint', 'backlog', 'daily-standup', 'stakeholder', 'devops', 'ci-cd'])
export const kindOf = (t: Term): Kind => t.category === 'jobs' ? 'job' : METHODS.has(t.category) || AGILE.has(t.id) ? 'method' : t.vendor || t.category === 'platforms' || t.category === 'tools' ? 'product' : 'concept'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s\\u00a0-]+')
/** Short capitals such as AD or SAP must be written that way; "ad" in a sentence is no hit. */
const strict = (s: string) => s.length <= 5 && s === s.toUpperCase()

export function buildScanner(terms: readonly Term[]) {
  const loose = new Map<string, string>(), exact = new Map<string, string>()
  const byId = new Map(terms.map(t => [t.id, t]))
  const add = (n: string | undefined, id: string) => {
    if (!n || n.length < 2 || IGNORE.has(n)) return
    const map = strict(n) ? exact : loose, key = strict(n) ? n : n.toLowerCase()
    if (!map.has(key)) map.set(key, id)
  }
  for (const [id, list] of Object.entries(EXTRA)) if (byId.has(id)) list.forEach(n => add(n, id))
  for (const t of terms) for (const n of [t.name, t.nameEn, t.abbr, t.full, ...(t.wording ?? []), ...(t.aliases ?? [])]) add(n, t.id)
  const longest = (m: Map<string, string>) => [...m.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')
  const edge = (body: string, end: string, flags: string) => new RegExp(`(?<![\\p{L}\\p{N}])(${body})${end}(?![\\p{L}\\p{N}])`, flags)
  const looseRe = edge(longest(loose), '(?:s|n|en|es|e)?', 'giu'), exactRe = edge(longest(exact), 's?', 'gu')

  return (text: string): Scan => {
    const found: { at: number; end: number; id: string }[] = []
    const norm = (s: string) => s.replace(/[\s\u00a0-]+/g, ' ')
    const names = new Map([...loose].map(([k, v]) => [norm(k), v]))
    for (const m of text.matchAll(looseRe)) found.push({ at: m.index, end: m.index + m[0].length, id: names.get(norm(m[1].toLowerCase()))! })
    for (const m of text.matchAll(exactRe)) found.push({ at: m.index, end: m.index + m[0].length, id: exact.get(m[1])! })
    // the longest name wins where two overlap
    found.sort((a, b) => a.at - b.at || b.end - a.end)
    const kept: typeof found = []
    for (const f of found) {
      const last = kept.at(-1)
      if (last && f.at < last.end) { if (f.end - f.at > last.end - last.at) kept[kept.length - 1] = f } else kept.push(f)
    }

    // "Von Vorteil:" as a heading applies to the list below it, a remark only to its own line
    const spans: { from: number; to: number; optional: boolean }[] = []
    let from = 0, section = false
    for (const line of text.split('\n')) {
      const plain = line.trim(), heading = plain.endsWith(':') && plain.length < 60
      if (heading) section = OPTIONAL.test(plain)
      else if (!plain) section = false
      spans.push({ from, to: from + line.length, optional: section || OPTIONAL.test(plain) })
      from += line.length + 1
    }
    const hits = new Map<string, Hit>()
    for (const k of kept) {
      // "von Vorteil" itself and contract terms are not requirements
      const optional = byId.get(k.id)!.category !== 'jobs' && (spans.find(s => k.at >= s.from && k.at <= s.to)?.optional ?? false)
      const h = hits.get(k.id)
      if (h) { h.count++; h.optional &&= optional } else hits.set(k.id, { term: byId.get(k.id)!, count: 1, optional })
    }

    const pieces: Scan['pieces'] = []
    let at = 0
    for (const k of kept) { if (k.at > at) pieces.push(text.slice(at, k.at)); pieces.push({ text: text.slice(k.at, k.end), id: k.id }); at = k.end }
    if (at < text.length) pieces.push(text.slice(at))
    const rest = pieces.filter((p): p is string => typeof p === 'string').join('\u0001')
    const unknown = [...new Set([...rest.matchAll(/(?<![\p{L}\p{N}/])(?:\p{Lu}[\p{Lu}\p{N}]{1,6}|\p{Lu}\p{Ll}+\p{Lu}[\p{L}\p{N}]*)(?![\p{L}\p{N}/])/gu)].map(m => m[0]))].filter(x => !COMMON.has(x.toUpperCase()) && /\p{L}/u.test(x)).slice(0, 20)
    return { hits: [...hits.values()].sort((a, b) => Number(a.optional) - Number(b.optional) || a.term.priority - b.term.priority || b.count - a.count), pieces, unknown }
  }
}
