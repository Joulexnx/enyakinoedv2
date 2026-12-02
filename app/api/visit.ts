// Anonim ziyaret sayacı (panelde "Ziyaretler"). Çerez yok, IP saklanmaz:
// ziyaretçi = IP + tarayıcı + ay için tek yönlü özet (her ay değişir). Sayılar günlük toplanır.
import { createHash } from 'node:crypto';
import { readBody, rpc } from './_lib.js';

declare const process: { env: Record<string, string | undefined> };

const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|pagespeed|facebookexternalhit|whatsapp|telegram/i;

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const ua = String(req.headers?.['user-agent'] || '');
  if (!ua || BOT.test(ua)) return res.status(204).end();

  const b = readBody(req);
  let path = typeof b.path === 'string' ? b.path : '/';
  // Yalnız yol (sorgu/çağrı kimliği gibi ayrıntılar sayılmaz)
  path = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (!path.startsWith('/') || path.length > 120) return res.status(204).end();
  if (path.startsWith('/cagri/')) path = '/cagri';
  if (path === '/panel') return res.status(204).end();

  const ip = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || '';
  const month = new Date().toISOString().slice(0, 7);
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-16) || 'oed';
  const visitor = createHash('sha256').update(`${ip}|${ua}|${month}|${salt}`).digest('hex').slice(0, 32);

  try {
    await rpc('track_visit', { p_path: path, p_visitor: visitor, p_source: b.source === 'app' ? 'app' : 'web' });
  } catch (e: any) {
    console.error('ziyaret kaydedilemedi:', e?.message);
  }
  return res.status(204).end();
}
