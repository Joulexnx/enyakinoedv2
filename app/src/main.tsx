import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './index.css'
import App from './App.tsx'
import { installBackButton, installNativeFetchShim, isNativeApp } from './lib/native'

installNativeFetchShim()
installBackButton()

createRoot(document.getElementById('root')!).render(
  <App />
)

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
