# Project status

**Version:** 1.0.1, 28 December 2026. The project is complete; no further development is planned.
**Deployment:** https://faryad-kf.github.io/it-kompass/ (GitHub Pages). Every push to `main` is checked, tested in three browser engines, deployed, and the live site is tested again. A failed check stops the release.
**Content:** 422 terms, 161 written quiz questions, 102 phrases, 28 practical cases, 5 simulations with 38 exercises, 6 learning paths, 90 sample tickets, 16 AI prompts, 442 interview questions. Details, always generated from the content: [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md)

## Completed

- Dashboard with patch panel, daily session with six steps, six learning paths with an explicit end and a recommended next path
- Dictionary, flashcards (FSRS-5), quizzes, workplace German, interview trainer with mock interview
- Practice lab: service desk, monitoring, Active Directory, virtualisation, Microsoft 365; 28 cases from the first call to the documentation
- Job ad check with personal study collections, AI category with prompts
- Bookmarks, notes, progress, settings, export, import, reset
- Three language modes, two themes, keyboard control, offline mode, update without loss of progress

## Tests

- Validator: 0 errors, 0 notes. 92 unit tests, among them a scripted solution for every simulation exercise that is solved by acting
- Browser test in Chromium, Firefox and WebKit: all pages, phone, tablet and desktop, both themes (contrast), offline with the server switched off, update from an older version, data written by 0.1.1, no request to other addresses
- 496 external links: none broken; 42 pages refuse automated visits (mainly Cloudflare, Red Hat, ServiceNow, Cisco), 3 servers did not answer the test computer. Those 45 were found through a search engine but not opened by the check
- Job ad check: regression tests in German and English for mandatory, preferred and unclear qualifications
- Contents were written from official sources and then read in full by separate reviewers, who corrected about 270 places

## Known limitations

- No human IT professional has read all entries yet. Start with priority P1 and the practical cases.
- WebKit was tested as an engine, not on a real iPhone. If the page is reloaded in the first instant of the very first visit, WebKit can delay the offline mode until the browser is restarted; the app itself works meanwhile. The built-in browser of the Claude desktop app does not allow service workers, so there is no offline mode there.
- Reading aloud depends on the voices installed on the device.
- The job ad check recognises usual wordings by rules. It leaves unclear sentences without a label, and an unusual wording can still be misread.
- Progress is stored per browser; moving to another device works through export and import.
- First visit loads about 1 MB (compressed). Afterwards everything comes from the device.
- Dates and product names age. To be checked first: `microsoft-copilot`, `microsoft-365-copilot`, `citrix`, `vmware-vsphere`, `otrs`, `siem` (Sentinel moves in March 2027), `digital-certificate` (new maximum lifetime in March 2027), `gdpr`, `eu-ai-act`, `wsus`.

## Next steps

None planned. For upkeep see [ROADMAP.md](ROADMAP.md).
