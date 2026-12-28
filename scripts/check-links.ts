/**
 * Opens every external link once: npm run links
 * broken   the page is gone, or the address leads to a start page instead
 * blocked  the site refuses automated visits (401, 403, 429, 999); a person has to look
 * silent   no connection: often a server that refuses data centres; a person has to look
 * moved    works, but the address has changed
 */
import { terms } from '../src/content'

const used = new Map<string, string[]>()
for (const t of terms) for (const r of t.resources ?? []) used.set(r.url, [...(used.get(r.url) ?? []), t.id])
const plain = (u: string) => { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname).replace(/\/$/, '').toLowerCase() }
const agent = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', accept: 'text/html,application/pdf,*/*;q=0.8', 'accept-language': 'de,en;q=0.8' }

type Result = { url: string; state: 'ok' | 'moved' | 'blocked' | 'silent' | 'broken'; note: string }
async function check(url: string, again = 2): Promise<Result> {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: agent, signal: AbortSignal.timeout(30_000) })
    const title = r.headers.get('content-type')?.includes('html') ? (await r.text()).match(/<title[^>]*>([^<]*)/i)?.[1].trim().replace(/\s+/g, ' ').slice(0, 90) ?? '' : ''
    if ([401, 403, 429, 999].includes(r.status)) return { url, state: 'blocked', note: String(r.status) }
    if (r.status >= 500 && again) return check(url, again - 1)
    if (!r.ok) return { url, state: 'broken', note: String(r.status) }
    if (new URL(r.url).pathname.replace(/\/(\w\w(-\w\w)?\/?)?$/, '') === '' && new URL(url).pathname.length > 7) return { url, state: 'broken', note: `leads to the start page ${r.url}` }
    if (/not found|nicht gefunden|page unavailable|\b404\b/i.test(title)) return { url, state: 'broken', note: `title "${title}"` }
    return plain(r.url) === plain(url) ? { url, state: 'ok', note: title } : { url, state: 'moved', note: `${r.url} "${title}"` }
  } catch (e) {
    if (again) return check(url, again - 1)
    const code = (e as any).cause?.code ?? (e as Error).message
    return { url, state: code === 'ENOTFOUND' ? 'broken' : 'silent', note: code }
  }
}

const queue = [...used.keys()], results: Result[] = []
await Promise.all(Array.from({ length: 12 }, async () => { for (let u; (u = queue.shift());) results.push(await check(u)) }))
results.sort((a, b) => a.state.localeCompare(b.state) || a.url.localeCompare(b.url))
for (const r of results) console.log(`${r.state.padEnd(8)}${r.url}  [${used.get(r.url)!.join(', ')}]  ${r.note}`)
const n = (s: Result['state']) => results.filter(r => r.state === s).length
console.log(`${results.length} links: ${n('ok')} ok, ${n('moved')} moved, ${n('blocked')} blocked for robots, ${n('silent')} without connection, ${n('broken')} broken`)
process.exit(n('broken') ? 1 : 0)
