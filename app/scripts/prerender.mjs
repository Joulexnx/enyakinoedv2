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
export { cityGroups, districtGroups } from './src/lib/cities';
export { DICT } from './src/i18n/dict';
export { GUIDES } from './src/data/guides';
export { PRESS_TEXT } from './src/data/press';
`,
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
const { OED_LOCATIONS, FAQ, oedSlug, cityGroups, districtGroups, DICT, GUIDES, PRESS_TEXT } = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
rmSync(tmp);

const tpl = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const today = new Date().toISOString().slice(0, 10);

// Yüklenme sırasında içerik kısa süre görünmesin: React 2 sn içinde yerini alır; JS yoksa metin görünür kalır.
const PRE_STYLE = `<style>#pre{max-width:900px;margin:0 auto;padding:110px 18px 60px;font-family:Inter,system-ui,sans-serif;line-height:1.6;opacity:0;animation:pre-goster 0s 2s forwards}#pre a{color:#d7263d}@keyframes pre-goster{to{opacity:1}}</style>`;

const tooLong = [];
const OG_LOCALE = { tr: 'tr_TR', en: 'en_US', ar: 'ar_AR' };
// Türkçe metni sözlükten (src/i18n/dict.ts) çevirir; sözlükte yoksa hata verir (yanlış dilde sayfa üretmesin)
const T = (lang, s, vars) => {
  let out = s;
  if (lang !== 'tr') {
    const row = DICT[s];
    if (!row) throw new Error(`çeviri yok (${lang}): ${s}`);
    out = row[lang === 'en' ? 0 : 1];
  }
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
};
/** alternates: { tr: '/x', en: '/en/x', ar: '/ar/x' } → hreflang etiketleri (x-default Türkçe) */
function page({ path, title, description, ld, body, lang = 'tr', alternates }) {
  if (title.length > 60 || description.length > 160) tooLong.push(`${path} (${title.length}/${description.length})`);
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
  if (lang !== 'tr') {
    h = h
      .replace('<html lang="tr">', `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>`)
      .replace('<meta property="og:locale" content="tr_TR" />', `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`);
    if (!h.includes(`<html lang="${lang}"`)) throw new Error('html lang değiştirilemedi');
  }
  if (alternates) {
    const links = Object.entries(alternates).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${p}" />`).join('\n    ');
    h = h.replace(/(<link rel="canonical"[^>]*>)/, `$1
    ${links}
    <link rel="alternate" hreflang="x-default" href="${SITE}${alternates.tr}" />`);
  }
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
const total = OED_LOCATIONS.length;
// Arama sonucunda kesilmesin: başlık en fazla 60, açıklama en fazla 155 karakter
const fitTitle = (...options) => options.find((t) => t.length <= 60) || options[options.length - 1].slice(0, 59) + '…';
const fitDesc = (d) => (d.length <= 155 ? d : d.slice(0, d.lastIndexOf(' ', 152)).replace(/[,;:–-]$/, '') + '…');
const groups = cityGroups(OED_LOCATIONS);
const guideLinks = GUIDES.map((x) => `<a href="/rehber/${x.slug}">${esc(x.title)}</a>`).join(' · ');
const cityLinks = groups.map((g) => `<a href="/oed-noktalari/${g.slug}">${esc(g.name)} OED noktaları</a>`).join(' · ');
const urls = [];

// ---- Ana sayfa
const faqHtml = FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
const homeBody = (g) => `<h1>${g ? `${esc(g.name)} OED noktaları – önce 112, sonra OED` : 'Birisi yere yığıldıysa önce 112, sonra en yakın OED'}</h1>
<p>En Yakın OED, ani kalp durmasında size en yakın <strong>otomatik eksternal defibrilatörü (OED, AED, şok cihazı)</strong> saniyeler içinde bulan ücretsiz bir web uygulamasıdır. ${g ? `${esc(g.name)} genelinde ${g.oeds.length}, Türkiye genelinde ${total} kayıtlı noktayı` : `Türkiye genelinde ${total} kayıtlı noktayı`} haritada gösterir, yürüme süresini hesaplar ve tek dokunuşla yol tarifi verir. Uygulama indirmeden tarayıcıdan çalışır; Türkçe, İngilizce ve Arapça kullanılabilir.</p>
<p><a href="tel:112">Acil durumda hemen 112'yi arayın.</a></p>
${g ? `<h2>${esc(g.name)} genelindeki ${g.oeds.length} OED</h2><ul>${g.oeds.map((o) => `<li><a href="/oed/${oedSlug(o)}">${esc(o.name)}</a> – ${esc(o.address)} · ${esc(o.hours)}</li>`).join('')}</ul>` : ''}
<h2>En yakın OED'yi bulun</h2>
<p>“En yakın OED'yi bul” düğmesine bastığınızda konumunuza en yakın cihazlar mesafeye göre sıralanır. Konum izni vermek istemezseniz adres, mahalle veya ilçe yazarak da arama yapabilirsiniz. Her cihazın açık olduğu saatler ve konum notları kendi sayfasında yer alır.</p>
<h2>Acil durum modu ve sesli kalp masajı rehberi</h2>
<p>Acil durum modu 112'yi aramanızı, en yakın OED'ye yol tarifi almanızı ve yakındaki gönüllüleri çağırmanızı tek ekranda toplar. Sesli kalp masajı rehberi dakikada 110 bası ritmini sayar ve ne yapmanız gerektiğini adım adım söyler.</p>
<h2>Gönüllü olun</h2>
<p>İlk yardım biliyorsanız gönüllü olarak kaydolun; yaklaşık 1 kilometre içinde biri yardım istediğinde telefonunuza bildirim gelir. “Geliyorum” dediğinizde ilk gönüllü olay yerine yönlendirilir, ikinci gönüllüden en yakın OED'yi getirmesi istenir.</p>
<h2>OED ekleyin</h2>
<p>Haritada olmayan bir cihaz biliyorsanız fotoğrafıyla ekleyin; onaylandıktan sonra haritada görünür. Her OED'nin paylaşılabilir bir sayfası ve cihazın yanına asılabilecek QR kodlu afişi vardır.</p>
<h2>Sık sorulan sorular</h2>${faqHtml}
<p>OED noktaları: ${cityLinks}</p>
<h2>İlk yardım rehberleri</h2><p>${guideLinks} · <a href="/ilk-yardim-testi">İlk yardım testi</a></p>
<p><a href="/ilk-yardim-kurslari">İlk yardım kursları</a> · <a href="/basin">Basın kiti</a> · <a href="/gizlilik-politikasi">Gizlilik politikası</a> · <a href="/veri-silme">Verilerimi sil</a> · <a href="https://www.instagram.com/basoftworks/" rel="noopener">Instagram</a></p>`;
urls.push(page({
  path: '/',
  alternates: { tr: '/', en: '/en', ar: '/ar' },
  title: 'En Yakın OED – En Yakın Şok Cihazı (Defibrilatör) Haritası',
  description: "Ani kalp durmasında en yakın OED'yi (AED / şok cihazı) saniyeler içinde bulun. Türkiye geneli harita, 112 ve sesli kalp masajı rehberi. Ücretsiz.",
  body: homeBody(null),
}));

// ---- Şehir sayfaları (ana sayfanın aynısı + şehir başlığı, haritası ve listesi) ve en az 3 OED'li ilçeler
const L = (lang, p) => (lang === 'tr' ? p : `/${lang}${p === '/' ? '' : p}`);
const alt = (p) => ({ tr: p, en: L('en', p), ar: L('ar', p) });
const districtLinks = (city, self) => {
  const ds = districtGroups(city).filter((d) => d.slug !== self);
  return ds.length ? `<h2>${esc(city.name)} ilçeleri</h2><p>${ds.map((d) => `<a href="/oed-noktalari/${d.slug}">${esc(d.name)} OED noktaları</a> (${d.oeds.length})`).join(' · ')}</p>` : '';
};
const cityPage = (g, parent) => {
  const path = `/oed-noktalari/${g.slug}`;
  urls.push(page({
    path,
    title: fitTitle(`${g.name} OED Noktaları – En Yakın Şok Cihazı | En Yakın OED`, `${g.name} OED Noktaları – En Yakın Defibrilatör`, `${g.name} OED Noktaları | En Yakın OED`),
    description: fitDesc(`${g.name} genelindeki ${g.oeds.length} OED (AED / şok cihazı) noktası haritada. Size en yakın olanı bulun, yürüme süresini görün, yol tarifi alın.`),
    alternates: parent ? undefined : alt(path),
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        crumbs([['Ana Sayfa', '/'], ...(parent ? [[`${parent.name} OED noktaları`, `/oed-noktalari/${parent.slug}`]] : []), [`${g.name} OED noktaları`, path]]),
        { '@type': 'ItemList', name: `${g.name} OED noktaları`, numberOfItems: g.oeds.length, itemListElement: g.oeds.map((o, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/oed/${oedSlug(o)}`, name: o.name })) },
      ],
    },
    body: (parent ? `<p><a href="/">Ana Sayfa</a> / <a href="/oed-noktalari/${parent.slug}">${esc(parent.name)} OED noktaları</a></p>` : '') + homeBody(g) + districtLinks(parent || g, g.slug),
  }));
};
for (const g of groups) {
  cityPage(g);
  for (const d of districtGroups(g)) cityPage(d, g);
}

// ---- İngilizce ve Arapça: ana sayfa ve şehir sayfaları (/en, /ar). Metinler src/i18n/dict.ts sözlüğünden.
const LX = {
  en: {
    title: 'En Yakın OED – Nearest AED (Defibrillator) Map of Turkey',
    desc: 'Find the nearest AED (defibrillator) in Turkey in seconds during sudden cardiac arrest. Nationwide map, 112 and a voice-guided CPR coach. Free.',
    cityTitle: (n) => fitTitle(`${n} AED Locations – Nearest Defibrillator | En Yakın OED`, `${n} AED Locations | En Yakın OED`),
    cityDesc: (n, c) => fitDesc(`${c} AED (defibrillator) locations in ${n} on the map. Find the one closest to you, see the walking time and get directions.`),
    intro: (c, g) => `En Yakın OED is a free web app that finds the nearest <strong>automated external defibrillator (AED)</strong> in seconds. It shows ${g ? `${c} locations in ${esc(g.name)} and ` : ''}${total} registered locations across Turkey on a map, calculates walking time and gives directions in one tap. It runs in the browser without installing an app and is available in Turkish, English and Arabic.`,
    call: 'In an emergency, call 112 now.',
    faq: 'Frequently asked questions',
    cities: 'AED locations by city',
    home: 'Home',
    tr: 'Türkçe',
  },
  ar: {
    title: 'En Yakın OED – خريطة أقرب جهاز صدمات (AED) في تركيا',
    desc: 'اعثر خلال ثوانٍ على أقرب جهاز صدمات كهربائية (AED) في تركيا عند توقف القلب المفاجئ. خريطة لكل تركيا، 112 ومرشد صوتي للإنعاش. مجاني.',
    cityTitle: (n) => fitTitle(`أجهزة الصدمات (AED) في ${n} | En Yakın OED`),
    cityDesc: (n, c) => fitDesc(`${c} من أجهزة الصدمات (AED) في ${n} على الخريطة. اعثر على الأقرب إليك واعرف وقت المشي واحصل على الاتجاهات.`),
    intro: (c, g) => `En Yakın OED تطبيق ويب مجاني يجد خلال ثوانٍ أقرب <strong>جهاز صدمات كهربائية آلي خارجي (AED)</strong>. يعرض على الخريطة ${g ? `${c} جهازاً في ${esc(g.name)} و` : ''}${total} موقعاً مسجلاً في أنحاء تركيا، ويحسب وقت المشي ويعطي الاتجاهات بلمسة واحدة. يعمل في المتصفح دون تنزيل تطبيق، وهو متاح بالتركية والإنجليزية والعربية.`,
    call: 'في حالة الطوارئ اتصل بـ 112 الآن.',
    faq: 'الأسئلة الشائعة',
    cities: 'أجهزة الصدمات حسب المدينة',
    home: 'الرئيسية',
    tr: 'Türkçe',
  },
};
for (const lang of ['en', 'ar']) {
  const x = LX[lang];
  const cityLinksL = groups.map((g) => `<a href="${L(lang, `/oed-noktalari/${g.slug}`)}">${esc(g.name)}</a> (${g.oeds.length})`).join(' · ');
  const faqLd = { '@type': 'FAQPage', inLanguage: lang, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: T(lang, q), acceptedAnswer: { '@type': 'Answer', text: T(lang, a) } })) };
  const bodyL = (g) => `${g ? `<p><a href="${L(lang, '/')}">${x.home}</a></p>` : ''}<h1>${g ? `${esc(g.name)} – ${T(lang, 'OED noktaları')}` : `${T(lang, 'Birisi yere yığıldıysa')}: ${T(lang, 'önce 112, sonra OED.')}`}</h1>
<p>${x.intro(g?.oeds.length, g)}</p>
<p>${esc(T(lang, "Türkiye'de size en yakın otomatik eksternal defibrilatörü (OED) saniyeler içinde bulun. Erken kalp masajı ve OED, hayatta kalma şansını iki-üç katına çıkarabilir."))}</p>
<p><a href="tel:112">${x.call}</a></p>
${g ? `<h2>${esc(T(lang, '{city} genelindeki {n} OED', { city: g.name, n: g.oeds.length }))}</h2><ul>${g.oeds.map((o) => `<li><a href="/oed/${oedSlug(o)}">${esc(o.name)}</a> – ${esc(o.address)}</li>`).join('')}</ul>` : ''}
<h2>${x.faq}</h2>${FAQ.map(([q, a]) => `<h3>${esc(T(lang, q))}</h3><p>${esc(T(lang, a))}</p>`).join('')}
<h2>${x.cities}</h2><p>${cityLinksL}</p>
<p><a href="${g ? `/oed-noktalari/${g.slug}` : '/'}" hreflang="tr">${x.tr}</a> · <a href="${L(lang === 'en' ? 'ar' : 'en', g ? `/oed-noktalari/${g.slug}` : '/')}">${lang === 'en' ? 'العربية' : 'English'}</a></p>`;
  urls.push(page({
    path: L(lang, '/'),
    lang,
    title: x.title,
    description: x.desc,
    alternates: alt('/'),
    ld: [JSON.parse(tpl.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).find((n) => n['@type'] === 'WebSite'), { '@context': 'https://schema.org', ...faqLd }],
    body: bodyL(null),
  }));
  for (const g of groups) {
    const p = `/oed-noktalari/${g.slug}`;
    urls.push(page({
      path: L(lang, p),
      lang,
      title: x.cityTitle(g.name),
      description: x.cityDesc(g.name, g.oeds.length),
      alternates: alt(p),
      ld: {
        '@context': 'https://schema.org',
        '@graph': [
          crumbs([[x.home, L(lang, '/')], [`${g.name}`, L(lang, p)]]),
          { '@type': 'ItemList', name: `${g.name} AED`, numberOfItems: g.oeds.length, itemListElement: g.oeds.map((o, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/oed/${oedSlug(o)}`, name: o.name })) },
        ],
      },
      body: bodyL(g),
    }));
  }
}

