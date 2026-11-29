// Vercel Cron ile günde bir kez çağrılır; ücretsiz Supabase projesinin
// işlemsizlik yüzünden duraklatılmasını önlemek için küçük bir sorgu yapar.
import { sb } from './_lib.js';

export default async function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    await sb('volunteers?select=id&limit=1');
    // 3 günden eski istek sınırlama kayıtlarını sil (tablo büyümesin)
    const old = new Date(Date.now() - 3 * 86400_000).toISOString();
    await sb(`api_rate_log?created_at=lt.${encodeURIComponent(old)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
    return res.status(200).json({ ok: true, at: new Date().toISOString() });
  } catch (e: any) {
    console.error('keepalive hatası:', e?.message);
    return res.status(500).json({ ok: false });
  }
}
