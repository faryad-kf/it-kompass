// Checks the published site: URL=https://… BROWSER=chromium|firefox|webkit npm run test:live
import * as playwright from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const url = process.env.URL, version = JSON.parse(await readFile('package.json', 'utf8')).version
const browser = await playwright[process.env.BROWSER ?? 'chromium'].launch()
const ctx = await browser.newContext({ locale: 'de-DE' }), p = await ctx.newPage()
const problems = []
p.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()) })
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
await p.evaluate(() => navigator.serviceWorker.ready)
await p.reload(); await p.waitForFunction(() => !!navigator.serviceWorker.controller)
const files = await p.evaluate(async () => { const [k] = await caches.keys(); return [k, (await (await caches.open(k)).keys()).length] })
assert.ok(files[0].startsWith(`it-kompass-${version}-`) && files[1] > 10, `${files}`)
console.log(`ok      offline storage: ${files[1]} files in ${files[0]}`)
await ctx.setOffline(true)
await p.reload(); await p.goto(`${url}#/labor/monitoring`); await p.locator('.sim').waitFor()
await p.goto(`${url}#/favoriten`); await p.getByRole('link', { name: /Active Directory/ }).first().waitFor()
console.log('ok      works offline, progress is there')
assert.deepEqual(problems, [])
await browser.close()
