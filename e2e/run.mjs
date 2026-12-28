// End-to-end check of the production build in a real browser.
// Usage: npm run build && npm run test:e2e   (screenshots: e2e/screenshots)
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { mkdir, readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import assert from 'node:assert/strict'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' }
// Served from a subfolder, like a project page on GitHub Pages.
const server = createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!path.startsWith('/it-kompass/')) { r.writeHead(404).end(); return }
  const file = join('dist', path.slice(12) || 'index.html')
  try { const body = await readFile(file.endsWith('/') ? file + 'index.html' : file); r.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body) } catch { r.writeHead(404).end() }
}).listen(0)
const base = `http://localhost:${server.address().port}/it-kompass/`
const shots = 'e2e/screenshots'
await mkdir(shots, { recursive: true })

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const problems = []
let failed = 0
const watch = page => {
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(`${m.type()}: ${m.text()}`) })
  page.on('pageerror', e => problems.push(`exception: ${e.message}`))
}
const step = async (name, run) => {
  try { await run(); console.log(`ok      ${name}`) } catch (e) { failed++; console.log(`FAILED  ${name}\n        ${e.message.split('\n').slice(0, 6).join('\n        ')}`) }
}
const wide = async page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, locale: 'de-AT', reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
const p = await ctx.newPage()
watch(p)
const open = async to => { await p.goto(`${base}#/${to}`); await p.waitForTimeout(80) }

await step('starts with the welcome text in German', async () => {
  await p.goto(base)
  await p.getByRole('heading', { name: 'Willkommen bei IT-Kompass' }).waitFor()
  assert.equal(await p.evaluate(() => document.documentElement.lang), 'de')
  assert.equal(await p.locator('.port').count() > 60, true)
  await p.screenshot({ path: `${shots}/uebersicht.png`, fullPage: true })
})

await step('daily session: five new terms one after another', async () => {
  await p.getByRole('main').getByRole('link', { name: 'Heute lernen' }).click()
  await p.screenshot({ path: `${shots}/heute.png`, fullPage: true })
  await p.locator('.steps').getByRole('link', { name: 'Starten' }).first().click()
  for (let i = 1; i <= 5; i++) {
    await p.getByText(`Neuer Begriff ${i} von 5`).waitFor()
    await p.getByRole('button', { name: i < 5 ? 'Lernen und weiter' : 'Lernen und abschließen' }).click()
  }
  await p.getByText('5 fällig').first().waitFor()
})

await step('flashcards by keyboard, "again" returns the card in the same session', async () => {
  await p.locator('.steps > li').nth(1).getByRole('link', { name: 'Starten' }).click()
  await p.getByRole('button', { name: 'Antwort zeigen' }).waitFor()
  await p.keyboard.press('Space')
  await p.screenshot({ path: `${shots}/karte.png` })
  await p.keyboard.press('1')
  for (let i = 0; i < 5; i++) { await p.keyboard.press('Space'); await p.locator('.answer').waitFor(); await p.keyboard.press('3'); await p.waitForTimeout(40) }
  await p.getByRole('heading', { name: 'Runde abgeschlossen' }).waitFor()
  await p.getByText('5 Karten wiederholt.').waitFor()
})

await step('progress survives a reload', async () => {
  await p.reload()
  await open('')
  await p.getByRole('heading', { name: 'Weiter geht’s' }).waitFor()
  assert.equal(await p.locator('.port.learning').count(), 5)
})

const answerQuiz = async () => {
  for (let n = 0; n < 12; n++) {
    if (await p.getByRole('heading', { name: 'Ergebnis' }).isVisible()) return n
    if (await p.locator('.option').count()) await p.locator('.option').first().click()
    else if (await p.locator('#answer').count()) { await p.fill('#answer', '443'); await p.getByRole('button', { name: 'Antwort prüfen' }).click() }
    else {
      for (const s of await p.locator('.match-row select').all()) await s.selectOption({ index: 1 })
      await p.getByRole('button', { name: 'Antwort prüfen' }).click()
    }
    await p.locator('.verdict').waitFor()
    if (n === 0) await p.screenshot({ path: `${shots}/quiz.png`, fullPage: true })
    if (await p.locator('.match-row').count()) await p.screenshot({ path: `${shots}/quiz-zuordnen.png`, fullPage: true })
    await p.locator('.stage > div > .btn.main').click()
  }
}
await step('mixed quiz with result and score', async () => {
  await open('quiz/gemischt')
  assert.equal(await answerQuiz(), 10)
  const line = await p.locator('.lead').innerText()
  assert.match(line, /^\d+ von 10 Fragen richtig$/)
  await open('fortschritt')
  await p.screenshot({ path: `${shots}/fortschritt.png`, fullPage: true })
})
for (const q of ['kurz', 'faelle', 'abkuerzungen', 'network']) await step(`quiz "${q}" can be finished`, async () => { await open(`quiz/${q}`); assert.ok(await answerQuiz() >= 5) })

