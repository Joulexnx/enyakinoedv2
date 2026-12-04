import { t, urlLang } from '@/i18n';
import { MapPin, Clock3, ChevronRight } from 'lucide-react';
import { cityGroups, districtGroups, type CityGroup } from '@/lib/cities';
import { oedPath } from '@/lib/oedLink';

/** Şehir/ilçe sayfasında: oradaki tüm OED'ler, ilçeler ve diğer şehirlere linkler */
export function CityOedList({ group }: { group: CityGroup }) {
  const cities = cityGroups();
  const others = cities.filter((g) => g.slug !== group.slug);
  const parent = group.parent ? cities.find((g) => g.slug === group.parent!.slug) : undefined;
  // İlçe sayfasında aynı şehrin diğer ilçeleri, şehir sayfasında şehrin ilçeleri
  const districts = districtGroups(parent ?? group).filter((d) => d.slug !== group.slug);
  // Dil adresindeyken (/en, /ar) şehir linkleri de aynı dilde kalsın (ilçe sayfaları yalnız Türkçe)
  const pre = urlLang ? `/${urlLang}` : '';
  return (
    <section id="sehir-oed" className="py-14 sm:py-20" aria-labelledby="sehir-oed-baslik">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">
          {parent ? <><a href={`${pre}/oed-noktalari/${parent.slug}`} className="hover:underline">{parent.name}</a> / {group.name.replace(`${parent.name} `, '')}</> : group.name}
        </p>
        <h2 id="sehir-oed-baslik" className="mt-2 text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
          {t("{city} genelindeki {n} OED", { city: group.name, n: group.oeds.length })}
        </h2>
        <p className="mt-2 max-w-[48em] text-[var(--text-muted)]">
          {t("Konumunuza en yakın olanı görmek için yukarıdaki “En yakın OED'yi bul” düğmesini kullanın. Her cihazın adresi, saatleri ve yol tarifi kendi sayfasında.")}
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {group.oeds.map((o) => (
            <li key={o.id}>
              <a href={oedPath(o)} className="flex h-full items-center gap-3 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-colors hover:border-[var(--accent-red)]">
                <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-[var(--accent-red-light)] text-[var(--accent-red)]">
                  <MapPin className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-[var(--text-primary)]">{o.name}</span>
                  <span className="block truncate text-sm text-[var(--text-muted)]">{o.address}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]"><Clock3 className="h-3.5 w-3.5" /> {o.hours}</span>
                </span>
                <ChevronRight className="h-5 w-5 flex-shrink-0 text-[var(--text-muted)]" />
              </a>
            </li>
          ))}
        </ul>
        {districts.length > 0 && (
          <>
            <h3 className="mt-10 text-lg font-extrabold text-[var(--text-primary)]">{parent ? t("{city} içindeki diğer ilçeler", { city: parent.name }) : t("İlçelere göre")}</h3>
            <p className="mt-3 flex flex-wrap gap-2">
              {districts.map((d) => (
                <a key={d.slug} href={`/oed-noktalari/${d.slug}`} className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-semibold text-[var(--text-secondary)]">
                  {d.name.replace(`${(parent ?? group).name} `, '')} ({d.oeds.length})
                </a>
              ))}
            </p>
          </>
        )}
        <h3 className="mt-10 text-lg font-extrabold text-[var(--text-primary)]">{t("Diğer şehirler")}</h3>
        <p className="mt-3 flex flex-wrap gap-2">
          <a href={pre || '/'} className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-semibold text-[var(--text-secondary)]">{t("Tüm Türkiye")}</a>
          {others.map((g) => (
            <a key={g.slug} href={`${pre}/oed-noktalari/${g.slug}`} className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-semibold text-[var(--text-secondary)]">
              {g.name} ({g.oeds.length})
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}
