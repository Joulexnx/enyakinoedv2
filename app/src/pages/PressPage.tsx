import { t } from '@/i18n';
import { useEffect, useState } from 'react';
import { Download, Copy, Check, Instagram, Mail } from 'lucide-react';
import { HeaderBar } from '@/sections/HeaderBar';
import { isNativeApp, SITE_ORIGIN } from '@/lib/native';
import { OED_LOCATIONS } from '@/data/oed-locations';
import { PRESS_TEXT } from '@/data/press';

const SHOTS: [string, string][] = [
  ['home_top', 'Ana sayfa'],
  ['nearest', 'En yakın OED ve yol tarifi'],
  ['emergency', 'Acil durum modu'],
  ['cpr', 'Sesli kalp masajı rehberi'],
  ['oedpage', 'OED sayfası ve QR afiş'],
  ['home_en', 'İngilizce arayüz'],
];


export default function PressPage() {
  const [copied, setCopied] = useState(false);
  const cities = new Set(OED_LOCATIONS.map((o) => o.address.split(',').pop()!.trim())).size;

  useEffect(() => {
    document.title = 'Basın Kiti: Logo, Görseller ve Bilgiler | En Yakın OED';
  }, []);

  const copy = async () => {
    await navigator.clipboard?.writeText(PRESS_TEXT).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const card = 'rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)]';
  const facts: [string, string][] = [
    [String(OED_LOCATIONS.length), t("kayıtlı OED noktası")],
    [String(cities), t("ilde kapsama")],
    ['3', t("dil: Türkçe, İngilizce, Arapça")],
    ['0 ₺', t("ücretsiz, reklamsız")],
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <main className="mx-auto max-w-[960px] px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-28">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Basın kiti")}</p>
        <h1 className="mt-2 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">{t("En Yakın OED hakkında haber yapacaklar için")}</h1>
        <p className="mt-3 text-lg text-[var(--text-secondary)]">{t("Logo, ekran görüntüleri, kısa tanıtım metni ve rakamlar. Hepsini haberlerinizde serbestçe kullanabilirsiniz.")}</p>

        <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(([n, l]) => (
            <div key={l} className={`${card} p-5`}>
              <p className="text-3xl font-black tabular-nums text-[var(--accent-red)]">{n}</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{l}</p>
            </div>
          ))}
        </section>

        <section className={`${card} mt-6 p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">{t("Kısa tanıtım metni")}</h2>
            <button type="button" onClick={copy} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? t("Kopyalandı") : t("Metni kopyala")}
            </button>
          </div>
          <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{PRESS_TEXT}</p>
          <ul className="mt-4 grid gap-1.5 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
            {[
              t("Konuma göre en yakın OED, yürüme süresi ve yol tarifi"),
              t("Acil durum modu: 112, en yakın OED, konumu yakınlara gönderme"),
              t("Dakikada 110 bası ritmiyle sesli kalp masajı rehberi"),
              t("Gönüllü ağı: yakındaki ilk yardımcılara anında bildirim"),
              t("Her OED için paylaşılabilir sayfa ve QR kodlu afiş"),
              t("Resimli ilk yardım rehberleri, internetsiz de açılır"),
            ].map((f) => <li key={f} className="flex gap-2"><span className="text-[var(--accent-red)]">•</span>{f}</li>)}
          </ul>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-extrabold">{t("Logo")}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              ['/icon.svg', 'en-yakin-oed-logo.svg', t("Logo (SVG, vektörel)")],
              ['/logo-512.png', 'en-yakin-oed-logo.png', t("Logo (PNG, 512 px)")],
              // Kapak görseli uygulama paketinde yok (paket küçük kalsın): uygulamada siteden yüklenir
              [isNativeApp ? `${SITE_ORIGIN}/og-image.png` : '/og-image.png', 'en-yakin-oed-kapak.png', t("Kapak görseli (1200×630)")],
            ].map(([src, name, label]) => (
              <a key={src} href={src} download={name} className={`${card} group flex flex-col items-center gap-3 p-5 hover:border-[var(--accent-red)]`}>
                <img src={src} alt={label} className="h-24 max-w-full object-contain" loading="lazy" />
                <span className="flex items-center gap-2 text-sm font-semibold"><Download className="h-4 w-4" /> {label}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-extrabold">{t("Ekran görüntüleri")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SHOTS.map(([f, label]) => (
              <a key={f} href={`/basin/${f}.jpg`} download={`en-yakin-oed-${f}.jpg`} className={`${card} overflow-hidden hover:border-[var(--accent-red)]`}>
                <img src={`/basin/${f}.jpg`} alt={label} className="aspect-[390/844] w-full object-cover object-top" loading="lazy" />
                <span className="flex items-center gap-2 p-3 text-sm font-semibold"><Download className="h-4 w-4 flex-shrink-0" /> {label}</span>
              </a>
            ))}
          </div>
          <a href="/basin/tanitim-gorseli.jpg" download="en-yakin-oed-tanitim.jpg" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-red)]">
            <Download className="h-4 w-4" /> {t("Dikey tanıtım görseli (1080×1920)")}
          </a>
        </section>

        <section className={`${card} mt-6 p-6`}>
          <h2 className="text-xl font-extrabold">{t("İletişim")}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{t("Röportaj, veri ve iş birliği talepleri için bize e-posta ya da Instagram'dan ulaşabilirsiniz.")}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a href="mailto:enyakinoed@gmail.com" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--accent-red)] px-5 font-bold text-white">
              <Mail className="h-5 w-5" /> enyakinoed@gmail.com
            </a>
            <a href="https://www.instagram.com/basoftworks/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl px-5 font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
              <Instagram className="h-5 w-5" /> @basoftworks
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
