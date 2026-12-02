import { Capacitor } from '@capacitor/core'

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
