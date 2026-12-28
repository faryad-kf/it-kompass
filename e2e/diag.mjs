import { webkit } from 'playwright'
import { mkdtempSync } from 'node:fs'
const url = 'https://faryad-kf.github.io/it-kompass/'
const state = (p, ms = 12000) => p.evaluate(ms => Promise.race([navigator.serviceWorker.ready.then(() => 'ready'), new Promise(ok => setTimeout(async () => { const r = await navigator.serviceWorker.getRegistration(); ok('STUCK ' + (r?.installing?.state ?? '-') + ' caches ' + (await caches.keys()).length) }, ms))]), ms)
let stuck = 0
for (let i = 0; i < 48 && stuck < 5; i++) {
  const delay = [0, 30, 60, 90, 120, 160, 200, 260][i % 8], dir = mkdtempSync('/tmp/wk')
  let c = await webkit.launchPersistentContext(dir), p = await c.newPage(), out = ''
  try {
    await p.goto(url + '#/einstellungen'); await p.getByText('Version 1.0.1.').waitFor()
    await p.goto(url + '#/lexikon/active-directory'); await p.waitForTimeout(delay); await p.reload()
    await p.getByRole('heading', { level: 1, name: 'Active Directory' }).waitFor()
    await p.getByRole('button', { name: 'Merken' }).click()
    out = await state(p)
    if (out !== 'ready') {
      stuck++
      const q = await c.newPage(); await q.goto(url); out += ' | new tab: ' + await state(q)
      await c.close(); c = await webkit.launchPersistentContext(dir); p = await c.newPage(); await p.goto(url); out += ' | browser restarted: ' + await state(p)
    }
  } catch (e) { out += ' ERR ' + e.message.split('\n')[0] }
  await Promise.race([c.close(), new Promise(r => setTimeout(r, 5000))])
  console.log('RES', i, 'delay', delay, out)
}
process.exit(0)