// ---- OED sayfaları
const R = 6371000, rad = Math.PI / 180;
const mesafe = (a, b) => R * Math.hypot((b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad), (b.lat - a.lat) * rad);
for (const o of OED_LOCATIONS) {
  const path = `/oed/${oedSlug(o)}`;
  const near = OED_LOCATIONS.filter((x) => x.id !== o.id).map((x) => ({ x, d: mesafe(o, x) })).filter((n) => n.d < 30000).sort((a, b) => a.d - b.d).slice(0, 6);
  const parts = o.address.split(',').map((s) => s.trim());
  urls.push(page({
    path,
    title: fitTitle(`${o.name} – ${parts.slice(-2).join(', ')} | En Yakın OED`, `${o.name} – ${parts[parts.length - 1]} | En Yakın OED`, `${o.name} | En Yakın OED`, o.name),
    description: fitDesc(`${o.name} (${o.address}): otomatik eksternal defibrilatör (OED/AED). Saat: ${o.hours}. Konum, yol tarifi ve QR afişi.`),
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        crumbs([['Ana Sayfa', '/'], [o.name, path]]),
        {
          '@type': 'Place',
          name: o.name,
          description: `Otomatik eksternal defibrilatör (OED / AED). ${o.note || ''}`.trim(),
          url: SITE + path,
          address: { '@type': 'PostalAddress', streetAddress: parts.slice(0, -2).join(', ') || undefined, addressLocality: parts.length > 1 ? parts[parts.length - 2] : undefined, addressRegion: parts[parts.length - 1], addressCountry: 'TR' },
          geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng },
          hasMap: `https://www.google.com/maps/search/?api=1&query=${o.lat},${o.lng}`,
        },
      ],
    },
    body: `<p><a href="/">Ana Sayfa</a></p><h1>${esc(o.name)}</h1><p>Otomatik eksternal defibrilatör (OED / AED) · ${esc(o.address)}</p><p>Açık olduğu saat: ${esc(o.hours)}</p>${o.note ? `<p>${esc(o.note)}</p>` : ''}<p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${o.lat},${o.lng}&amp;travelmode=walking">Yol tarifi al</a> · <a href="tel:112">112'yi ara</a></p><p>Biri yere yığıldıysa önce 112'yi arayın, sonra kalp masajına başlayın. OED'yi açınca sesli talimatları izleyin.</p>${near.length ? `<h2>Yakındaki diğer OED'ler</h2><ul>${near.map(({ x, d }) => `<li><a href="/oed/${oedSlug(x)}">${esc(x.name)}</a> – ${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'}</li>`).join('')}</ul>` : ''}`,
  }));
}

// ---- İlk yardım rehberleri
urls.push(page({
  path: '/rehber',
  title: 'İlk Yardım Rehberleri: Kalp Masajı, OED | En Yakın OED',
  description: "Kalp masajı, OED kullanımı, bebek ve çocukta kalp masajı ve Heimlich manevrası: resimli, adım adım ilk yardım rehberleri. İnternetsiz de açılır.",
  ld: { '@context': 'https://schema.org', ...crumbs([['Ana Sayfa', '/'], ['İlk yardım rehberleri', '/rehber']]) },
  body: `<p><a href="/">Ana Sayfa</a></p><h1>İlk yardım rehberleri</h1><p>Acil anda ne yapacağını önceden öğren. Her rehber resimli ve adım adım.</p><ul>${GUIDES.map((x) => `<li><a href="/rehber/${x.slug}">${esc(x.title)}</a> – ${esc(x.description)}</li>`).join('')}</ul><p><a href="tel:112">Acil durumda önce 112'yi arayın.</a></p>`,
}));
for (const x of GUIDES) {
  const path = `/rehber/${x.slug}`;
  urls.push(page({
    path,
    title: fitTitle(`${x.seoTitle} | En Yakın OED`, x.seoTitle),
    description: fitDesc(x.description),
    ld: {
      '@context': 'https://schema.org',
      '@graph': [
        crumbs([['Ana Sayfa', '/'], ['İlk yardım rehberleri', '/rehber'], [x.title, path]]),
        {
          // Sağlık içeriği olduğunu ve dayandığı kaynağı belirtir (GuidePage'deki kaynak notuyla aynı)
          '@type': 'MedicalWebPage',
          '@id': `${SITE}${path}#sayfa`,
          url: SITE + path,
          name: x.title,
          description: x.description,
          inLanguage: 'tr-TR',
          about: x.slug === 'heimlich-manevrasi'
            ? { '@type': 'MedicalCondition', name: 'Yabancı cisimle hava yolu tıkanması (boğulma)' }
            : { '@type': 'MedicalCondition', name: 'Ani kalp durması', alternateName: 'Kardiyak arrest' },
          citation: { '@type': 'CreativeWork', name: 'Avrupa Resüsitasyon Konseyi (ERC) temel yaşam desteği önerileri', publisher: { '@type': 'Organization', name: 'European Resuscitation Council', url: 'https://www.erc.edu/' } },
          publisher: { '@type': 'Organization', name: 'En Yakın OED', url: `${SITE}/` },
          mainEntity: { '@id': `${SITE}${path}#nasil` },
        },
        {
          '@type': 'HowTo',
          '@id': `${SITE}${path}#nasil`,
          name: x.title,
          description: x.description,
          inLanguage: 'tr-TR',
          totalTime: `PT${x.minutes}M`,
          step: x.steps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st.title, text: st.text, url: `${SITE}${path}#adim-${i + 1}` })),
        },
      ],
    },
    body: `<p><a href="/">Ana Sayfa</a> / <a href="/rehber">İlk yardım rehberleri</a></p><h1>${esc(x.title)}</h1><p>${esc(x.intro)}</p><p><a href="tel:112">Şu an acil bir durum varsa önce 112'yi arayın.</a></p><ol>${x.steps.map((st, i) => `<li id="adim-${i + 1}"><h2>${i + 1}. ${esc(st.title)}</h2><p>${esc(st.text)}</p></li>`).join('')}</ol><h2>Bilmen gerekenler</h2><ul>${x.tips.map((tp) => `<li>${esc(tp)}</li>`).join('')}</ul><p>Bu rehber bilgilendirme amaçlıdır ve ilk yardım eğitiminin yerini tutmaz. İçerik Avrupa Resüsitasyon Konseyi temel yaşam desteği önerilerine göre hazırlanmıştır. Acil durumda 112 operatörünün talimatlarına uyun.</p><p><a href="/ilk-yardim-kurslari">Sertifikalı ilk yardım kursu bul</a> · <a href="/">En yakın OED'yi bul</a></p><p>Diğer rehberler: ${guideLinks}</p>`,
  }));
}

