import type { CapacitorConfig } from '@capacitor/cli';

// Play'deki mevcut uygulamanın paket adı (eski TWA). Değiştirilirse Play'de yeni uygulama sayılır.
const config: CapacitorConfig = {
  appId: 'tr.com.enyakinoed.twa',
  appName: 'En Yakın OED',
  webDir: 'dist',
  android: {
    // Hata ayıklama için WebView'ı Chrome'dan incelemeye kapalı tut (yalnız debug derlemede açık)
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    // fetch/XHR yerel katmandan gider: site API'sine CORS takılmadan erişilir
    CapacitorHttp: { enabled: true },
  },
};

export default config;
