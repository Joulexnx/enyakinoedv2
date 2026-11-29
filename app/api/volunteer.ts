// Gönüllü kaydı, konum güncelleme ve ayrılma. Veritabanına yalnızca bu sunucu kodu yazar.
import { NOTIFICATION_STYLE, ONESIGNAL_APP_ID, allow, clientHash, inTurkey, onlyPost, readBody, rpc, sb } from './_lib.js';

declare const process: { env: Record<string, string | undefined> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);
  const hash = clientHash(req);

  try {
    if (b.action === 'register') {
      if (!(await allow('register', hash, 5, 60))) {
        return res.status(429).json({ error: 'Çok fazla kayıt denemesi. Lütfen daha sonra tekrar deneyin.' });
      }
      const name = String(b.name || '').trim();
      const phone = String(b.phone || '').trim();
      if (name.length < 2 || name.length > 80) return res.status(400).json({ error: 'Ad soyad geçersiz.' });
      if (!/^[0-9+\s()-]{10,20}$/.test(phone)) return res.status(400).json({ error: 'Telefon numarası geçersiz.' });
      if (!inTurkey(b.lat, b.lng)) return res.status(400).json({ error: 'Konum alınamadı ya da Türkiye dışında.' });
      if (b.consent !== true) return res.status(400).json({ error: 'Onay kutusu işaretlenmeli.' });

      const rows = await rpc('register_volunteer', {
        p_name: name,
        p_phone: phone,
        p_lat: b.lat,
        p_lng: b.lng,
        p_certified: b.certified === true,
        p_player_id: typeof b.playerId === 'string' && b.playerId ? b.playerId.slice(0, 100) : null,
      });
      const row = Array.isArray(rows) ? rows[0] : rows;
      return res.status(200).json({ id: row.volunteer_id, token: row.device_token });
    }

    if (b.action === 'location') {
      if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
      if (!inTurkey(b.lat, b.lng)) return res.status(400).json({ error: 'Geçersiz konum.' });
      if (!(await allow('location', hash, 30, 10))) return res.status(429).json({ error: 'Çok sık güncelleme.' });
      const token = await rpc('update_volunteer_location', {
        p_id: b.id,
        p_token: UUID.test(String(b.token)) ? b.token : null,
        p_lat: b.lat,
        p_lng: b.lng,
        p_player_id: typeof b.playerId === 'string' ? b.playerId.slice(0, 100) : null,
      });
      if (!token) return res.status(403).json({ error: 'Kayıt doğrulanamadı.' });
      return res.status(200).json({ token });
    }

    if (b.action === 'leave') {
      if (!UUID.test(String(b.id)) || !UUID.test(String(b.token))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
      const ok = await rpc('leave_volunteering', { p_id: b.id, p_token: b.token });
      return res.status(ok ? 200 : 403).json({ ok: !!ok });
    }

    if (b.action === 'test') {
      // Yalnızca bu cihazın kendisine test bildirimi (başka gönüllüye gitmez)
      if (!UUID.test(String(b.id)) || !UUID.test(String(b.token))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
      if (!(await allow('test', hash, 3, 10))) return res.status(429).json({ error: 'Biraz bekleyip tekrar deneyin.' });
      const rows = await sb(`volunteers?select=player_id&id=eq.${b.id}&device_token=eq.${b.token}&limit=1`);
      if (!rows?.length) return res.status(403).json({ error: 'Kayıt doğrulanamadı.' });
      const playerId = rows[0].player_id;
      if (!playerId) return res.status(400).json({ error: 'Bu cihazda bildirim izni yok. Tarayıcı ayarlarından izin verip sayfayı yenileyin.' });
      const key = (process.env.ONESIGNAL_REST_API_KEY || process.env.ONESIGNAL_API_KEY);
      if (!key) return res.status(500).json({ error: 'Bildirim servisi yapılandırılmamış.' });
      const r = await fetch('https://api.onesignal.com/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Key ${key}` },
        body: JSON.stringify({
          app_id: ONESIGNAL_APP_ID,
          target_channel: 'push',
          include_subscription_ids: [playerId],
          headings: { tr: 'Bildirimler hazır ✓', en: 'Notifications ready ✓' },
          contents: { tr: 'Yakınında biri yardım istediğinde bu şekilde haber alacaksın. Teşekkürler, gönüllü!', en: 'You will be notified like this when someone nearby needs help.' },
          url: 'https://www.enyakinoed.com.tr/',
          ...NOTIFICATION_STYLE,
        }),
      });
      const out: any = await r.json().catch(() => ({}));
      if (Array.isArray(out?.errors?.invalid_player_ids) && out.errors.invalid_player_ids.length) {
        await sb(`volunteers?id=eq.${b.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ player_id: null }) }).catch(() => {});
        return res.status(400).json({ error: 'Bu cihazın bildirim aboneliği geçersiz. Sayfayı yenileyip bildirim izni verin.' });
      }
      if (!r.ok || out?.errors) {
        console.error('Test bildirimi hatası:', JSON.stringify(out).slice(0, 300));
        return res.status(502).json({ error: 'Test bildirimi gönderilemedi.' });
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Bilinmeyen işlem.' });
  } catch (e: any) {
    console.error('volunteer API hatası:', e?.message);
    return res.status(500).json({ error: 'İşlem şu anda yapılamıyor. Lütfen tekrar deneyin.' });
  }
}
