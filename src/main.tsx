import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/app.css'
import { App } from './App'
import { init } from './storage/store'

/** Offers a new version instead of swapping files under a running lesson. */
function useUpdate() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  useEffect(() => {
    if (__DEV__ || __SINGLE__ || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('./sw.js').then(reg => {
      if (!reg) return
      const check = () => { if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting) }
      check()
      reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check))
      // An installed app can stay open for days: look for a new version when it comes back to the front.
      let last = Date.now()
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && Date.now() - last > 3_600_000) { last = Date.now(); reg.update().catch(() => {}) }
      })
    }).catch(e => console.warn('IT-Kompass: offline mode unavailable.', e))
  }, [])
  return waiting && (() => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    waiting.postMessage('activate')
  })
}

function Root() {
  const update = useUpdate()
  return <App update={update} />
}

await init()
createRoot(document.getElementById('root')!).render(<Root />)
