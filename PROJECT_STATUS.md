# Project status

**Version:** 0.1.0 (increment 1.1 of Phase 1), 28 December 2026
**Content:** 70 terms, 33 written quiz questions, 30 phrases, 3 learning paths. Details: [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md)
**Deployment:** not publicly deployed yet. The GitHub Pages workflow is ready but has not run.

## Completed

- Dashboard with patch panel, daily session, learning paths, dictionary, entry pages
- Flashcards (FSRS-5), quizzes, workplace German, interview questions and mock interview
- Bookmarks, notes, progress, settings, export, import, reset
- Three language modes, two themes, keyboard control, offline mode
- Content validator, unit tests, browser test of the production build

## Partially completed

- Phase 1 content: 70 of at least 150 terms
- Interview module: short sample answers only
- Flashcards: "problem to tool" cards are missing
- Learning paths: three of the planned ones

## Not started

Simulations, scenario library, command reference, job advertisement module, comparison pages, relationship explorer, AI category. See [ROADMAP.md](ROADMAP.md).

## Known issues

- `npm run typecheck` was run against simplified React types, because the official type packages could not be installed. The first run with the real packages may report small type errors. It does not block deployment.
- There is no `package-lock.json` yet. Run `npm install` once with internet access and commit the file.
- Seven entries have no external link yet; they are listed in the inventory.
- Links were taken from current search results on 28 December 2026. `npm run links` has not been run yet.
- Tested in Chrome only. Safari (iPhone) and Firefox are still to be checked.
- Reading aloud depends on the voices installed on the device.
- Contents were written with care and key facts were checked, but no second expert has reviewed them yet.

## Next steps

1. Create the GitHub repository, push, enable Pages, check the public link on a phone.
2. Increment 1.2: next 40 terms (see roadmap).
3. Have an experienced administrator read through the P1 entries.
