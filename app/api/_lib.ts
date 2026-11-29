// Sunucu tarafı ortak yardımcılar. "_" ile başladığı için Vercel bunu ayrı bir uç nokta yapmaz.
import { createHash } from 'node:crypto';

declare const process: { env: Record<string, string | undefined> };

export const SUPABASE_URL = process.env.SUPABASE_URL || 'https://bklwqyqzoxlzmxamifge.supabase.co';
export const ONESIGNAL_APP_ID = '3628049c-37d2-483e-afe9-f6eafae5761a';

function serviceKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY tanımlı değil');
  return key;
}

/** Supabase REST çağrısı (service_role ile; sadece sunucuda). */
export async function sb(path: string, init: RequestInit = {}): Promise<any> {
  const key = serviceKey();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = body?.message || body?.hint || `Supabase ${res.status}`;
    throw Object.assign(new Error(msg), { status: res.status });
  }
  return body;
}

export const rpc = (fn: string, args: Record<string, unknown>) =>
  sb(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });

/** IP adresini saklamadan, tuzlu özetini çıkarır. */
export function clientHash(req: any): string {
  const fwd = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = fwd || req.socket?.remoteAddress || 'bilinmiyor';
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-16) || 'oed';
  return createHash('sha256').update(ip + '|' + salt).digest('hex').slice(0, 32);
}

/** Pencere içinde izin verilenden fazla istek varsa false döner, yoksa isteği kaydeder. */
export async function allow(action: string, hash: string, max: number, windowMin: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMin * 60_000).toISOString();
  const rows = await sb(
    `api_rate_log?select=id&action=eq.${encodeURIComponent(action)}&client_hash=eq.${hash}&created_at=gte.${encodeURIComponent(since)}&limit=${max + 1}`
  );
  if (Array.isArray(rows) && rows.length >= max) return false;
  await sb('api_rate_log', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ action, client_hash: hash }),
  });
  return true;
}

export function distanceM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371000;
  const r = (x: number) => (x * Math.PI) / 180;
  const h =
    Math.sin(r(bLat - aLat) / 2) ** 2 +
    Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const inTurkey = (lat: unknown, lng: unknown) =>
  typeof lat === 'number' && typeof lng === 'number' && lat >= 35 && lat <= 43 && lng >= 25 && lng <= 45.5;

export function readBody(req: any): any {
  if (req.body && typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body || '{}');
  } catch {
    return {};
  }
}

export function onlyPost(req: any, res: any): boolean {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Yalnızca POST' });
    return false;
  }
  return true;
}
