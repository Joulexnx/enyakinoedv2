// Sunucumuzdan geçmeyen olaylar için yöneticiye bildirim (şimdilik: kurs merkezi başvurusu Google Apps Script'e gider).
// Herkese açık olduğu için metin sabit kalıptadır ve sıkı hız sınırı vardır.
import { allow, clientHash, notifyAdmins, onlyPost, readBody } from './_lib.js';

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);
  try {
    if (b.type !== 'course') return res.status(400).json({ error: 'Bilinmeyen bildirim.' });
    // kişi başı saatte 3, tüm site için günde 30
    if (!(await allow('notify-course', clientHash(req), 3, 60)) || !(await allow('notify-course-all', 'site', 30, 24 * 60))) {
      return res.status(429).json({ error: 'Çok sık.' });
    }
    // Merkez adı: yalnızca harf, rakam ve temel noktalama; en fazla 60 karakter
    const name = String(b.name || '')
      .replace(/[^\p{L}\p{N} .,&'()-]/gu, '')
      .trim()
      .slice(0, 60);
    await notifyAdmins({
      title: '🎓 Yeni kurs merkezi başvurusu',
      body: name ? `${name} En Yakın OED'de listelenmek için başvurdu.` : 'Bir eğitim merkezi listelenmek için başvurdu.',
      url: '/panel?sekme=courses',
    });
    return res.status(200).json({ ok: true });
  } catch (e: any) {
    console.error('notify hatası:', e?.message);
    return res.status(200).json({ ok: false });
  }
}
