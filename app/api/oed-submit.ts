// Ziyaretçinin "OED ekle" formu. Kayıt E-Tablo'ya "Beklemede" olarak düşer, onaylanınca haritada görünür.
import { allow, clientHash, gas, inTurkey, notifyAdmins, onlyPost, readBody } from './_lib.js';

const MAX_PHOTO_B64 = 3_000_000; // ~2,2 MB (istemci zaten küçültüyor)

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);
  // E-Tablo formül enjeksiyonunu önle: =, +, -, @ ile başlayan metin formül olarak çalışmasın
  const s = (v: unknown, n: number) => {
    const t = String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    return /^[=+\-@]/.test(t) ? `'${t}` : t;
  };

  const name = s(b.name, 120);
  if (name.length < 3) return res.status(400).json({ error: 'Yer adını yazın.' });
  if (!inTurkey(b.lat, b.lng)) return res.status(400).json({ error: '"Şu an yanındayım" ile konum ekleyin.' });
  if (b.photo && (typeof b.photo.data !== 'string' || b.photo.data.length > MAX_PHOTO_B64)) {
    return res.status(400).json({ error: 'Fotoğraf çok büyük.' });
  }

  try {
    if (!(await allow('oed-submit', clientHash(req), 6, 60))) {
      return res.status(429).json({ error: 'Çok fazla gönderim. Lütfen daha sonra tekrar deneyin.' });
    }
    const out = await gas('submitOed', {
      data: {
        name,
        location: s(b.location, 300),
        hours: s(b.hours, 60),
        city: s(b.city, 40),
        district: s(b.district, 40),
        finder: s(b.finder, 80),
        lat: b.lat,
        lng: b.lng,
        accuracy: Number.isFinite(Number(b.accuracy)) ? Number(b.accuracy) : '',
        photo: b.photo ? { data: b.photo.data, mimeType: 'image/jpeg' } : null,
      },
    });
    await notifyAdmins({ title: '📍 Yeni OED önerisi', body: `${name.slice(0, 80)} onayını bekliyor.`, url: '/panel?sekme=oed' });
    return res.status(200).json({ ok: true, id: out?.id });
  } catch (e: any) {
    console.error('oed-submit hatası:', e?.message);
    return res.status(500).json({ error: 'Gönderilemedi, lütfen tekrar deneyin.' });
  }
}

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };
