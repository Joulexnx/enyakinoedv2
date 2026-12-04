// Sunucu tarafı ortak yardımcılar. "_" ile başladığı için Vercel bunu ayrı bir uç nokta yapmaz.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

declare const process: { env: Record<string, string | undefined> };

export const SUPABASE_URL = process.env.SUPABASE_URL || 'https://bklwqyqzoxlzmxamifge.supabase.co';
export const ONESIGNAL_APP_ID = '3628049c-37d2-483e-afe9-f6eafae5761a';

/** Bildirimlerin ortak görünümü: logo, durum çubuğu rozeti, büyük görsel, kırmızı vurgu. */
const SITE = 'https://www.enyakinoed.com.tr';
export const NOTIFICATION_STYLE = {
  chrome_web_icon: `${SITE}/notification-icon.png`,
  chrome_web_badge: `${SITE}/notification-badge.png`,
  large_icon: `${SITE}/notification-icon.png`,
  android_accent_color: 'FFD7263D',
  firefox_icon: `${SITE}/notification-icon.png`,
};
export const NOTIFICATION_BANNER = `${SITE}/notification-banner.png`;
/** Panel duyuruları için genel görsel (acil durum yazısı yok). */
export const ANNOUNCEMENT_BANNER = `${SITE}/duyuru-banner.png`;
/** Güncelleme duyurusu (Play bağlantısı) görseli. */
export const UPDATE_BANNER = `${SITE}/guncelleme-banner.png`;

/**
 * Android bildirim kanalları (uygulama MainActivity'de oluşturur; eski sürümlerde yoksa OneSignal
 * varsayılan kanala düşer). Kullanıcı her kanalı telefon ayarlarından ayrı açıp kapatabilir.
 */
export const CHANNEL = { emergency: 'acil_cagri', news: 'duyurular', info: 'bilgilendirme' } as const;

export function onesignalKey(): string | undefined {
  return process.env.ONESIGNAL_REST_API_KEY || process.env.ONESIGNAL_API_KEY;
}

/** OneSignal'e bildirim gönderir; yanıtı (id, errors, recipients) döner. */
export async function sendPush(payload: Record<string, unknown>): Promise<{ ok: boolean; out: any }> {
  const key = onesignalKey();
  if (!key) throw new Error('Bildirim servisi yapılandırılmamış.');
  const r = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Key ${key}` },
    body: JSON.stringify({ app_id: ONESIGNAL_APP_ID, target_channel: 'push', ...NOTIFICATION_STYLE, ...payload }),
  });
  return { ok: r.ok, out: await r.json().catch(() => ({})) };
}

/** Site içi bir yolu bildirime bağlar: tarayıcıda web_url, uygulamada data.url ile kendi içinde açılır. */
export function linkTo(path: string) {
  const url = `${SITE}${path.startsWith('/') ? path : '/' + path}`;
  return { web_url: url, data: { url } };
}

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
      // Eski service_role anahtarı bir JWT'dir ve Bearer olarak da gönderilir.
      // Yeni "sb_secret_..." anahtarları JWT değildir; yalnızca apikey başlığında gider.
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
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

/** Supabase Storage: özel klasöre dosya yükle (service_role ile). */
export async function storageUpload(bucket: string, path: string, bytes: Uint8Array, contentType: string) {
  const key = serviceKey();
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': contentType, 'x-upsert': 'true' },
    body: bytes as any,
  });
  if (!res.ok) throw new Error(`Dosya yüklenemedi (${res.status}): ${(await res.text()).slice(0, 200)}`);
}

/** Özel klasördeki dosyaları sil (ör. gönüllü silinince sertifikası). */
export async function storageDelete(bucket: string, paths: string[]) {
  if (!paths.length) return;
  const key = serviceKey();
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: paths }),
  });
  if (!res.ok) throw new Error(`Dosya silinemedi (${res.status})`);
}

/** Bir klasördeki tüm dosya adları (en fazla 100). */
export async function storageList(bucket: string, prefix: string): Promise<string[]> {
  const key = serviceKey();
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${bucket}`, {
    method: 'POST',
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 100 }),
  });
  if (!res.ok) return [];
  const rows = (await res.json()) as any[];
  return rows.filter((r) => r?.name).map((r) => `${prefix}/${r.name}`);
}

