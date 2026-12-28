# Project status

**Version:** 0.1.1 (increment 1.1 of Phase 1), 28 December 2026
**Content:** 70 terms, 33 written quiz questions, 30 phrases, 3 learning paths. Details: [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md)
**Deployment:** https://faryad-kf.github.io/it-kompass/ (GitHub Pages). Every push to `main` is checked, tested and deployed automatically; a failed check stops the release.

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

- There is no `package-lock.json` yet. Run `npm install` once with internet access and commit the file.
- Seven entries have no external link yet; they are listed in the inventory.
- Link check on 28 December 2026: 41 links, none broken. ServiceNow and Cloudflare refuse automatic checks (status 403).
- Tested in Chrome only. Safari (iPhone) and Firefox are still to be checked.
- Reading aloud depends on the voices installed on the device.
- Contents were written with care and key facts were checked, but no second expert has reviewed them yet.

## Next steps

1. Try the public link on an iPhone and in Firefox.
2. Increment 1.2: next 40 terms (see roadmap).
3. Have an experienced administrator read through the P1 entries.
