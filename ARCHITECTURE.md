# Architecture

Static single-page app: React 19, TypeScript, esbuild. No server, no accounts, no external requests at run time.

```
src/
  content/      learning content only, no logic (terminology, quizzes, phrases, paths, links)
  types/        content.ts (content model), progress.ts (stored records)
  services/     pure logic: fsrs, progress, quiz, search, linkify, validate, today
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

IndexedDB database `it-kompass` with the stores `terms`, `cards`, `days` and `kv` (settings, schema number).

| Record | Key | Contents |
|---|---|---|
| term | term ID | first and last visit, views, correct and wrong answers, bookmark, note, interview self-rating |
| card | `t:<term>:<def, rev, abbr, say>` or `p:<phrase>:de` | FSRS stability, difficulty, due date, repetitions, lapses |
| day | `YYYY-MM-DD`, local time | started terms, reviews, quiz answers |

Changes are written in bundles. What is not stored yet when the page closes goes to `localStorage` (`it-kompass-unsaved`) and is taken over at the next start.

To change the stored shape: raise `SCHEMA` in `storage/schema.ts` and add a step to `steps`. The same step runs for the local database and for imported files. Records whose content no longer exists are kept and ignored.

A later synchronisation service can use `toData()` and `replaceProgress()` in `store.ts`; every record has an ID, and most have a timestamp to merge by.

## Decisions

1. **esbuild instead of Vite, Node's test runner instead of Vitest, plain CSS with tokens instead of Tailwind.** The first release was developed without access to a package registry, and only tools that could really be run were used. The result has three runtime and six development dependencies. Moving to Vite later affects only `scripts/`, `src/index.html` and `package.json`.
2. **No internationalisation library.** Content is bilingual by data model and must show both languages at once, which common libraries do not support well.
3. **Hash routing.** Works on every static host, including GitHub Pages, without redirect rules.
4. **FSRS-5 implemented directly** (about 60 lines, published default weights, 90 % target retention). A term's cards are introduced one after another: meaning, term, abbreviation, sentence.
5. **Service worker with a full precache.** A new version is offered to the learner and never replaces files during a lesson.
6. **Content is bundled.** About 570 kB of JavaScript with 70 terms (uncompressed). From roughly 300 terms on, load the detail texts per category with `import()` and keep only names and definitions in the main bundle. Search was measured with 4,200 entries and stays fast.
