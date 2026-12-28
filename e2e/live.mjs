// Checks the published site: URL=https://… BROWSER=chromium|firefox|webkit npm run test:live
import * as playwright from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const engine = process.env.BROWSER ?? 'chromium', url = process.env.URL, version = JSON.parse(await readFile('package.json', 'utf8')).version
const browser = await playwright[engine].launch()
const ctx = await browser.newContext({ locale: 'de-DE' }), p = await ctx.newPage()
const problems = []
// Firefox reports a font that was still loading when the page was left (NS_BINDING_ABORTED); nothing is missing then.
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('status=2152398850')) problems.push(m.text()) })
p.on('pageerror', e => problems.push(e.message))

// The new files can take a moment to reach every server of the host.
for (let i = 0; ; i++) {
  await p.goto(`${url}#/einstellungen`)
  if (await p.getByText(`Version ${version}.`).waitFor({ timeout: 10_000 }).then(() => true, () => false)) break
  assert.ok(i < 20, `version ${version} is not online`)
  await p.waitForTimeout(15_000)
}
console.log(`ok      version ${version} is online`)
await p.goto(`${url}#/lexikon/active-directory`); await p.reload()
await p.getByRole('heading', { level: 1, name: 'Active Directory' }).waitFor()
await p.getByRole('button', { name: 'Merken' }).click()
console.log('ok      direct link and reload')
// WebKit on the test computer sometimes never finishes the first installation. A visitor would simply come
// back later, so the check opens the page again and says what it found.
for (let i = 1; ; i++) {
  const state = await p.evaluate(() => Promise.race([
    navigator.serviceWorker.ready.then(() => 'ready'),
    new Promise(ok => setTimeout(async () => {
      const r = await navigator.serviceWorker.getRegistration(), n = []
      for (const k of await caches.keys()) n.push(`${k}: ${(await (await caches.open(k)).keys()).length} files`)
      ok(`registered ${!!r}, installing ${r?.installing?.state}, waiting ${r?.waiting?.state}, active ${r?.active?.state}, ${n.join(', ') || 'no cache'}`)
    }, 30_000))]))
  if (state === 'ready') break
  console.log(`note    offline storage not ready at visit ${i}: ${state}`)
  assert.ok(i < 5, 'offline storage is never ready')
  await p.goto('about:blank'); await p.goto(`${url}#/lexikon/active-directory`)
}
await p.reload(); await p.waitForFunction(() => !!navigator.serviceWorker.controller)
const files = await p.evaluate(async () => { const [k] = await caches.keys(); return [k, (await (await caches.open(k)).keys()).length] })
assert.ok(files[0].startsWith(`it-kompass-${version}-`) && files[1] > 10, `${files}`)
console.log(`ok      offline storage: ${files[1]} files in ${files[0]}`)
// Playwright's offline switch makes WebKit fail before the service worker is asked. There the
// offline mode is covered by e2e/run.mjs, which really takes its server away.
if (engine !== 'webkit') await ctx.setOffline(true)
await p.reload(); await p.goto(`${url}#/labor/monitoring`); await p.locator('.sim').waitFor()
await p.goto(`${url}#/favoriten`); await p.getByRole('link', { name: /Active Directory/ }).first().waitFor()
console.log(`ok      ${engine === 'webkit' ? 'simulation opens' : 'works offline'}, progress is there`)
assert.deepEqual(problems, [])
await browser.close()
