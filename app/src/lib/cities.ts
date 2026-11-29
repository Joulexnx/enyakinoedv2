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
