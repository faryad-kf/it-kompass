import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { LuBookMarked, LuBookmark, LuChartNoAxesColumn, LuCircleAlert, LuFlaskConical, LuGraduationCap, LuHouse, LuLayers, LuListChecks, LuMenu, LuMessageSquareText, LuMoon, LuNewspaper, LuPanelLeftClose, LuPanelLeftOpen, LuRoute, LuSettings, LuSparkles, LuSun, LuUserCheck, LuX } from 'react-icons/lu'
import { T, useT } from './i18n'
import type { UiKey } from './i18n/ui'
import type { Lang } from './types/progress'
import { useRoute } from './router'
import { updateSettings, useProgress } from './storage/store'
import { ErrorBoundary, Signature } from './components/common'
import { Search } from './components/Search'
import { useToday } from './services/today'
import Dashboard from './pages/Dashboard'
import Today from './pages/Today'
import Dictionary from './pages/Dictionary'
import Entry from './pages/Entry'
import Cards, { CardSession } from './pages/Cards'
import Quiz, { QuizSession } from './pages/Quiz'
import Paths, { Path } from './pages/Paths'
import German from './pages/German'
import Interview, { InterviewQuestion, Mock } from './pages/Interview'
import Labs from './pages/Labs'
import Case from './pages/Case'
import Ads from './pages/Ads'
import Prompts from './pages/Prompts'
import Favourites from './pages/Favourites'
import Progress from './pages/Progress'
import Settings, { Segment } from './pages/Settings'

const Lab = lazy(() => import('./pages/Lab'))

const nav: [UiKey, [string, UiKey, typeof LuHouse][]][] = [
  ['navLearn', [['', 'overview', LuHouse], ['heute', 'today', LuListChecks], ['lernpfade', 'paths', LuRoute]]],
  ['navPractise', [['karten', 'cards', LuLayers], ['quiz', 'quiz', LuGraduationCap], ['labor', 'labs', LuFlaskConical], ['interview', 'interview', LuUserCheck]]],
  ['navLook', [['lexikon', 'dictionary', LuBookMarked], ['deutsch', 'german', LuMessageSquareText], ['stellen', 'ads', LuNewspaper], ['prompts', 'prompts', LuSparkles]]],
  ['navMine', [['favoriten', 'favourites', LuBookmark], ['fortschritt', 'progress', LuChartNoAxesColumn], ['einstellungen', 'settings', LuSettings]]],
]

function page([a = '', b, c]: string[]): ReactNode {
  if (c === undefined) switch (a) {
    case '': return <Dashboard />
    case 'heute': if (!b) return <Today />; break
    case 'lernpfade': return b ? <Path id={b} /> : <Paths />
    case 'lexikon': return b ? <Entry id={b} /> : <Dictionary />
    case 'karten': return b ? <CardSession key={b} which={b} /> : <Cards />
    case 'quiz': return b ? <QuizSession key={b} which={b} /> : <Quiz />
    case 'deutsch': if (!b) return <German />; break
    case 'interview': return b === 'probe' ? <Mock /> : b ? <InterviewQuestion key={b} id={b} /> : <Interview />
    case 'labor': return b ? <Lab id={b} /> : <Labs />
    case 'praxisfall': if (b) return <Case id={b} />; break
    case 'stellen': if (!b) return <Ads />; break
    case 'prompts': if (!b) return <Prompts />; break
    case 'favoriten': if (!b) return <Favourites />; break
    case 'fortschritt': if (!b) return <Progress />; break
    case 'einstellungen': if (!b) return <Settings />; break
  }
  return <div className="empty"><h1><T k="notFound" /></h1><a className="btn main" href="#/"><T k="toOverview" /></a></div>
}

const systemDark = matchMedia('(prefers-color-scheme: dark)')

function useDark() {
  const { theme } = useProgress().settings
  const [sys, setSys] = useState(systemDark.matches)
  useEffect(() => { const f = () => setSys(systemDark.matches); systemDark.addEventListener('change', f); return () => systemDark.removeEventListener('change', f) }, [])
  const dark = theme === 'dark' || (theme === 'system' && sys)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return dark
}

