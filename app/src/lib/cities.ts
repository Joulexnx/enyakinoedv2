import { OED_LOCATIONS } from '@/data/oed-locations';
import type { OEDLocation } from '@/types';

/** "Türkiye'nin şehirleri" → URL dostu ad: "Şanlıurfa" → "sanliurfa" */
export const citySlug = (c: string) =>
  c
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const cityOf = (o: Pick<OEDLocation, 'address'>) => o.address.split(',').pop()!.trim();
export const districtOf = (o: Pick<OEDLocation, 'address'>) => {
  const p = o.address.split(',').map((s) => s.trim());
  return p.length > 1 ? p[p.length - 2] : '';
};

export interface CityGroup {
  name: string;
  slug: string;
  oeds: OEDLocation[];
  /** İlçe sayfasında bağlı olduğu şehir */
  parent?: { name: string; slug: string };
}

/** Şehirlere göre gruplanmış OED listesi (çoktan aza) */
export function cityGroups(list: OEDLocation[] = OED_LOCATIONS): CityGroup[] {
  const m = new Map<string, OEDLocation[]>();
  for (const o of list) {
    const c = cityOf(o);
    m.set(c, [...(m.get(c) || []), o]);
  }
  return [...m.entries()]
    .map(([name, oeds]) => ({ name, slug: citySlug(name), oeds }))
    .sort((a, b) => b.oeds.length - a.oeds.length || a.name.localeCompare(b.name, 'tr'));
}

/** İlçe sayfası açılacak en az OED sayısı (az noktalı ilçelerde içerik çok ince kalır) */
export const DISTRICT_MIN = 3;

/** Bir şehrin, en az DISTRICT_MIN OED'si olan ilçeleri: "/oed-noktalari/istanbul/fatih" */
export function districtGroups(city: CityGroup): CityGroup[] {
  const m = new Map<string, OEDLocation[]>();
  for (const o of city.oeds) {
    const d = districtOf(o);
    if (d) m.set(d, [...(m.get(d) || []), o]);
  }
  return [...m.entries()]
    .filter(([, oeds]) => oeds.length >= DISTRICT_MIN)
    .map(([d, oeds]) => ({ name: `${city.name} ${d}`, slug: `${city.slug}/${citySlug(d)}`, oeds, parent: { name: city.name, slug: city.slug } }))
    .sort((a, b) => b.oeds.length - a.oeds.length || a.name.localeCompare(b.name, 'tr'));
}
