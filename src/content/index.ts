/** Single entry point for all learning content. */
import type { AuthoredQuestion, CategoryId, Phrase, Scenario, Term } from '../types/content'
import { support } from './terminology/support'
import { supportOrganisation } from './terminology/support-organisation'
import { itsm } from './terminology/itsm'
import { itsmProcesses } from './terminology/itsm-processes'
import { platforms } from './terminology/platforms'
import { ticketPlatforms } from './terminology/ticket-platforms'
import { windows } from './terminology/windows'
import { windowsTools } from './terminology/windows-tools'
import { directory } from './terminology/directory'
import { windowsServer } from './terminology/windows-server'
import { m365 } from './terminology/m365'
import { m365Admin } from './terminology/m365-admin'
import { cloud } from './terminology/cloud'
import { network } from './terminology/network'
import { networkServices } from './terminology/network-services'
import { security } from './terminology/security'
import { securityManagement } from './terminology/security-management'
import { infrastructure } from './terminology/infrastructure'
import { hardware } from './terminology/hardware'
import { linux } from './terminology/linux'
import { virtualisation } from './terminology/virtualisation'
import { monitoring } from './terminology/monitoring'
import { storage } from './terminology/storage'
import { adminTools } from './terminology/admin-tools'
import { devops } from './terminology/devops'
import { applications } from './terminology/applications'
import { ai } from './terminology/ai'
import { jobs } from './terminology/jobs'
import { questions as first } from './quizzes/questions'
import { questionsWorkplace } from './quizzes/questions-workplace'
import { questionsOperations } from './quizzes/questions-operations'
import { phrases as basic } from './workplace-german/phrases'
import { morePhrases } from './workplace-german/phrases-more'
import { casesWorkplace } from './scenarios/cases-workplace'
import { casesOperations } from './scenarios/cases-operations'

export { categories } from './categories'
export { situations } from './workplace-german/phrases'
export { paths } from './learning-paths/paths'
export { prompts } from './prompts/prompts'
export { interviewQuestions } from './interviews/general'
export { sampleAds } from './job-advertisements/ads'

export const terms: Term[] = [
  support, supportOrganisation, itsm, itsmProcesses, platforms, ticketPlatforms, windows, windowsTools, directory, windowsServer,
  m365, m365Admin, cloud, network, networkServices, security, securityManagement, infrastructure, hardware, linux, virtualisation,
  monitoring, storage, adminTools, devops, applications, ai, jobs,
].flat()
export const questions: AuthoredQuestion[] = [...first, ...questionsWorkplace, ...questionsOperations]
export const phrases: Phrase[] = [...basic, ...morePhrases]
export const scenarios: Scenario[] = [...casesWorkplace, ...casesOperations]

export const termById = new Map(terms.map(t => [t.id, t]))
export const termsIn = (c: CategoryId) => terms.filter(t => t.category === c)
