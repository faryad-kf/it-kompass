/**
 * Hash routing: works on any static host, including page reloads and direct links.
 * Addresses look like #/lexikon/dns?neu=dns,dhcp
 */
import { useSyncExternalStore } from 'react'

export interface Route { parts: string[]; query: URLSearchParams; key: string }

const read = (): Route => {
  const raw = location.hash.replace(/^#\/?/, '')
  const [path, q = ''] = raw.split('?')
  return { parts: path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s) } catch { return s } }), query: new URLSearchParams(q), key: raw }
}

let route = read()
const listeners = new Set<() => void>()
const scroll = new Map<string, number>()
let forward = false

/** Called for every link click, so that "back" can be told apart from a new page. */
document.addEventListener('click', e => {
  const a = (e.target as Element)?.closest?.('a[href^="#/"]')
  if (a && !e.metaKey && !e.ctrlKey) { scroll.set(route.key, window.scrollY); forward = true }
}, true)
addEventListener('scroll', () => { scroll.set(route.key, window.scrollY) }, { passive: true })
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

addEventListener('hashchange', () => {
  const old = route
  route = read()
  if (old.key === route.key) return
  const samePage = old.parts.join('/') === route.parts.join('/') && !route.query.has('neu')
  listeners.forEach(f => f())
  const y = forward ? 0 : scroll.get(route.key) ?? 0
  if (!samePage || !forward) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)))
  forward = false
})

export function go(to: string, replace = false) {
  forward = true
  if (replace) location.replace('#' + to)
  else location.hash = to
}
export const useRoute = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f) } }, () => route)
