// Derleme sonrası: arama motorları için her sayfanın içerikli HTML'ini ve sitemap.xml'i üretir.
// React yüklenince #root içeriği aynı bilgiyi gösteren uygulama ile değiştirilir.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://www.enyakinoed.com.tr';

// TypeScript veri dosyalarını tek modül olarak derleyip içe aktar
const tmp = join(root, 'node_modules', '.prerender-data.mjs');
await build({
  stdin: {
    contents: `export { OED_LOCATIONS } from './src/data/oed-locations';
export { FAQ } from './src/data/faq';
export { oedSlug } from './src/lib/oedLink';
export { cityGroups, cityOf, citySlug, districtOf } from './src/lib/cities';`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  alias: { '@': join(root, 'src') },
  logLevel: 'error',
});
const { OED_LOCATIONS, FAQ, oedSlug, cityGroups, cityOf, citySlug } = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
rmSync(tmp);

const tpl = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const groups = cityGroups(OED_LOCATIONS);
const today = new Date().toISOString().slice(0, 10);

// Yüklenme sırasında içerik kısa süre görünmesin: React 2 sn içinde yerini alır; JS yoksa metin görünür kalır.
const PRE_STYLE = `<style>#pre{max-width:900px;margin:0 auto;padding:110px 18px 60px;font-family:Inter,system-ui,sans-serif;line-height:1.6;opacity:0;animation:pre-goster 0s 2s forwards}#pre a{color:#d7263d}@keyframes pre-goster{to{opacity:1}}</style>`;

function page({ path, title, description, ld, body }) {
  const url = SITE + path;
  let h = tpl
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`);
  if (ld) h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  h = h.replace('</head>', `${PRE_STYLE}</head>`).replace('<div id="root"></div>', `<div id="root"><div id="pre">${body}</div></div>`);
  const file = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, h);
  return path;
}

const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});
const cityLinks = groups.map((g) => `<a href="/oed-noktalari/${g.slug}">${esc(g.name)} OED noktaları</a> (${g.oeds.length})`).join(' · ');
const total = OED_LOCATIONS.length;
const urls = [];

// ---- Ana sayfa
const faqHtml = FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
urls.push(page({
  path: '/',
  title: 'En Yakın OED – En Yakın Şok Cihazı (Defibrilatör) Haritası',
  description: "Ani kalp durmasında en yakın OED'yi (AED / şok cihazı) saniyeler içinde bulun. Türkiye geneli harita, 112 ve sesli kalp masajı rehberi. Ücretsiz.",
  body: `<h1>Birisi yere yığıldıysa önce 112, sonra en yakın OED</h1>
<p>En Yakın OED, ani kalp durmasında size en yakın <strong>otomatik eksternal defibrilatörü (OED, AED, şok cihazı)</strong> saniyeler içinde bulan ücretsiz bir web uygulamasıdır. Türkiye genelinde ${total} kayıtlı noktayı haritada gösterir, yürüme süresini hesaplar ve tek dokunuşla yol tarifi verir. Uygulama indirmeden tarayıcıdan çalışır; Türkçe, İngilizce ve Arapça kullanılabilir.</p>
<p><a href="tel:112">Acil durumda hemen 112'yi arayın.</a></p>
<h2>En yakın OED'yi bulun</h2>
<p>“En yakın OED'yi bul” düğmesine bastığınızda konumunuza en yakın cihazlar mesafeye göre sıralanır. Konum izni vermek istemezseniz adres, mahalle veya ilçe yazarak da arama yapabilirsiniz. Her cihazın açık olduğu saatler ve konum notları kendi sayfasında yer alır.</p>
<h2>Acil durum modu ve sesli kalp masajı rehberi</h2>
<p>Acil durum modu 112'yi aramanızı, en yakın OED'ye yol tarifi almanızı ve yakındaki gönüllüleri çağırmanızı tek ekranda toplar. Sesli kalp masajı rehberi dakikada 110 bası ritmini sayar ve ne yapmanız gerektiğini adım adım söyler.</p>
<h2>Gönüllü olun</h2>
<p>İlk yardım biliyorsanız gönüllü olarak kaydolun; yaklaşık 1 kilometre içinde biri yardım istediğinde telefonunuza bildirim gelir. “Geliyorum” dediğinizde ilk gönüllü olay yerine yönlendirilir, ikinci gönüllüden en yakın OED'yi getirmesi istenir.</p>
<h2>OED ekleyin</h2>
<p>Haritada olmayan bir cihaz biliyorsanız fotoğrafıyla ekleyin; onaylandıktan sonra haritada görünür. Her OED'nin paylaşılabilir bir sayfası ve cihazın yanına asılabilecek QR kodlu afişi vardır.</p>
<h2>Şehirlere göre OED noktaları</h2>
<p>${cityLinks}</p>
<h2>Sık sorulan sorular</h2>${faqHtml}
<p><a href="/ilk-yardim-kurslari">İlk yardım kursları</a> · <a href="/gizlilik-politikasi">Gizlilik politikası</a></p>`,
}));

// ---- Tüm şehirler
urls.push(page({
  path: '/oed-noktalari',
  title: 'Türkiye OED Noktaları – Şehir Şehir Şok Cihazı Listesi | En Yakın OED',
  description: `Türkiye genelinde ${total} otomatik eksternal defibrilatör (OED/AED) noktası: ${groups.slice(0, 6).map((g) => g.name).join(', ')} ve daha fazlası. Adres, saat ve yol tarifi.`,
  ld: { '@context': 'https://schema.org', ...crumbs([['Ana Sayfa', '/'], ['OED noktaları', '/oed-noktalari']]) },
  body: `<h1>Türkiye OED noktaları</h1><p>Şehir şehir kayıtlı ${total} otomatik eksternal defibrilatör (OED). Bir şehir seçin; her cihazın adresi, açık olduğu saatler ve yol tarifi kendi sayfasında.</p><ul>${groups.map((g) => `<li><a href="/oed-noktalari/${g.slug}">${esc(g.name)} OED noktaları</a> – ${g.oeds.length} cihaz</li>`).join('')}</ul><p><a href="tel:112">Acil durumda önce 112'yi arayın.</a></p>`,
}));

