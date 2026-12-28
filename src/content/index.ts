/** Single entry point for all learning content. */
import type { CategoryId, Term } from '../types/content'
import { support } from './terminology/support'
import { itsm } from './terminology/itsm'
import { platforms } from './terminology/platforms'
import { windows } from './terminology/windows'
import { directory } from './terminology/directory'
import { m365 } from './terminology/m365'
import { network } from './terminology/network'
import { security } from './terminology/security'
import { infrastructure } from './terminology/infrastructure'

export { categories } from './categories'
export { questions } from './quizzes/questions'
export { phrases, situations } from './workplace-german/phrases'
export { paths } from './learning-paths/paths'

export const terms: Term[] = [support, itsm, platforms, windows, directory, m365, network, security, infrastructure].flat()
export const termById = new Map(terms.map(t => [t.id, t]))
export const termsIn = (c: CategoryId) => terms.filter(t => t.category === c)