// ---- İlk yardım testi ve basın kiti
urls.push(page({
  path: '/ilk-yardim-testi',
  title: 'İlk Yardım Testi: Acil Durumda Ne Yapardın?',
  description: 'İlk yardım testi: her seferinde farklı 10 soru. Kalp masajı, OED, boğulma, kanama, yanık. Cevapları açıklamalarıyla öğren, sonucunu paylaş.',
  body: `<p><a href="/">Ana Sayfa</a></p><h1>İlk yardım testi: acil durumda ne yapardın?</h1><p>Kalp masajı, OED kullanımı, boğulma, kanama, yanık ve diğer acil durumlar üzerine 42 soruluk havuzdan her seferinde farklı 10 soru. Her sorudan sonra doğru cevabı ve nedenini gör; sonunda sonuç kartını Instagram ya da WhatsApp'ta paylaş.</p><p>Önce öğrenmek istersen: ${guideLinks}</p>`,
}));
urls.push(page({
  path: '/basin',
  title: 'Basın Kiti: Logo, Görseller ve Bilgiler | En Yakın OED',
  description: 'En Yakın OED basın kiti: logo, ekran görüntüleri, kısa tanıtım metni ve rakamlar. Haberlerinizde serbestçe kullanabilirsiniz.',
  body: `<p><a href="/">Ana Sayfa</a></p><h1>En Yakın OED basın kiti</h1><p>${esc(PRESS_TEXT)}</p><ul><li>${total} kayıtlı OED noktası</li><li>${groups.length} ilde kapsama</li><li>Türkçe, İngilizce, Arapça</li><li>Ücretsiz, reklamsız</li></ul><p><a href="/icon.svg">Logo (SVG)</a> · <a href="/logo-512.png">Logo (PNG)</a> · <a href="/og-image.png">Kapak görseli</a></p><p>İletişim: <a href="mailto:enyakinoed@gmail.com">enyakinoed@gmail.com</a> · <a href="https://www.instagram.com/basoftworks/" rel="noopener">Instagram @basoftworks</a></p>`,
}));

