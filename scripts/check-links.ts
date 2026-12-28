// Opens every external link once: npm run links
import { terms } from '../src/content'
const urls = [...new Set(terms.flatMap(t => t.resources?.map(r => r.url) ?? []))]
let bad = 0
for (const url of urls) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(20_000) })
    // 403 and 429 usually mean "no robots", not "page gone"
    const state = r.ok ? 'ok     ' : [403, 429].includes(r.status) ? 'unclear' : 'BROKEN '
    if (state === 'BROKEN ') bad++
    console.log(`${state} ${r.status} ${url}`)
  } catch (e) { bad++; console.log(`BROKEN  ${(e as Error).message} ${url}`) }
}
console.log(`${urls.length} links, ${bad} broken`)
process.exit(bad ? 1 : 0)
