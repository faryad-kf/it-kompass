# Architecture

Static single-page app: React 19, TypeScript, esbuild. No server, no accounts, no external requests at run time.

```
src/
  content/      learning content only, no logic (terminology, quizzes, phrases, paths, cases, prompts, ads, links)
  types/        content.ts (content model), progress.ts (stored records)
  services/     pure logic: fsrs, progress, quiz, search, linkify, jobscan, requirements (mandatory or preferred), validate, today
  labs/         simulations: engine.ts (types), one data file and one view each, LabPage.tsx (exercises)
  storage/      schema.ts (version, migration, import/export), db.ts (IndexedDB), store.ts (state + actions)
  i18n/         ui.ts (all interface texts), index.tsx (language helpers)
  components/   shared components
  pages/        one file per area
  styles/       tokens.css (design tokens), app.css
scripts/        build, validation, inventory, link check
tests/          unit tests (Node test runner)
e2e/            browser test of the production build
```

## Rules that keep it maintainable

- **Every learner-facing text is a pair `[Deutsch, English]`.** A missing translation is a type error and fails validation.
- **IDs are permanent.** Progress is stored under term and phrase IDs. Rename the title, never the ID.
- **Learning states are calculated, never stored** (`services/progress.ts`). Changing a rule needs no migration.
- **Services do not import React.** They are tested without a browser.
- **All colours come from `tokens.css`**, for both themes.

## Storage

IndexedDB database `it-kompass` with the stores `terms`, `cards`, `days` and `kv` (settings, schema number, solved exercises, collections). Data schema: 2.

| Record | Key | Contents |
|---|---|---|
| term | term ID | first and last visit, views, correct and wrong answers, bookmark, note, interview self-rating |
| card | `t:<term>:<def, rev, abbr, say>` or `p:<phrase>:de` | FSRS stability, difficulty, due date, repetitions, lapses |
| day | `YYYY-MM-DD`, local time | started terms, reviews, quiz answers, practice |
| practice | `lab:<lab>:<exercise>` or `case:<id>`, in `kv` | when it was solved, and whether without a mistake |
| collection | ID, in `kv` | name and terms of a personal study collection; active path `collection:<id>` |

Export files are checked as they are, before any default is filled in: a missing part, a wrong type, a duplicate or a count that does not match is refused. Files of schema 1 (version 0.1.x) are complete without practice and collections.

Changes are written in bundles. What is not stored yet when the page closes goes to `localStorage` (`it-kompass-unsaved`) and is taken over at the next start.

To change the stored shape: raise `SCHEMA` in `storage/schema.ts` and add a step to `steps`. The same step runs for the local database and for imported files. Records whose content no longer exists are kept and ignored.

A later synchronisation service can use `toData()` and `replaceProgress()` in `store.ts`; every record has an ID, and most have a timestamp to merge by.

## Decisions

1. **esbuild instead of Vite, Node's test runner instead of Vitest, plain CSS with tokens instead of Tailwind.** The first release was developed without access to a package registry, and only tools that could really be run were used. The result has three runtime and six development dependencies. Moving to Vite later affects only `scripts/`, `src/index.html` and `package.json`.
2. **No internationalisation library.** Content is bilingual by data model and must show both languages at once, which common libraries do not support well.
3. **Hash routing.** Works on every static host, including GitHub Pages, without redirect rules.
4. **FSRS-5 implemented directly** (about 60 lines, published default weights, 90 % target retention). A term's cards are introduced one after another: meaning, term, abbreviation, sentence.
5. **Service worker with a full precache.** A new version is offered to the learner and never replaces files during a lesson.
6. **All content is loaded at the start.** About 2.5 MB of text, 0.86 MB compressed, in a file of its own that is requested together with the app. Search, links, job ad check and offline mode need all of it anyway. Measured with a processor slowed down four times: start from the device about 0.5 seconds, search 0.6 seconds. From about 1,000 terms on, split the detail texts by category.
7. **Simulations are data plus pure functions.** Each action turns one state into the next, exercises only look at the state. So every exercise can be solved and failed in unit tests without a browser. They are loaded on demand.
8. **The search forgives typing mistakes only for names, and only if nothing matches exactly.** Otherwise a missing name such as a product we do not have would show similar-looking entries.
9. **A finished path adds nothing by itself.** `nextTerms` returns terms of the active path only; the app then offers `next`.

## Adding a simulation exercise

Add it to `exercises` in the lab's data file (`done` for acting, `options` for a decision), raise `count` in `labs/info.ts` and add its solution to `tests/labs.test.ts`. The tests report anything that is missing.
