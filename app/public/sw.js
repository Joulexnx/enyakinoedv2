// Tek service worker: bildirimler (OneSignal) + internetsiz çalışma.
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

const CACHE = 'en-yakin-oed-v4';
// İnternet yokken de açılması gereken sayfalar (OED listesi uygulama paketinin içinde)
const PAGES = [
  '/',
  '/rehber/oed-nasil-kullanilir',
  '/rehber/kalp-masaji-nasil-yapilir',
  '/rehber/bebek-ve-cocukta-kalp-masaji',
  '/rehber/heimlich-manevrasi',
];
const STATIC = ['/manifest.json', '/icon.svg', '/favicon-32.png', '/launchericon-192x192.png', '/launchericon-512x512.png'];

// Kurulumda ana sayfayı ve onun JS/CSS dosyalarını önbelleğe al
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(STATIC).catch(() => {});
      for (const url of PAGES) {
        try {
          const res = await fetch(url, { cache: 'no-cache' });
          if (!res.ok) continue;
          const html = await res.clone().text();
          await cache.put(url, res);
          const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
          await cache.addAll([...new Set(assets)]).catch(() => {});
        } catch {
          /* çevrimdışı kurulum: bir sonraki açılışta tamamlanır */
        }
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

const put = (req, res) => {
  if (res && res.status === 200 && res.type === 'basic') {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // harita döşemeleri, OneSignal vb. tarayıcıya kalsın

  // Sayfalar: önce ağ; yoksa önbellekteki aynı sayfa, o da yoksa ana sayfa (uygulama adresi kendisi çözer)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => put(new Request(url.pathname), res))
        .catch(async () => (await caches.match(url.pathname)) || (await caches.match('/')))
    );
    return;
  }

  // Uygulama sürüm bilgisi her zaman canlı okunur (güncelleme şeridi)
  if (url.pathname === '/app-version.json') return;

  // Sürüm adlı dosyalar değişmez: önce önbellek
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => put(req, res))));
    return;
  }

  // API: yalnızca onaylı OED listesi çevrimdışı yedeklenir; diğerleri her zaman canlı
  if (url.pathname.startsWith('/api/')) {
    if (url.pathname === '/api/oeds') {
      event.respondWith(fetch(req).then((res) => put(req, res)).catch(() => caches.match(req)));
    }
    return;
  }

  // Diğer dosyalar (görseller vb.): önbellekten hemen ver, arkada yenile
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => put(req, res)).catch(() => hit);
      return hit || net;
    })
  );
});
