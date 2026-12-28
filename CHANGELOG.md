# Changelog

## 1.0.1 (2026-12-28)

- Fixed: the job ad check marked every technology of a paragraph as preferred as soon as one of them was. Mandatory and preferred qualifications are now assigned per sentence and clause, in German and English. Unclear wording gets no label
- Developer signature with LinkedIn link in the sidebar, in the settings and in the README

## 1.0.0 (2026-12-28)

New

- 352 more terms (422 in total) in 19 categories, all in both languages with example, interview question and external source
- Practice lab: simulations of a service desk, monitoring, Active Directory, virtualisation and Microsoft 365 with 38 exercises, and 28 practical cases
- Job ad check: recognises terms in German and English advertisements, shows what is learned, being studied, due for revision or new, and creates a study collection. Runs entirely in the browser
- AI in IT support: category, learning path and 16 prompt templates
- Six learning paths that build on each other, with a clear end and a recommended next path
- 128 more quiz questions, 72 more phrases, 20 personal and general interview questions
- Level filter in the dictionary, practical case in the daily session

Corrected

- Search no longer shows unrelated entries for names that do not exist
- Incomplete or damaged backup files are refused; backups from 0.1.x are still accepted
- A finished path no longer adds terms from other topics by itself
- Password reset, unlocking, MFA and permission examples include identity check and approval
- All entries have an external source; dead and moved links replaced
- An app left open for days looks for new versions

Technical

- `package-lock.json` and `npm ci`; tests in Chromium, Firefox and WebKit; test of the live site after each release
- Progress from 0.1.x is taken over automatically (data schema 2)

## 0.1.1 (2026-12-28)

- Fixed: the last change could be lost when the page was reloaded or closed at once on a slow device
- Type check with the official React types passes and is now required for every release
- First public deployment with GitHub Pages

## 0.1.0 (2026-12-28)

First version (increment 1.1).

- App foundation: responsive layout, light and dark theme, German, English and bilingual mode
- 70 dictionary entries in nine categories, 33 written quiz questions, 30 workplace phrases, three learning paths
- Dictionary with typo-tolerant search, filters and automatic links between terms
- Flashcards with FSRS-5, quizzes in six formats, daily session, interview trainer
- Bookmarks, notes, progress view, export, import and reset
- Offline use, content validation, unit and browser tests, deployment workflow
