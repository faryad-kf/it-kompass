import { Component, useEffect, useRef, type ReactNode } from 'react'
import { LuLinkedin } from 'react-icons/lu'
import type { Term } from '../types/content'
import type { LearningState } from '../types/progress'
import { T, Label, useT } from '../i18n'
import type { UiKey } from '../i18n/ui'
import { learningState, useProgress } from '../storage/store'
import { label } from '../services/quiz'

export const stateKey: Record<LearningState, UiKey> = {
  new: 'sNew', viewed: 'sViewed', learning: 'sLearning', learned: 'sLearned', review: 'sReview', mastered: 'sMastered',
}
export const STATES: LearningState[] = ['new', 'viewed', 'learning', 'learned', 'review', 'mastered']
export const prioKey = { 1: 'p1', 2: 'p2', 3: 'p3', 4: 'p4' } as const

export const StateBadge = ({ s }: { s: LearningState }) => <span className="state"><i className={`dot ${s}`} /><T k={stateKey[s]} /></span>
export function StateDot({ id }: { id: string }) {
  const t = useT()
  const s = learningState(useProgress(), id)
  return <i className={`dot ${s}`} role="img" aria-label={t(stateKey[s])} title={t(stateKey[s])} />
}
export const PriorityTag = ({ p }: { p: Term['priority'] }) => <span className={`tag p${p}`}>P{p} <T k={prioKey[p]} /></span>
export const Name = ({ t }: { t: Term }) => <Label v={label(t)} />

export const TermChips = ({ list }: { list: readonly Term[] }) => (
  <div className="chips">{list.map(t => <a key={t.id} href={`#/lexikon/${t.id}`}><StateDot id={t.id} /><Name t={t} /></a>)}</div>
)

/** Developer signature. In the collapsed sidebar only the icon remains. */
export function Signature() {
  const t = useT()
  return (
    <p className="signature">
      <span className="lbl"><T k="signedBy" /></span>
      <a href="https://www.linkedin.com/in/faryadkashef/" target="_blank" rel="noopener noreferrer" aria-label={t('signedLink')} title={t('signedLink')}>
        <span className="lbl">Faryad Kashef</span><LuLinkedin size={15} aria-hidden="true" />
      </a>
    </p>
  )
}

export function Head({ k, children }: { k: UiKey; children?: ReactNode }) {
  const t = useT()
  useTitle(t(k))
  return <header className="head"><h1><T k={k} /></h1>{children}</header>
}
export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} | IT-Kompass` }, [title])
}

export const Bar = ({ value, soft = 0, max }: { value: number; soft?: number; max: number }) => (
  <div className="bar" aria-hidden="true"><i style={{ width: `${(value / Math.max(1, max)) * 100}%` }} /><i className="soft" style={{ width: `${(soft / Math.max(1, max)) * 100}%` }} /></div>
)

export function Confirm({ text, yes, danger, onYes, onClose }: { text: string; yes: UiKey; danger?: boolean; onYes: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={text}>
      <p>{text}</p>
      <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
        <button className="btn" onClick={() => ref.current?.close()}><T k="cancel" /></button>
        <button className={`btn ${danger ? 'danger' : 'main'}`} onClick={() => { onYes(); ref.current?.close() }}><T k={yes} /></button>
      </div>
    </dialog>
  )
}

/** Keeps the rest of the app usable if one page fails. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidUpdate(prev: { resetKey: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="empty"><p><T k="crash" /></p><button className="btn main" onClick={() => location.reload()}><T k="reload" /></button></div>
  }
}
