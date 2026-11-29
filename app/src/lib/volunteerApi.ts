// Gönüllü işlemleri artık doğrudan veritabanına değil, sunucudaki /api/volunteer'a gider.
const KEY_ID = 'volunteer_id';
const KEY_TOKEN = 'volunteer_token';

export interface StoredVolunteer {
  id: string;
  token: string | null;
}

function safeGet(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* gizli sekme vb. */
  }
}

export function getStoredVolunteer(): StoredVolunteer | null {
  const id = safeGet(KEY_ID);
  return id ? { id, token: safeGet(KEY_TOKEN) } : null;
}

async function post(body: Record<string, unknown>) {
  const res = await fetch('/api/volunteer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error || `İşlem yapılamadı (sunucu kodu ${res.status}).`), { status: res.status });
  return data;
}

/** Sunucu "kayıt yok / doğrulanamadı" dedi mi? (gönüllü panelden silinmiş olabilir) */
const isGone = (e: unknown) => [400, 403, 404].includes((e as { status?: number })?.status ?? 0);

/** Bu cihazdaki gönüllü kaydını siler ve sayfaya haber verir */
export function clearStoredVolunteer() {
  try {
    ['volunteer_id', 'volunteer_token', 'volunteer_name', 'volunteer_registered'].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* yok say */
  }
  window.dispatchEvent(new Event('volunteer-cleared'));
}

/**
 * Cihazdaki kayıt sunucuda hâlâ var mı? Yoksa (ör. panelden silindiyse) cihazı temizler ve false döner.
 * Ağ hatasında kayda dokunmaz.
 */
export async function verifyStoredVolunteer(): Promise<boolean> {
  const v = getStoredVolunteer();
  if (!v) return false;
  if (!v.token) {
    clearStoredVolunteer();
    return false;
  }
  try {
    await post({ action: 'me', id: v.id, token: v.token });
    return true;
  } catch (e) {
    if (isGone(e)) {
      clearStoredVolunteer();
      return false;
    }
    return true;
  }
}

export async function registerVolunteer(input: {
  name: string;
  phone: string;
  lat: number;
  lng: number;
  certified: boolean;
  consent: boolean;
  playerId: string | null;
}) {
  const data = await post({ action: 'register', ...input });
  safeSet(KEY_ID, data.id);
  safeSet(KEY_TOKEN, data.token);
  safeSet('volunteer_name', input.name);
  safeSet('volunteer_registered', 'true');
  return data as { id: string; token: string };
}

export async function sendVolunteerLocation(lat: number, lng: number, playerId?: string | null) {
  const v = getStoredVolunteer();
  if (!v) return;
  try {
    const data = await post({ action: 'location', id: v.id, token: v.token, lat, lng, playerId: playerId ?? null });
    if (data?.token) safeSet(KEY_TOKEN, data.token);
  } catch (e) {
    // Kayıt sunucuda yoksa cihazdaki eski kaydı temizle
    if ((e as { status?: number })?.status === 403) clearStoredVolunteer();
    throw e;
  }
}

export async function leaveVolunteering() {
  const v = getStoredVolunteer();
  if (v?.token) {
    try {
      await post({ action: 'leave', id: v.id, token: v.token });
    } catch (e) {
      // Kayıt zaten silinmişse ayrılma başarılı sayılır; diğer hatalarda (ağ vb.) kullanıcıya söyle
      if (!isGone(e)) throw e;
    }
  }
  clearStoredVolunteer();
  return true;
}

export async function sendTestNotification() {
  const v = getStoredVolunteer();
  if (!v?.token) throw new Error('Bu cihazın kaydı eski. Gönüllülükten ayrılıp tekrar kayıt olun.');
  await post({ action: 'test', id: v.id, token: v.token });
}

export interface VolunteerStats {
  name: string;
  since: string;
  certStatus: 'none' | 'pending' | 'verified' | 'rejected';
  responses: number;
  arrived: number;
  lastResponseAt: string | null;
}

/** Bu cihazdaki gönüllünün kendi kartı (yanıt sayısı, rozet durumu) */
export async function getVolunteerStats(): Promise<VolunteerStats> {
  const v = getStoredVolunteer();
  if (!v?.token) throw new Error('Kayıt bulunamadı.');
  return post({ action: 'me', id: v.id, token: v.token });
}

/** Görseli küçültüp JPEG'e çevirir (en uzun kenar 1600 px); PDF olduğu gibi gider. */
async function prepareCertFile(file: File): Promise<{ type: string; base64: string }> {
  const toB64 = (blob: Blob) =>
    new Promise<string>((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(',')[1] || '');
      r.onerror = () => fail(r.error);
      r.readAsDataURL(blob);
    });
  if (file.type === 'application/pdf') {
    if (file.size > 3 * 1024 * 1024) throw new Error('PDF en fazla 3 MB olabilir.');
    return { type: file.type, base64: await toB64(file) };
  }
  if (!file.type.startsWith('image/')) throw new Error('Fotoğraf ya da PDF seçin.');
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Görsel işlenemedi.'))), 'image/jpeg', 0.85));
  return { type: 'image/jpeg', base64: await toB64(blob) };
}

/** İlk yardım sertifikası yükle; yönetici onaylayınca "doğrulanmış" rozeti */
export async function uploadCertificate(file: File) {
  const v = getStoredVolunteer();
  if (!v?.token) throw new Error('Kayıt bulunamadı.');
  const { type, base64 } = await prepareCertFile(file);
  return post({ action: 'cert', id: v.id, token: v.token, type, file: base64 });
}