// ---- Diğer sayfalar (yalnızca başlık/açıklama; içerik React'te)
urls.push(page({
  path: '/ilk-yardim-kurslari',
  title: 'İlk Yardım Kursları ve Eğitim Merkezleri | En Yakın OED',
  description: 'İlinizdeki sertifikalı ilk yardım kurslarını ve eğitim merkezlerini bulun, tarih seçip başvurun. Kalp masajı ve OED kullanımını öğrenin.',
  body: '<h1>İlk yardım kursları</h1><p>İlinizdeki sertifikalı ilk yardım eğitim merkezlerini bulun ve başvurun. Temel ilk yardım eğitiminde kalp masajı ve OED kullanımı uygulamalı öğretilir.</p>',
}));
urls.push(page({
  path: '/gizlilik-politikasi',
  title: 'Gizlilik Politikası: Konum ve Veri Kullanımı | En Yakın OED',
  description: 'En Yakın OED gizlilik politikası: konum, gönüllü bilgileri ve tarayıcı depolama verilerinin nasıl kullanıldığı.',
  body: '<h1>Gizlilik politikası</h1><p>En Yakın OED konum, gönüllü ve tarayıcı verilerini nasıl kullandığını bu sayfada açıklar.</p>',
}));
urls.push(page({
  path: '/veri-silme',
  title: 'Verilerimi Sil: Gönüllü Kaydını Kaldır | En Yakın OED',
  description: 'En Yakın OED gönüllü kaydınızı ve kişisel verilerinizi nasıl silebileceğiniz: uygulamadan hemen veya e-postayla talep ederek.',
  body: '<h1>Verilerimi sil</h1><p>Gönüllü kaydınızı uygulamada veya sitede Gönüllülükten ayrıl düğmesiyle hemen silebilir ya da enyakinoed@gmail.com adresine yazarak talep edebilirsiniz.</p>',
}));

