// Panelden onaylanan OED'ler (herkese açık, kişisel bilgi içermez). 5 dk önbellekli.
import { gas } from './_lib.js';

export default async function handler(_req: any, res: any) {
  try {
    const data = await gas('approvedOeds');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).json({ data });
  } catch (e: any) {
    console.error('oeds hatası:', e?.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ data: [] });
  }
}
