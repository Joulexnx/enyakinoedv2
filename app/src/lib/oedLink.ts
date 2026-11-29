import type { OEDLocation } from '@/types';

/** Her OED'nin kalıcı sayfa adresi: "/oed/12-kizilay-guvenpark" ya da onaylı noktada "/oed/OED-..." */
export function oedSlug(o: Pick<OEDLocation, 'id' | 'name' | 'ref'>) {
  if (o.ref) return encodeURIComponent(o.ref);
  const s = o.name
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .replace(/-oed$/, '');
  return `${o.id}-${s}`;
}

export const oedPath = (o: Pick<OEDLocation, 'id' | 'name' | 'ref'>) => `/oed/${oedSlug(o)}`;
export const oedUrl = (o: Pick<OEDLocation, 'id' | 'name' | 'ref'>) => `https://www.enyakinoed.com.tr${oedPath(o)}`;