// ---- Şehir sayfaları
for (const g of groups) {
  const path = `/oed-noktalari/${g.slug}`;
  urls.push(page({
    path,
    title: `${g.name} OED Noktaları – En Yakın Şok Cihazı (Defibrilatör) | En Yakın OED`,
    description: `${g.name} genelinde ${g.oeds.length} OED (AED / şok cihazı) noktası: ${g.oeds.slice(0, 3).map((o) => o.name.replace(/ OED$/, '')).join(', ')}… Adres, saat ve yol tarifi.`,
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        crumbs([['Ana Sayfa', '/'], ['OED noktaları', '/oed-noktalari'], [g.name, path]]),
        { '@type': 'ItemList', name: `${g.name} OED noktaları`, numberOfItems: g.oeds.length, itemListElement: g.oeds.map((o, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/oed/${oedSlug(o)}`, name: o.name })) },
      ],
    },
    body: `<p><a href="/">Ana Sayfa</a> / <a href="/oed-noktalari">OED noktaları</a> / ${esc(g.name)}</p><h1>${esc(g.name)} OED noktaları</h1><p>${esc(g.name)} genelinde kayıtlı ${g.oeds.length} otomatik eksternal defibrilatör (OED / AED / şok cihazı). Konumunuza en yakın olanı bulmak için <a href="/">En Yakın OED</a> ana sayfasındaki “En yakın OED'yi bul” düğmesini kullanın.</p><p><a href="tel:112">Acil durumda önce 112'yi arayın.</a></p><ul>${g.oeds.map((o) => `<li><a href="/oed/${oedSlug(o)}">${esc(o.name)}</a> – ${esc(o.address)} · ${esc(o.hours)}</li>`).join('')}</ul><h2>Diğer şehirler</h2><p>${cityLinks}</p>`,
  }));
}

// ---- OED sayfaları
const R = 6371000, rad = Math.PI / 180;
const mesafe = (a, b) => R * Math.hypot((b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad), (b.lat - a.lat) * rad);
for (const o of OED_LOCATIONS) {
  const path = `/oed/${oedSlug(o)}`;
  const city = cityOf(o);
  const near = OED_LOCATIONS.filter((x) => x.id !== o.id).map((x) => ({ x, d: mesafe(o, x) })).filter((n) => n.d < 30000).sort((a, b) => a.d - b.d).slice(0, 6);
  const parts = o.address.split(',').map((s) => s.trim());
  urls.push(page({
    path,
    title: `${o.name} – ${o.address} | En Yakın OED`,
    description: `${o.name}: ${o.address} adresindeki otomatik eksternal defibrilatör (OED/AED). Açık olduğu saat: ${o.hours}. Konum, yol tarifi ve QR afişi.`,
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        crumbs([['Ana Sayfa', '/'], ['OED noktaları', '/oed-noktalari'], [city, `/oed-noktalari/${citySlug(city)}`], [o.name, path]]),
        {
          '@type': 'Place',
          name: o.name,
          description: `Otomatik eksternal defibrilatör (OED / AED). ${o.note || ''}`.trim(),
          url: SITE + path,
          address: { '@type': 'PostalAddress', streetAddress: parts.slice(0, -2).join(', ') || undefined, addressLocality: parts.length > 1 ? parts[parts.length - 2] : undefined, addressRegion: city, addressCountry: 'TR' },
          geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng },
          hasMap: `https://www.google.com/maps/search/?api=1&query=${o.lat},${o.lng}`,
        },
      ],
    },
    body: `<p><a href="/">Ana Sayfa</a> / <a href="/oed-noktalari">OED noktaları</a> / <a href="/oed-noktalari/${citySlug(city)}">${esc(city)}</a></p><h1>${esc(o.name)}</h1><p>Otomatik eksternal defibrilatör (OED / AED) · ${esc(o.address)}</p><p>Açık olduğu saat: ${esc(o.hours)}</p>${o.note ? `<p>${esc(o.note)}</p>` : ''}<p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${o.lat},${o.lng}&amp;travelmode=walking">Yol tarifi al</a> · <a href="tel:112">112'yi ara</a></p><p>Biri yere yığıldıysa önce 112'yi arayın, sonra kalp masajına başlayın. OED'yi açınca sesli talimatları izleyin.</p>${near.length ? `<h2>Yakındaki diğer OED'ler</h2><ul>${near.map(({ x, d }) => `<li><a href="/oed/${oedSlug(x)}">${esc(x.name)}</a> – ${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'}</li>`).join('')}</ul>` : ''}`,
  }));
}

// ---- Diğer sayfalar (yalnızca başlık/açıklama; içerik React'te)
urls.push(page({
  path: '/ilk-yardim-kurslari',
  title: 'İlk Yardım Kursları – Sertifikalı Eğitim Merkezleri | En Yakın OED',
  description: 'İlinizdeki sertifikalı ilk yardım kurslarını ve eğitim merkezlerini bulun, tarih seçip başvurun. Kalp masajı ve OED kullanımını öğrenin.',
  body: '<h1>İlk yardım kursları</h1><p>İlinizdeki sertifikalı ilk yardım eğitim merkezlerini bulun ve başvurun. Temel ilk yardım eğitiminde kalp masajı ve OED kullanımı uygulamalı öğretilir.</p>',
}));
urls.push(page({
  path: '/gizlilik-politikasi',
  title: 'Gizlilik Politikası | En Yakın OED',
  description: 'En Yakın OED gizlilik politikası: konum, gönüllü bilgileri ve tarayıcı depolama verilerinin nasıl kullanıldığı.',
  body: '<h1>Gizlilik politikası</h1><p>En Yakın OED konum, gönüllü ve tarayıcı verilerini nasıl kullandığını bu sayfada açıklar.</p>',
}));

// ---- sitemap.xml
const pri = (p) => (p === '/' ? '1.0' : p.startsWith('/oed-noktalari') ? '0.8' : p.startsWith('/oed/') ? '0.6' : '0.5');
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod><priority>${pri(p)}</priority></url>`)
    .join('\n')}\n</urlset>\n`
);
console.log(`prerender: ${urls.length} sayfa + sitemap.xml`);
