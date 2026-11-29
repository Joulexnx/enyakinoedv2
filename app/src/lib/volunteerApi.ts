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
  if (!res.ok) throw new Error(data?.error || `İşlem yapılamadı (sunucu kodu ${res.status}).`);
  return data;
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
  const data = await post({ action: 'location', id: v.id, token: v.token, lat, lng, playerId: playerId ?? null });
  if (data?.token) safeSet(KEY_TOKEN, data.token);
}

export async function leaveVolunteering() {
  const v = getStoredVolunteer();
  if (!v?.token) return false;
  await post({ action: 'leave', id: v.id, token: v.token });
  try {
    ['volunteer_id', 'volunteer_token', 'volunteer_name', 'volunteer_registered'].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* yok say */
  }
  return true;
}

export async function sendTestNotification() {
  const v = getStoredVolunteer();
  if (!v?.token) throw new Error('Bu cihazın kaydı eski. Gönüllülükten ayrılıp tekrar kayıt olun.');
  await post({ action: 'test', id: v.id, token: v.token });
}
