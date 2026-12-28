import { webkit } from 'playwright'
const url = 'https://faryad-kf.github.io/it-kompass/'
const state = p => p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => 'ready'), new Promise(ok => setTimeout(async () => { const r = await navigator.serviceWorker.getRegistration(); ok('STUCK ' + (r?.installing?.state ?? '-') + ' caches ' + (await caches.keys()).length) }, 20000))]))
const run = async (name, first) => {
  const b = await webkit.launch(), c = await b.newContext(), p = await c.newPage(), bad = []
  p.on('requestfailed', r => bad.push(r.url().split('/').pop() + ' ' + r.failure()?.errorText))
  const t = Date.now()
  let s; try { await first(p); s = await state(p) } catch (e) { s = 'ERR ' + e.message.split('\n')[0] }
  let again = ''
  if (s.startsWith('STUCK')) { await b.close(); again = 'browser closed' }
  else await b.close()
  console.log('RES', name, s, Date.now() - t, 'ms', again, bad.slice(0, 3).join('; '))
}
const shown = p => p.getByText('Version 1.0.1.').waitFor()
for (let i = 0; i < 5; i++) {
  await run('A plain visit', async p => { await p.goto(url + '#/einstellungen'); await shown(p) })
  await run('B reload at once', async p => { await p.goto(url + '#/einstellungen'); await shown(p); await p.reload() })
  await run('C reload after 5 s', async p => { await p.goto(url + '#/einstellungen'); await shown(p); await p.waitForTimeout(5000); await p.reload() })
  await run('D route change only', async p => { await p.goto(url + '#/einstellungen'); await shown(p); await p.goto(url + '#/lexikon/dns') })
}
