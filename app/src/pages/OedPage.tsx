import { t } from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import QRCode from 'qrcode';
import { Navigation, Share2, Printer, Clock3, MapPin, AlertTriangle, Loader2, Copy, Check } from 'lucide-react';
import { OED_LOCATIONS } from '@/data/oed-locations';
import { HeaderBar } from '@/sections/HeaderBar';
import type { OEDLocation } from '@/types';
import { oedUrl, oedPath } from '@/lib/oedLink';
import { cityOf, citySlug } from '@/lib/cities';

const pin = L.divIcon({
  className: '',
  html: '<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#d7263d;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 34],
});

export default function OedPage({ slug }: { slug: string }) {
  const [oed, setOed] = useState<OEDLocation | null | undefined>(undefined);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = decodeURIComponent(slug);
    const num = /^\d+/.exec(raw)?.[0];
    const found = num ? OED_LOCATIONS.find((o) => String(o.id) === num) : undefined;
    if (found) return setOed(found);
    // Panelden onaylanan nokta (E-Tablo kimliği)
    fetch('/api/oeds')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => {
        const o = (j.data || []).find((x: any) => String(x.id) === raw);
        setOed(
          o
            ? { id: 0, ref: String(o.id), name: o.name, address: [o.district, o.city].filter(Boolean).join(', '), lat: o.lat, lng: o.lng, status: 'available', hours: o.hours || t("Saat bilgisi yok"), note: o.location ? `Konum: ${o.location}` : undefined }
            : null
        );
      })
      .catch(() => setOed(null));
  }, [slug]);

  const url = useMemo(() => (oed ? oedUrl(oed) : ''), [oed]);
  const nearby = useMemo(() => {
    if (!oed) return [];
    const R = 6371000, rad = Math.PI / 180;
    return OED_LOCATIONS.filter((o) => o.id !== oed.id)
      .map((o) => ({ o, d: R * Math.hypot((o.lng - oed.lng) * rad * Math.cos(((o.lat + oed.lat) / 2) * rad), (o.lat - oed.lat) * rad) }))
      .filter((x) => x.d < 30000)
      .sort((a, b) => a.d - b.d)
      .slice(0, 6);
  }, [oed]);

  useEffect(() => {
    if (!oed) return;
    document.title = `${oed.name} – En Yakın OED`;
    QRCode.toDataURL(url, { margin: 1, width: 640, color: { dark: '#17130F', light: '#FFFFFF' } }).then(setQr).catch(() => {});
  }, [oed, url]);

  const share = async () => {
    const data = { title: oed!.name, text: `${oed!.name} – otomatik eksternal defibrilatör (OED)`, url };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* vazgeçildi */
      }
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const btn = 'min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-5 font-semibold';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="print:hidden"><HeaderBar /></div>

      {oed === undefined && <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[var(--text-muted)]" /></div>}
      {oed === null && (
        <div className="mx-auto max-w-xl px-4 pt-[120px] text-center">
          <h1 className="text-2xl font-extrabold">{t("Bu OED bulunamadı")}</h1>
          <p className="mt-2 text-[var(--text-muted)]">{t("Link hatalı olabilir ya da nokta kaldırılmış olabilir.")}</p>
          <a href="/#oed-map" className={`${btn} mt-6 bg-[var(--accent-red)] text-white`}>{t("Haritaya git")}</a>
        </div>
      )}

      {oed && (
        <>
          {/* Ekran görünümü */}
          <main className="mx-auto max-w-[900px] px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-16 print:hidden">
            {oed.id > 0 && (
              <nav className="mb-3 text-sm text-[var(--text-muted)]" aria-label={t("Konum")}>
                <a href="/" className="hover:underline">{t("Ana Sayfa")}</a><span className="mx-1.5">/</span>
                <a href="/oed-noktalari" className="hover:underline">{t("OED noktaları")}</a><span className="mx-1.5">/</span>
                <a href={`/oed-noktalari/${citySlug(cityOf(oed))}`} className="hover:underline">{cityOf(oed)}</a>
              </nav>
            )}
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Otomatik eksternal defibrilatör")}</p>
            <h1 className="mt-2 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">{oed.name}</h1>
            <p className="mt-2 flex items-start gap-2 text-[var(--text-muted)]"><MapPin className="mt-1 h-4 w-4 flex-shrink-0" /> {oed.address}</p>
            <p className="mt-1 flex items-center gap-2 text-[var(--text-muted)]"><Clock3 className="h-4 w-4" /> {oed.hours}</p>
            {oed.note && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--accent-amber-light)] p-3 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent-amber)]" /> {oed.note}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${oed.lat},${oed.lng}&travelmode=walking`} target="_blank" rel="noopener noreferrer" className={`${btn} bg-[var(--accent-red)] text-white`}>
                <Navigation className="h-4 w-4" /> {t("Yol tarifi")}
              </a>
              <button type="button" onClick={share} className={`${btn} bg-[var(--text-primary)] text-[var(--bg-primary)]`}>
                {copied ? <Check className="h-4 w-4" /> : typeof navigator.share === "function" ? <Share2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? t("Link kopyalandı") : t("Paylaş")}
              </button>
              <button type="button" onClick={() => window.print()} className={`${btn} ring-[1.5px] ring-inset ring-[var(--border-subtle)]`}>
                <Printer className="h-4 w-4" /> {t("QR afişi yazdır")}
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-[1fr_260px]">
              <div className="h-[320px] overflow-hidden rounded-[20px] border border-[var(--border-subtle)]">
                <MapContainer center={[oed.lat, oed.lng]} zoom={17} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap katkıcıları" />
                  <Marker position={[oed.lat, oed.lng]} icon={pin} />
                </MapContainer>
              </div>
              <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 text-center">
                {qr ? <img src={qr} alt={`${oed.name} sayfasının QR kodu`} className="mx-auto w-full max-w-[200px] rounded-lg bg-white p-2" /> : <Loader2 className="mx-auto h-6 w-6 animate-spin" />}
                <p className="mt-3 text-sm text-[var(--text-muted)]">{t("Bu QR kodu cihazın yanına asın; okutan herkes bu sayfaya ve yol tarifine ulaşır.")}</p>
              </div>
            </div>

            <p className="mt-6 rounded-2xl bg-[var(--accent-red-light)] px-5 py-4 text-sm font-semibold text-[var(--accent-red)]">
              {t("Biri yere yığıldıysa önce 112'yi arayın, sonra kalp masajına başlayın. OED'yi açınca sesli talimatları izleyin.")}
            </p>

            {nearby.length > 0 && (
              <section className="mt-8">
                <h2 className="text-xl font-extrabold">{t("Yakındaki diğer OED'ler")}</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {nearby.map(({ o, d }) => (
                    <li key={o.id}>
                      <a href={oedPath(o)} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 hover:border-[var(--accent-red)]">
                        <span className="min-w-0"><span className="block truncate font-semibold">{o.name}</span><span className="block truncate text-xs text-[var(--text-muted)]">{o.address}</span></span>
                        <span className="flex-shrink-0 text-sm font-bold text-[var(--accent-red)]">{d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(1)} km`}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </main>

          {/* Yazdırılabilir afiş (A4) */}
          <section className="hidden print:block print:bg-white print:text-black" aria-hidden="true">
            <div style={{ fontFamily: 'Inter, sans-serif', textAlign: 'center', padding: '18mm 14mm' }}>
              <div style={{ background: '#d7263d', color: '#fff', borderRadius: 18, padding: '10mm 8mm' }}>
                <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2 }}>BU BİNADA</div>
                <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>OED VAR</div>
                <div style={{ fontSize: 18, marginTop: 6 }}>Otomatik Eksternal Defibrilatör · Kalp durmasında hayat kurtarır</div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: '10mm' }}>{oed.name}</div>
              {oed.note && <div style={{ fontSize: 16, marginTop: 4 }}>{oed.note}</div>}
              {qr && <img src={qr} alt="" style={{ width: '80mm', height: '80mm', margin: '8mm auto 4mm' }} />}
              <div style={{ fontSize: 16 }}>Konum ve yol tarifi için okutun · {url.replace('https://', '')}</div>
              <div style={{ fontSize: 26, fontWeight: 900, marginTop: '10mm', color: '#d7263d' }}>{t("Acil durumda önce 112'yi arayın")}</div>
              <div style={{ fontSize: 14, marginTop: '6mm', color: '#555' }}>enyakinoed.com.tr</div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