/** Özel dosya için kısa süreli görüntüleme linki. */
export async function storageSignedUrl(bucket: string, path: string, expiresIn = 600): Promise<string | null> {
  const key = serviceKey();
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn }),
  });
  if (!res.ok) return null;
  const j: any = await res.json();
  return j?.signedURL ? `${SUPABASE_URL}/storage/v1${j.signedURL}` : null;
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

/* ---------------- Google Apps Script (OED önerileri + kurs tablosu) ---------------- */

export async function gas(action: string, payload: Record<string, unknown> = {}): Promise<any> {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) throw new Error('APPS_SCRIPT_URL / APPS_SCRIPT_SECRET tanımlı değil');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, secret, ...payload }),
    redirect: 'follow',
  });
  const text = await res.text();
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error('Apps Script geçersiz yanıt verdi');
  }
  if (!body?.success) throw new Error(body?.error || 'Apps Script hatası');
  return body.data;
}

/* ---------------- Panel oturumu (kullanıcı adı + şifre, imzalı çerez) ---------------- */


const SESSION_COOKIE = 'oed_panel';
const SESSION_HOURS = 12;

function sessionKey(): string {
  const p = process.env.ADMIN_PASSWORD || '';
  const s = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!p) throw new Error('ADMIN_PASSWORD tanımlı değil');
  return createHash('sha256').update('panel|' + p + '|' + s).digest('hex');
}

function sign(v: string) {
  return createHmac('sha256', sessionKey()).update(v).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(user: unknown, pass: unknown): boolean {
  const U = process.env.ADMIN_USERNAME, P = process.env.ADMIN_PASSWORD;
  if (!U || !P) return false;
  return safeEqual(String(user ?? ''), U) && safeEqual(String(pass ?? ''), P);
}

export function setSession(res: any) {
  const exp = String(Date.now() + SESSION_HOURS * 3600_000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${exp}.${sign(exp)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}`
  );
}

export function clearSession(res: any) {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
}

export function hasSession(req: any): boolean {
  const raw = String(req.headers?.cookie || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(SESSION_COOKIE + '='));
  if (!raw) return false;
  const [exp, sig] = raw.slice(SESSION_COOKIE.length + 1).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  try {
    return safeEqual(sig, sign(exp));
  } catch {
    return false;
  }
}

/**
 * Yönetim paneli bildirimleri: panelden "bu telefona bildirim gönder" diyen tüm cihazlara gider.
 * Hata olsa bile asıl işlemi bozmaz (sessizce kaydeder).
 */
export async function notifyAdmins(n: { title: string; body: string; url?: string }) {
  try {
    if (!onesignalKey()) return;
    const rows = (await sb('admin_push_devices?select=subscription_id')) as { subscription_id: string }[];
    const ids = rows.map((r) => r.subscription_id).filter(Boolean);
    if (!ids.length) return;
    const { out } = await sendPush({
      include_subscription_ids: ids,
      headings: { tr: n.title, en: n.title },
      contents: { tr: n.body, en: n.body },
      ...linkTo(n.url || '/panel'),
      existing_android_channel_id: CHANNEL.info,
    });
    const invalid: string[] = Array.isArray(out?.errors?.invalid_player_ids) ? out.errors.invalid_player_ids : [];
    if (invalid.length) {
      await sb(`admin_push_devices?subscription_id=in.(${invalid.map((x) => `"${x}"`).join(',')})`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }).catch(() => {});
    }
  } catch (e: any) {
    console.error('Yönetici bildirimi gönderilemedi:', e?.message);
  }
}
