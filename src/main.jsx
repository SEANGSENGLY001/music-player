import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'

// Auto-update: when a new service worker is available (new deployment),
// it immediately activates and reloads all open tabs — no cache clearing needed.
registerSW({
  immediate: true,
  onRegisteredSW(swUrl, r) {
    // Poll for updates every 60 seconds while the app is open
    if (r) {
      setInterval(async () => {
        if (!(!r.installing && navigator)) return
        if (('connection' in navigator) && !navigator.onLine) return
        const resp = await fetch(swUrl, { cache: 'no-store', headers: { cache: 'no-store', 'cache-control': 'no-cache' } })
        if (resp?.status === 200) await r.update()
      }, 60 * 1000)
    }
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