await step('search forgives typing mistakes and opens the entry', async () => {
  await open('')
  await p.keyboard.press('/')
  await p.keyboard.type('pishing')
  await p.getByRole('option').first().waitFor()
  await p.screenshot({ path: `${shots}/suche.png` })
  await p.keyboard.press('Enter')
  await p.getByRole('heading', { level: 1, name: 'Phishing' }).waitFor()
})

await step('entry: linked terms, English on demand, note and bookmark', async () => {
  await open('lexikon/active-directory')
  await p.screenshot({ path: `${shots}/eintrag.png`, fullPage: true })
  assert.equal(await p.locator('.reveal').count(), 0)
  await p.locator('.en-btn').first().click()
  await p.getByText('Central Microsoft directory service').waitFor()
  await p.fill('#note', 'Adressbuch mit Schlüsseln')
  await p.getByRole('button', { name: 'Merken' }).click()
  await p.getByRole('button', { name: 'In die Karteikarten aufnehmen' }).click()
  await p.locator('a.term').first().click()
  await p.waitForFunction(() => !location.hash.includes('active-directory'))
  await open('favoriten')
  await p.getByText('Adressbuch mit Schlüsseln').waitFor()
})

await step('dictionary: filters, and "back" returns to the same place', async () => {
  await open('lexikon')
  await p.selectOption('#filter-thema', 'network')
  await p.getByText('11 Einträge').waitFor()
  await p.getByRole('button', { name: 'Filter zurücksetzen' }).click()
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(80)
  const item = p.locator('.list a.item').nth(24)
  await item.scrollIntoViewIfNeeded() // clicking would scroll as well
  const before = await p.evaluate(() => scrollY)
  await item.click()
  await p.locator('.entry-head').waitFor(); await p.waitForTimeout(80)
  assert.equal(await p.evaluate(() => scrollY), 0)
  await p.getByRole('button', { name: 'Zurück' }).click()
  await p.locator('.filters').waitFor(); await p.waitForTimeout(400)
  const after = await p.evaluate(() => scrollY)
  assert.ok(Math.abs(after - before) < 60, `scroll position ${before} became ${after}`)
  await p.evaluate(() => scrollTo(0, 0))
  await p.screenshot({ path: `${shots}/lexikon.png` })
})

await step('every entry opens in all three language modes', async () => {
  const ids = await p.evaluate(() => [...document.querySelectorAll('.list a.item')].map(a => a.getAttribute('href').slice(2)))
  assert.ok(ids.length >= 70)
  for (const name of ['Englisch', 'Deutsch und Englisch', 'German']) {
    await p.locator('.seg.lang button').nth(['Englisch', 'Deutsch und Englisch', 'German'].indexOf(name) === 0 ? 1 : name === 'German' ? 0 : 2).click()
    for (const id of ids) { await open(id); assert.equal(await p.locator('.entry-head h1').count(), 1, id) }
  }
})

await step('language is remembered; bilingual mode shows both', async () => {
  await p.locator('.seg.lang button').nth(2).click()
  await p.reload()
  await open('lexikon/dns')
  await p.locator('.bi-both').nth(8).waitFor()
  await p.screenshot({ path: `${shots}/zweisprachig.png` })
  await p.locator('.seg.lang button').nth(1).click()
  assert.equal(await p.evaluate(() => document.documentElement.lang), 'en')
  await open(''); await p.screenshot({ path: `${shots}/english.png`, fullPage: true })
  const german = await p.locator('main').innerText()
  assert.doesNotMatch(german, /\b(und|nicht|Begriffe|Lernen)\b/)
  await p.locator('.seg.lang button').nth(0).click()
})