export function App({ update }: { update: (() => void) | null }) {
  const route = useRoute(), s = useProgress(), t = useT(), dark = useDark(), plan = useToday()
  const [open, setOpen] = useState(false), [narrow, setNarrow] = useState(false)
  const main = useRef<HTMLElement>(null), first = useRef(true)
  const where = route.parts.join('/'), at = route.parts[0] === 'praxisfall' ? 'labor' : route.parts[0] ?? ''
  useEffect(() => { document.documentElement.lang = s.settings.lang === 'en' ? 'en' : 'de' }, [s.settings.lang])
  useEffect(() => { setOpen(false); if (first.current) first.current = false; else main.current?.focus({ preventScroll: true }) }, [where])
  useEffect(() => {
    if (!open) return
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [open])
  return (
    <div className={`shell ${narrow ? 'narrow' : ''}`}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus() }}><T k="skip" /></a>
      <button className={`scrim ${open ? 'open' : ''}`} aria-label={t('closeMenu')} tabIndex={-1} onClick={() => setOpen(false)} />
      <aside className={`side ${open ? 'open' : ''}`}>
        <a className="brand" href="#/"><Mark /><span className="lbl">IT-Kompass</span></a>
        <nav aria-label={t('mainNav')}>
          {nav.map(([group, items]) => <div key={group}><h2><T k={group} /></h2><ul>{items.map(([to, k, Icon]) => (
            <li key={to}><a href={`#/${to}`} aria-current={at === to ? 'page' : undefined} title={narrow ? t(k) : undefined} aria-label={narrow ? t(k) : undefined}><Icon size={18} aria-hidden="true" /><span className="lbl"><T k={k} /></span>{to === 'karten' && plan.due.length > 0 && <span className="count">{plan.due.length}</span>}</a></li>
          ))}</ul></div>)}
        </nav>
        <button className="fold" onClick={() => setNarrow(!narrow)} aria-label={t(narrow ? 'expand' : 'collapse')}>{narrow ? <LuPanelLeftOpen size={18} /> : <LuPanelLeftClose size={18} />}<span className="lbl"><T k="collapse" /></span></button>
        <Signature />
      </aside>
      <div>
        <div className="top">
          <button className="icon-btn menu-btn" aria-label={t(open ? 'closeMenu' : 'menu')} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <LuX size={21} /> : <LuMenu size={21} />}</button>
          <Search /><span className="grow" />
          <Segment<Lang> className="lang" name={t('language')} value={s.settings.lang} onChange={lang => updateSettings({ lang })} options={[['de', 'DE', t('langDe')], ['en', 'EN', t('langEn')], ['both', 'DE+EN', t('langBoth')]]} />
          <button className="icon-btn theme-btn" aria-label={t('themeToggle')} title={t('themeToggle')} onClick={() => updateSettings({ theme: dark ? 'light' : 'dark' })}>{dark ? <LuSun size={19} /> : <LuMoon size={19} />}</button>
        </div>
        <main id="main" ref={main} tabIndex={-1}>
          {update && <div className="notice info"><LuCircleAlert size={18} /><span><T k="updateReady" /></span><button className="btn" onClick={update}><T k="updateNow" /></button></div>}
          {!s.persistent && <div className="notice" role="alert"><LuCircleAlert size={18} /><span><T k="notPersistent" /></span></div>}
          {s.saveFailed && <div className="notice" role="alert"><LuCircleAlert size={18} /><span><T k="saveFailed" /></span></div>}
          <ErrorBoundary resetKey={route.key}><Suspense fallback={<p className="muted"><T k="loading" /></p>}>{page(route.parts)}</Suspense></ErrorBoundary>
        </main>
      </div>
    </div>
  )
}

const Mark = () => (
  <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="none" stroke="#475569" strokeWidth="4" /><path d="M48 16 37.5 37.5 26.5 26.5Z" fill="#2DD4BF" /><path d="M16 48 26.5 26.5 37.5 37.5Z" fill="#E2E8F0" /></svg>
)