// ---- 404: Vercel, eşleşmeyen adreslerde bu dosyayı 404 koduyla gösterir (vercel.json yalnız bilinen uygulama adreslerini yönlendirir)
{
  const h = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Sayfa bulunamadı | En Yakın OED</title>
<meta name="robots" content="noindex" />
<link rel="icon" type="image/svg+xml" href="/icon.svg" />
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:0 auto;padding:60px 18px;line-height:1.6;color:#1d1b1c;background:#F7F5F2}a{color:#B3192D;font-weight:600}.acil{display:block;margin:24px 0;padding:16px;border-radius:16px;background:#D7263D;color:#fff;text-align:center;font-size:1.2rem;text-decoration:none}</style>
</head>
<body>
<h1>Bu sayfa bulunamadı</h1>
<p>Aradığınız adres taşınmış ya da hiç olmamış olabilir.</p>
<a class="acil" href="tel:112">Acil durumdaysanız hemen 112'yi arayın</a>
<p><a href="/">En yakın OED'yi bul</a></p>
<p>OED noktaları: ${groups.map((g) => `<a href="/oed-noktalari/${g.slug}">${esc(g.name)}</a>`).join(' · ')}</p>
<p>İlk yardım rehberleri: ${guideLinks}</p>
</body>
</html>
`;
  writeFileSync(join(dist, '404.html'), h);
}

// ---- sitemap.xml
const pri = (path) => {
  const p = path.replace(/^\/(en|ar)(?=\/|$)/, '') || '/';
  return p === '/' ? (path === '/' ? '1.0' : '0.8') : p.startsWith('/oed-noktalari/') ? (p.split('/').length > 3 ? '0.7' : '0.8') : p.startsWith('/rehber') ? '0.8' : p.startsWith('/oed/') ? '0.6' : '0.5';
};
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod><priority>${pri(p)}</priority></url>`)
    .join('\n')}\n</urlset>\n`
);
// ---- Yönetim paneli: ana ekrana "OED Panel" olarak eklensin (kendi manifest'i, kendi simgesi); aramada çıkmasın
{
  const h = tpl
    .replace(/<title>[^<]*<\/title>/, '<title>OED Panel</title>')
    .replace('<link rel="manifest" href="/manifest.json" />', '<link rel="manifest" href="/panel-manifest.json" />')
    .replace(/<link rel="apple-touch-icon"[^>]*>/, '<link rel="apple-touch-icon" href="/panel-apple-touch.png" />')
    .replace('<meta name="robots" content="index, follow, max-image-preview:large" />', '<meta name="robots" content="noindex, nofollow" />')
    .replace('</head>', '<meta name="apple-mobile-web-app-title" content="OED Panel" />\n<meta name="apple-mobile-web-app-capable" content="yes" />\n</head>');
  if (!h.includes('/panel-manifest.json')) throw new Error('panel manifest eklenemedi');
  mkdirSync(join(dist, 'panel'), { recursive: true });
  writeFileSync(join(dist, 'panel', 'index.html'), h);
}

console.log(`prerender: ${urls.length} sayfa + sitemap.xml + 404 + panel`);
if (tooLong.length) console.warn(`uzun başlık/açıklama (${tooLong.length}):`, tooLong.slice(0, 10).join(', '));