await step('nothing is lost when the page is reloaded at once on a slow device', async () => {
  const cdp = await ctx.newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 })
  const ids = ['dns', 'dhcp', 'vpn', 'sla', 'mfa', 'sso', 'ram', 'uefi', 'itil', 'vlan', 'switch', 'router', 'backup', 'domain', 'ticket', 'incident']
  for (let i = 0; i < 48; i++) await p.goto(`${base}#/lexikon/${ids[i % 16]}`)
  await p.getByRole('button', { name: 'Merken' }).click()
  await p.locator('.seg.lang button').nth(1).click()
  await p.reload()
  await p.getByRole('button', { name: 'Bookmarked' }).waitFor({ timeout: 10_000 })
  await p.getByRole('button', { name: 'Bookmarked' }).click()
  await p.locator('.seg.lang button').nth(0).click()
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await cdp.detach()
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(() => localStorage.getItem('it-kompass-unsaved')), null)
})

let backup = ''
await step('export, reset and import restore the same progress', async () => {
  await open('einstellungen')
  const [file] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Als Datei sichern' }).click()])
  assert.match(file.suggestedFilename(), /^it-kompass-fortschritt-\d{4}-\d\d-\d\d\.json$/)
  backup = await readFile(await file.path(), 'utf8')
  await p.getByRole('button', { name: 'Lernstand löschen' }).click()
  await p.screenshot({ path: `${shots}/einstellungen.png` })
  await p.getByRole('button', { name: 'Endgültig löschen' }).click()
  await open(''); await p.getByRole('heading', { name: 'Willkommen bei IT-Kompass' }).waitFor()
  await open('einstellungen')
  await p.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"falsch":1}') })
  await p.getByText('Diese Datei gehört nicht zu IT-Kompass.').waitFor()
  await p.setInputFiles('input[type=file]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backup) })
  await p.getByRole('button', { name: 'Ersetzen' }).click()
  await p.getByText('Sicherung eingelesen.').waitFor()
  await p.reload(); await open('favoriten')
  await p.getByText('Adressbuch mit Schlüsseln').waitFor()
})

await step('interview question, mock interview, phrases and paths', async () => {
  await open('interview/dns')
  await p.getByRole('button', { name: 'Beispielantwort zeigen' }).click(); await p.getByText('Ging so').click()
  await open('interview/probe')
  for (let i = 0; i < 5; i++) { await p.getByRole('button', { name: 'Beispielantwort zeigen' }).click(); await p.getByRole('button', { name: 'Unsicher' }).click() }
  await p.getByRole('heading', { name: 'Probeinterview beendet' }).waitFor()
  await open('deutsch'); await p.screenshot({ path: `${shots}/deutsch.png` })
  assert.ok(await p.locator('.phrase').count() >= 3)
  await open('lernpfade/express'); await p.getByRole('button', { name: 'Als aktiven Pfad wählen' }).click(); await p.locator('main .state', { hasText: 'Aktiver Pfad' }).waitFor()
  await p.screenshot({ path: `${shots}/pfad.png`, fullPage: true })
})

await step('unknown addresses lead somewhere sensible', async () => {
  for (const x of ['gibt/es/nicht', 'lexikon/gibt-es-nicht', 'quiz/gibt-es-nicht', 'lernpfade/x']) { await open(x); assert.equal(await p.locator('.empty a.btn').count(), 1, x) }
})

await step('all controls have a name, images and fields are labelled', async () => {
  for (const to of ['', 'heute', 'lexikon', 'lexikon/dns', 'karten', 'quiz', 'deutsch', 'interview', 'fortschritt', 'einstellungen']) {
    await open(to)
    const bad = await p.evaluate(() => [...document.querySelectorAll('button, a[href], input:not([type=file]), select, textarea')].filter(e => !(e.textContent?.trim() || e.getAttribute('aria-label') || e.labels?.length)).map(e => e.outerHTML.slice(0, 120)))
    assert.deepEqual(bad, [], to)
    assert.equal(await p.locator('h1').count(), 1, `one h1 on "${to}"`)
  }
})

