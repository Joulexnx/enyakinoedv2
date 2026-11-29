import { t } from '@/i18n';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Loader2, GraduationCap, HeartPulse } from 'lucide-react';
import type { GeolocationStatus, OEDLocation, UserLocation } from '@/types';
import { AddressSearch } from '@/components/AddressSearch';

interface HeroSectionProps {
  onRequestLocation: () => void;
  onOpenEmergency: () => void;
  /** Konum alındıysa mesafeye göre sıralı liste */
  oedLocations: OEDLocation[];
  geolocationStatus: GeolocationStatus;
  userLocation: UserLocation | null;
  onPickAddress: (lat: number, lng: number, label: string) => void;
  /** Şehir sayfası: başlıkta şehir adı */
  city?: string;
}

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
const WALK_MPS = 1.4;

function formatDistance(m: number) {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

function cityOf(address: string) {
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? '';
}

export function HeroSection({
  onRequestLocation,
  onOpenEmergency,
  oedLocations,
  geolocationStatus,
  userLocation,
  onPickAddress,
  city,
}: HeroSectionProps) {
  const nearest = oedLocations[0]?.distance !== undefined ? oedLocations[0] : null;
  const cityCount = new Set(oedLocations.map((o) => cityOf(o.address)).filter(Boolean)).size;
  const walkMin = nearest ? Math.max(1, Math.ceil(nearest.distance! / WALK_MPS / 60)) : 0;

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section className="pt-[104px] sm:pt-[120px] pb-10 sm:pb-14 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto grid lg:grid-cols-[1.25fr_1fr] gap-8 lg:gap-12 items-center">
        {/* SOL */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)] mb-3.5">
            {t("Ani kalp durması · Her dakika önemli")}
          </p>

          <h1 className="text-[2.1rem] sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)]">
            {city ? `${city} ${t("OED noktaları")}` : t("Birisi yere yığıldıysa")}
            <br />
            <span className="text-[var(--accent-red)]">{t("önce 112, sonra OED.")}</span>
          </h1>

          <p className="mt-4 mb-7 max-w-[34em] text-base sm:text-lg leading-relaxed text-[var(--text-muted)]">
            {t("Türkiye'de size en yakın otomatik eksternal defibrilatörü (OED) saniyeler içinde bulun. Erken kalp masajı ve OED, hayatta kalma şansını iki-üç katına çıkarabilir.")}
          </p>

          {/* ACİL DURUM */}
          <button
            type="button"
            onClick={onOpenEmergency}
            className="group relative w-full sm:max-w-[460px] flex flex-col items-start gap-0.5 rounded-[20px] bg-[var(--accent-red)] ps-[62px] pe-6 pt-5 pb-[18px] text-start text-white shadow-[0_10px_30px_rgba(215,38,61,0.35)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="absolute start-[26px] top-1/2 -mt-[9px] h-[18px] w-[18px] rounded-full bg-white" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-70" />
            </span>
            <span className="text-[1.3rem] sm:text-[1.45rem] font-extrabold tracking-[0.02em] leading-tight">{t("ACİL DURUM MODU")}</span>
            <span className="text-sm font-medium opacity-90">{t("112 · en yakın OED · kalp masajı ritmi")}</span>
          </button>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={geolocationStatus === 'loading'}
              className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 py-3 font-semibold text-[var(--bg-primary)] hover:opacity-90 disabled:opacity-60"
            >
              {geolocationStatus === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              {t("En yakın OED'yi bul")}
            </button>
            <button
              type="button"
              onClick={() => scrollTo('tyd')}
              className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)]"
            >
              <HeartPulse className="h-4 w-4" /> {t("Kalp masajı nasıl yapılır?")}
            </button>
            <a
              href="/ilk-yardim-kurslari"
              className="w-full sm:w-auto min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)]"
            >
              <GraduationCap className="h-4 w-4" /> {t("İlk yardım kursu bul")}
            </a>
          </div>
        </motion.div>

        {/* SAĞ: EN YAKIN OED KARTI */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
          className="overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-[var(--shadow-card)]"
          aria-live="polite"
        >
          <div className="p-6 sm:p-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
              {nearest ? (userLocation?.label ? t('{place} için en yakın OED', { place: userLocation.label }) : t("Sana en yakın OED")) : t("En yakın OED")}
            </p>

            {nearest ? (
              <>
                <p className="text-[1.35rem] font-extrabold leading-tight text-[var(--text-primary)]">{nearest.name}</p>
                <p className="mt-1 mb-4 text-[var(--text-muted)]">{nearest.address}</p>
                <div className="mb-5 flex gap-6">
                  <div>
                    <b className="block text-[2rem] font-extrabold leading-none text-[var(--accent-red)]">
                      {formatDistance(nearest.distance!)}
                    </b>
                    <span className="text-sm text-[var(--text-muted)]">{t("kuş uçuşu")}</span>
                  </div>
                  <div>
                    <b className="block text-[2rem] font-extrabold leading-none text-[var(--accent-red)]">
                      {walkMin > 120 ? '–' : t('{m} dk', { m: walkMin })}
                    </b>
                    <span className="text-sm text-[var(--text-muted)]">{t("yürüyerek")}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${nearest.lat},${nearest.lng}&travelmode=walking`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 font-semibold text-[var(--bg-primary)] hover:opacity-90"
                  >
                    <Navigation className="h-4 w-4" /> {t("Yol tarifi al")}
                  </a>
                  <button
                    type="button"
                    onClick={() => scrollTo('oed-map')}
                    className="min-h-12 rounded-xl px-5 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)]"
                  >
                    {t("Haritada göster")}
                  </button>
                </div>
                {nearest.distance! > 5000 && (
                  <p className="mt-4 text-sm text-[var(--text-muted)]">
                    {t("Kayıtlı en yakın cihaz uzakta. 112 operatörü yakındaki kayıtsız cihazları bilebilir.")}
                  </p>
                )}
              </>
            ) : (
              <p className="text-[var(--text-muted)]">
                {geolocationStatus === 'denied'
                  ? t("Konum izni verilmedi. Tarayıcı ayarlarından izin verebilir ya da haritadan bakabilirsin.")
                  : geolocationStatus === 'loading'
                    ? t("Konumun alınıyor…")
                    : t("Konumunu paylaş ya da bir adres yaz; en yakın cihazı ve yürüme süresini gösterelim.")}
              </p>
            )}
            <div className="mt-4">
              <AddressSearch onPick={onPickAddress} compact />
            </div>
          </div>

          <dl className="grid grid-cols-3 border-t border-[var(--border-subtle)]">
            {[
              [t("Kayıtlı nokta"), String(oedLocations.length)],
              [t("İl"), String(cityCount)],
              [t("Hizmet"), '7/24'],
            ].map(([label, value], i) => (
              <div key={label} className={`px-4 py-4 sm:px-5 ${i < 2 ? 'border-r border-[var(--border-subtle)]' : ''}`}>
                <dt className="text-xs text-[var(--text-muted)]">{label}</dt>
                <dd className="mt-0.5 text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)]">{value}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
