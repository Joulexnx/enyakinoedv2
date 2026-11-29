import { t } from '@/i18n';
import { useEffect, useMemo } from 'react';
import { MapPin, Clock3, ChevronRight, Phone } from 'lucide-react';
import { HeaderBar } from '@/sections/HeaderBar';
import { cityGroups, districtOf } from '@/lib/cities';
import { oedPath } from '@/lib/oedLink';

/** /oed-noktalari (tüm şehirler) ve /oed-noktalari/:sehir (şehirdeki OED'ler) */
export default function CityPage({ city }: { city?: string }) {
  const groups = useMemo(() => cityGroups(), []);
  const group = city ? groups.find((g) => g.slug === city) : undefined;

  useEffect(() => {
    document.title = group
      ? `${group.name} OED Noktaları – En Yakın Şok Cihazı (Defibrilatör) | En Yakın OED`
      : 'Türkiye OED Noktaları – Şehir Şehir Şok Cihazı Listesi | En Yakın OED';
  }, [group]);

  const card = 'rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)]';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <main className="mx-auto max-w-[900px] px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-28">
        <nav className="text-sm text-[var(--text-muted)]" aria-label={t("Konum")}>
          <a href="/" className="hover:underline">{t("Ana Sayfa")}</a>
          <span className="mx-1.5">/</span>
          {group ? (
            <>
              <a href="/oed-noktalari" className="hover:underline">{t("OED noktaları")}</a>
              <span className="mx-1.5">/</span>
              <span>{group.name}</span>
            </>
          ) : (
            <span>{t("OED noktaları")}</span>
          )}
        </nav>

        {city && !group ? (
          <>
            <h1 className="mt-4 text-[2rem] font-extrabold">{t("Bu şehirde kayıtlı OED bulunamadı")}</h1>
            <a href="/oed-noktalari" className="mt-4 inline-block font-semibold text-[var(--accent-red)]">{t("Tüm şehirler")}</a>
          </>
        ) : group ? (
          <>
            <h1 className="mt-4 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">
              {group.name} {t("OED noktaları")}
            </h1>
            <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
              {t("{city} genelinde kayıtlı {n} otomatik eksternal defibrilatör (OED / AED / şok cihazı). Konumunuza en yakın olanı bulmak için ana sayfadaki “En yakın OED'yi bul” düğmesini kullanın.", { city: group.name, n: group.oeds.length })}
            </p>
            <a href="tel:112" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--accent-red)] px-5 font-semibold text-white">
              <Phone className="h-4 w-4" /> {t("Acil durumda önce 112'yi arayın")}
            </a>
            <ul className="mt-6 grid gap-3">
              {group.oeds.map((o) => (
                <li key={o.id}>
                  <a href={oedPath(o)} className={`${card} flex items-center gap-4 p-4 hover:border-[var(--accent-red)]`}>
                    <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-[var(--accent-red-light)] text-[var(--accent-red)]">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{o.name}</span>
                      <span className="block text-sm text-[var(--text-muted)]">{o.address}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]"><Clock3 className="h-3.5 w-3.5" /> {o.hours}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 flex-shrink-0 text-[var(--text-muted)]" />
                  </a>
                </li>
              ))}
            </ul>
            <h2 className="mt-10 text-xl font-extrabold">{t("Diğer şehirler")}</h2>
            <p className="mt-3 flex flex-wrap gap-2">
              {groups.filter((g) => g.slug !== group.slug).map((g) => (
                <a key={g.slug} href={`/oed-noktalari/${g.slug}`} className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-semibold">
                  {g.name} ({g.oeds.length})
                </a>
              ))}
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">{t("Türkiye OED noktaları")}</h1>
            <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
              {t("Şehir şehir kayıtlı otomatik eksternal defibrilatörler (OED). Bir şehir seçin; her cihazın adresi, açık olduğu saatler ve yol tarifi kendi sayfasında.")}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {groups.map((g) => (
                <li key={g.slug}>
                  <a href={`/oed-noktalari/${g.slug}`} className={`${card} flex items-center justify-between p-4 hover:border-[var(--accent-red)]`}>
                    <span>
                      <span className="block font-bold">{g.name} {t("OED noktaları")}</span>
                      <span className="block text-sm text-[var(--text-muted)]">
                        {t("{n} cihaz", { n: g.oeds.length })} · {[...new Set(g.oeds.map(districtOf).filter(Boolean))].slice(0, 3).join(', ')}
                      </span>
                    </span>
                    <ChevronRight className="h-5 w-5 text-[var(--text-muted)]" />
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
