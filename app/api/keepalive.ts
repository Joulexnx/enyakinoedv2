// Vercel Cron ile günde bir kez çağrılır; ücretsiz Supabase projesinin
// işlemsizlik yüzünden duraklatılmasını önlemek için küçük bir sorgu yapar.
import { sb } from './_lib.js';

export default async function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    await sb('volunteers?select=id&limit=1');
    return res.status(200).json({ ok: true, at: new Date().toISOString() });
  } catch (e: any) {
    console.error('keepalive hatası:', e?.message);
    return res.status(500).json({ ok: false });
  }
}
