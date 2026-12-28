import { terms } from '../content'
import { buildIndex, search } from './search'
import { buildLinker } from './linkify'

let index: ReturnType<typeof buildIndex> | undefined
/** The index is built on first use. */
export const searchTerms = (q: string) => search(index ??= buildIndex(terms), q)
export const linkTerms = buildLinker(terms)