await step('text contrast is at least 4.5:1 in both themes', async () => {
  for (const [theme, lang] of [['Hell', 0], ['Hell', 2], ['Dunkel', 0], ['Dunkel', 2]]) {
    await p.locator('.seg.lang button').nth(0).click()
    await open('einstellungen'); await p.getByRole('button', { name: theme, exact: true }).click()
    await p.locator('.seg.lang button').nth(lang).click()
    for (const to of ['', 'heute', 'lexikon', 'lexikon/active-directory', 'karten', 'quiz', 'deutsch', 'fortschritt', 'einstellungen']) {
      await open(to)
      const bad = await p.evaluate(() => {
        const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data] }
        const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
        const back = e => { const stack = []; for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]) stack.push(c); if (c[3] === 255) break } return stack.reverse().reduce((a, c) => a.map((v, i) => v + (c[i] - v) * c[3] / 255), [255, 255, 255]) }
        const out = new Set()
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const e = walk.currentNode.parentElement
          if (!walk.currentNode.data.trim() || !e.checkVisibility() || e.closest('button:disabled, option, noscript, script, style')) continue
          const st = getComputedStyle(e), bg = back(e), fg = rgba(st.color), op = Number(st.opacity)
          const mix = fg.slice(0, 3).map((v, i) => bg[i] + (v - bg[i]) * (fg[3] / 255) * op)
          const [a, b] = [lum(mix), lum(bg)].sort((x, y) => y - x), ratio = (a + .05) / (b + .05)
          if (ratio < 4.5) out.add(`${ratio.toFixed(2)} ${e.className || e.tagName} "${walk.currentNode.data.trim().slice(0, 24)}"`)
        }
        return [...out]
      })
      assert.deepEqual(bad, [], `${theme} ${lang} ${to}`)
    }
  }
  await p.locator('.seg.lang button').nth(0).click()
  for (const [to, n] of [['', 'uebersicht'], ['lexikon/active-directory', 'eintrag'], ['quiz', 'quizwahl']]) { await open(to); await p.screenshot({ path: `${shots}/dunkel-${n}.png` }) }
})

await step('works offline after the first visit', async () => {
  await p.evaluate(() => navigator.serviceWorker.ready)
  await p.reload(); await p.waitForFunction(() => !!navigator.serviceWorker.controller)
  await ctx.setOffline(true)
  await p.reload(); await open('lexikon/vpn')
  await p.getByRole('heading', { level: 1, name: 'VPN' }).waitFor()
  await ctx.setOffline(false)
})

for (const [name, width, height] of [['handy', 360, 740], ['tablet', 768, 1024]]) await step(`${name} (${width} px): no sideways scrolling, menu works`, async () => {
  const c = await browser.newContext({ viewport: { width, height }, locale: 'de-DE', hasTouch: true, reducedMotion: 'reduce', deviceScaleFactor: 2 }), m = await c.newPage()
  watch(m)
  for (const lang of [0, 2]) {
    await m.goto(base); await m.locator('.seg.lang button').nth(lang).click()
    for (const to of ['', 'heute', 'lernpfade', 'lernpfade/first-support-job', 'lexikon', 'lexikon/active-directory', 'lexikon/dns?neu=dns,dhcp', 'karten', 'karten/network', 'quiz', 'quiz/faelle', 'deutsch', 'interview', 'interview/dns', 'favoriten', 'fortschritt', 'einstellungen']) {
      await m.goto(`${base}#/${to}`); await m.waitForTimeout(50)
      assert.deepEqual(await m.evaluate(() => [...document.querySelectorAll('.top button')].filter(b => b.checkVisibility() && b.getBoundingClientRect().right > innerWidth).length), 0, `header at ${to}`)
      const cut = await m.evaluate(() => { const s = document.querySelector('.seg.lang'); return s.scrollWidth - s.clientWidth })
      assert.ok(cut <= 0, 'language switch is cut off')
      assert.ok(await wide(m) <= 0, `"${to}" is ${await wide(m)} px too wide`)
      if (lang === 0 && ['', 'heute', 'lexikon', 'lexikon/active-directory', 'karten/network', 'quiz/faelle'].includes(to)) await m.screenshot({ path: `${shots}/${name}-${to.replaceAll('/', '-') || 'uebersicht'}.png` })
    }
  }
  if (width < 860) { await m.goto(base + '#/'); await m.getByRole('button', { name: /^Menü/ }).click(); await m.waitForTimeout(250); await m.screenshot({ path: `${shots}/${name}-menue.png` }); await m.getByRole('link', { name: /Karteikarten/ }).click(); await m.waitForTimeout(250); assert.ok(!await m.locator('.side.open').count()) }
  await c.close()
})

await step('no errors or warnings in the browser console', async () => assert.deepEqual([...new Set(problems)], []))
await browser.close(); server.close()
console.log(failed ? `\n${failed} step(s) failed` : '\nAll steps passed')
process.exit(failed ? 1 : 0)
