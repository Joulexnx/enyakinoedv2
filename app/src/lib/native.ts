import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'

/**
 * Mobil uygulamada saat ve alt gezinme çubuğu simgelerini temaya uydurur.
 * Çubukların zemini sayfanın kendisi (viewport-fit=cover + safe-area); Android 15+ zemin rengi ayarlatmıyor.
 */
export function setNativeStatusBar(dark: boolean) {
  if (!isNativeApp) return
  // Dark = koyu zemin üzerinde açık renk simgeler
  SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}

/**
 * Android geri tuşu: önce sayfa geçmişinde geri gider (açık pencere, önceki sayfa);
 * geçmiş bitince uygulamayı kapatır. Eklenti olmadan uygulama ilk basışta kapanıyordu.
 */
export function installBackButton() {
  if (!isNativeApp) return
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back()
    else App.exitApp()
  })
}

/** Mobil uygulamada (Capacitor) mı çalışıyoruz? */
export const isNativeApp = Capacitor.isNativePlatform()

/** Canlı site: uygulama içindeki göreli /api/ çağrıları buraya gider. */
export const SITE_ORIGIN = 'https://www.enyakinoed.com.tr'

/**
 * Uygulamada sayfa dosyaları telefondan yüklenir (https://localhost), sunucu fonksiyonları
 * ise sitede. '/api/...' ile başlayan fetch çağrılarını canlı siteye yönlendirir; web'de hiçbir şey yapmaz.
 */
export function installNativeFetchShim() {
  if (!isNativeApp) return
  const original = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/api/')) {
      return original(SITE_ORIGIN + input, init)
    }
    return original(input, init)
  }
}
