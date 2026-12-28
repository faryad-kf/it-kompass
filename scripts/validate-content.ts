import * as content from '../src/content'
import { validate } from '../src/services/validate'
const { errors, warnings } = validate(content)
warnings.forEach(w => console.log(`note   ${w}`))
errors.forEach(e => console.error(`error  ${e}`))
console.log(`${content.terms.length} terms, ${content.questions.length} questions, ${content.phrases.length} phrases, ${content.paths.length} paths, ${content.scenarios.length} cases, ${content.prompts.length} prompts, ${content.interviewQuestions.length} general interview questions: ${errors.length} errors, ${warnings.length} notes`)
if (errors.length) process.exit(1)
