import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
// Harita stilleri pakette: ayrı bir CDN isteği sayfanın ilk çizimini geciktirmesin
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.tsx'
import { installBackButton, installNativeFetchShim, isNativeApp } from './lib/native'
import { setupNativePush } from './lib/onesignal'

installNativeFetchShim()
installBackButton()

createRoot(document.getElementById('root')!).render(
  <App />
)

// Açılış logosu (yalnız uygulamada görünür): sayfa çizilince kısa bir anda kaybolur. Acil durumda bekletmemek için
// en fazla açılıştan ~0,7 sn sonrasına kadar kalır.
{
  const splash = document.getElementById('acilis')
  if (splash && splash.style.display !== 'none') {
    const hide = () => {
      splash.style.opacity = '0'
      splash.style.pointerEvents = 'none'
      window.setTimeout(() => splash.remove(), 400)
    }
    requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(hide, Math.max(0, 700 - performance.now()))))
  } else splash?.remove()
}

// Mobil uygulamada bildirimler (ilk açılışta izin sorulur)
setupNativePush()

// Anonim ziyaret sayacı (panel → Ziyaretler); yalnız canlı site ve mobil uygulamada
if (isNativeApp || location.hostname.endsWith('enyakinoed.com.tr')) {
  fetch('/api/visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: location.pathname, source: isNativeApp ? 'app' : 'web' }),
    keepalive: true,
  }).catch(() => {})
}

// Uygulamada dosyalar zaten telefonda ve bildirimler yerel SDK ile geliyor: service worker gerekmez
if (!isNativeApp && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log(
          'Service Worker başarıyla kaydedildi:',
          registration.scope
        )
      })
      .catch((error) => {
        console.error(
          'Service Worker kaydedilemedi:',
          error
        )
      })
  })
}
