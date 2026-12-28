import type { ComponentType } from 'react'
import type { Bi } from '../types/content'

/**
 * Shared base of the simulations. A lab is plain data plus pure functions: `initial` creates
 * the fictional system, actions turn one state into the next, exercises look at the state.
 * Nothing here talks to a real system.
 */
export interface LabState {
  /** Latest answer of the simulated system */
  say?: { text: Bi; ok: boolean }
}

export interface Exercise<S> {
  id: string
  title: Bi
  task: Bi
  hint: Bi
  /** Explanation after the exercise is solved */
  success: Bi
  terms: string[]
  /** Brings the system into the state this exercise needs */
  prepare?: (s: S) => S
  /** Solved by acting in the simulation */
  done?: (s: S) => boolean
  /** Feedback on a typical mistake; does not end the exercise */
  mistake?: (s: S) => Bi | undefined
  /** Solved by a decision. The first option is the best one; the app shuffles. */
  options?: { text: Bi; feedback: Bi }[]
}

export type Act<S> = (change: (s: S) => S) => void
export interface ViewProps<S> { state: S; act: Act<S> }

export interface Lab<S extends LabState = any> {
  id: string
  title: Bi
  about: Bi
  /** Real products in which the learner will meet the same ideas */
  products: Bi
  initial: () => S
  exercises: Exercise<S>[]
  View: ComponentType<ViewProps<S>>
}

export const ok = (de: string, en: string) => ({ text: [de, en] as Bi, ok: true })
export const stop = (de: string, en: string) => ({ text: [de, en] as Bi, ok: false })

/** Replaces one element of a list by its id. */
export const change = <T extends { id: string }>(list: readonly T[], id: string, patch: Partial<T> | ((x: T) => Partial<T>)): T[] =>
  list.map(x => x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)

/** Ways to check who is calling. Only the first one is good enough. */
export type Proof = 'callback' | 'birthday' | 'voice'
export const proofs: { id: Proof; text: Bi }[] = [
  { id: 'callback', text: ['Rückruf unter der hinterlegten Nummer', 'Call back on the number on file'] },
  { id: 'birthday', text: ['Geburtsdatum am Telefon abgefragt', 'Date of birth asked on the phone'] },
  { id: 'voice', text: ['Stimme klingt bekannt', 'Voice sounds familiar'] },
]
export const weakProof: Bi = [
  'Das reicht nicht als Nachweis. Ein Geburtsdatum kennen viele, und eine Stimme lässt sich nachahmen. Rufen Sie unter der hinterlegten Nummer zurück.',
  'This is not sufficient proof. Many people know a date of birth, and a voice can be imitated. Call back on the number on file.',
]
