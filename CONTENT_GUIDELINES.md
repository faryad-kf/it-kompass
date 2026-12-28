# Content guidelines

## Adding a term

1. Open the category file in `src/content/terminology/` and copy an existing entry.
2. Choose a permanent ID: lower-case English words with hyphens (`print-spooler`).
3. Fill in the fields described in `src/types/content.ts`.
4. Add the term to a path in `src/content/learning-paths/paths.ts` if it belongs there.
5. Run `npm run validate`, `npm test` and `npm run inventory`.

Flashcards, dictionary, search, links in other texts, the patch panel and generated quiz questions update automatically.

New category: extend `CategoryId` in `types/content.ts`, add it to `categories.ts`, create the file and include it in `content/index.ts`.

## Language

- German at about B2: short sentences, active voice, "Sie" towards the learner. Technical terms as they are really used in German-speaking teams.
- British English, equivalent in meaning, not word for word.
- `definition` is a phrase without the term's own name, because it is also a quiz question. The validator checks this.
- Mark differences between Germany and Austria where they matter.

## Accuracy

- Check facts against official documentation. Use only links that you have opened; put shared ones in `resources.ts`.
- No fitting source yet? Leave `resources` out. The app says so and the inventory lists it.
- Renamed, legacy and retired products need `status` and `statusNote`.
- Set `reviewed` to the date of the check.
- Write original texts. Do not copy documentation, course material or screenshots.

## Tone and safety

- Examples use fictional people, companies and data. Never use real tickets, customers or internal documents.
- Teach the safe way: verify identity, get approval, document, escalate. Security content is defensive only.
- Say for every command whether it changes something.
- Sample interview answers never claim experience the learner does not have.

## Quiz questions

- The first option is the correct one; the app shuffles.
- Every wrong option explains why it is wrong.
- One clearly best answer. No trick questions.
