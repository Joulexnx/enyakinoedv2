// Acil durumda yakındaki ONAYLI gönüllülere bildirim gönderir.
// Gönüllü konumları ve kimlikleri asla tarayıcıya dönmez; yalnızca kaç kişiye gittiği döner.
import { CHANNEL, NOTIFICATION_BANNER, allow, clientHash, distanceM, inTurkey, notifyAdmins, onesignalKey, onlyPost, readBody, sb, sendPush } from './_lib.js';

declare const process: { env: Record<string, string | undefined> };

const RADII = [500, 1000]; // metre; en fazla 1 km. 500 m'de 3 kişi yoksa 1 km'ye genişler
const MIN_TARGET = 3;
const MAX_TARGET = 25;
const WALK_MPS = 1.4; // yürüme hızı

/** Bildirimde gösterilecek mesafe: 50 m (1 km üstünde 100 m) adımlarla, en az 50 m. */
function roundDistance(d: number) {
  const step = d >= 1000 ? 100 : 50;
  return Math.max(50, Math.round(d / step) * step);
}

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);
  const lat = b.lat, lng = b.lng;

  if (b.confirmed112 !== true) return res.status(400).json({ error: "Önce 112'yi aradığınızı onaylayın." });
  if (!inTurkey(lat, lng)) return res.status(400).json({ error: 'Konum alınamadı.' });

  if (!onesignalKey()) return res.status(500).json({ error: 'Bildirim servisi yapılandırılmamış.' });

  const hash = clientHash(req);
  try {
    // Kötüye kullanım sınırları: aynı cihaz/ağ 10 dk'da 3, aynı bölge 10 dk'da 4, tüm sistem saatte 200 çağrı
    if (!(await allow('emergency', hash, 3, 10))) {
      return res.status(429).json({ error: 'Kısa sürede çok fazla çağrı yapıldı. 112 ile iletişimde kalın.' });
    }
    // Aynı ~500 m'lik bölgeden 10 dakikada en fazla 4 çağrı (farklı IP'lerle aynı yere taciz önlenir)
    const area = `${Math.round(lat * 200)}_${Math.round(lng * 200)}`;
    if (!(await allow('emergency-area', area, 4, 10))) {
      return res.status(429).json({ error: 'Bu bölgedeki gönüllülere az önce haber verildi. 112 ile iletişimde kalın.' });
    }
    if (!(await allow('emergency-global', 'tum', 200, 60))) {
      return res.status(429).json({ error: 'Sistem şu an yoğun. 112 ile iletişimde kalın.' });
    }

    // 1 km çevredeki onaylı, aktif, bildirimi açık gönüllüler (önce kutuyla kaba eleme)
    const dLat = 0.012, dLng = 0.016; // ~1,3 km'lik ön eleme kutusu
    const q =
      `volunteers?select=lat,lng,player_id,phone,updated_at&approved=eq.true&is_active=eq.true&player_id=not.is.null` +
      `&lat=gte.${lat - dLat}&lat=lte.${lat + dLat}&lng=gte.${lng - dLng}&lng=lte.${lng + dLng}&limit=500`;
    const rows: { lat: number; lng: number; player_id: string; phone: string | null; updated_at: string | null }[] = await sb(q);

    const withDist = dedupeByPhone(rows)
      .map((r) => ({ id: r.player_id, d: distanceM(lat, lng, r.lat, r.lng) }))
      .sort((a, b2) => a.d - b2.d);

    let radius = RADII[RADII.length - 1];
    let targets = withDist.filter((v) => v.d <= radius);
    for (const r of RADII) {
      const inR = withDist.filter((v) => v.d <= r);
      if (inR.length >= MIN_TARGET) { radius = r; targets = inR; break; }
    }
    targets = targets.slice(0, MAX_TARGET);

    let onesignalId: string | null = null;
    let error: string | null = null;

    // Çağrı önce kaydedilir: kimliği bildirimdeki "Geliyorum" sayfasına, gizli anahtarı arayanın canlı durum ekranına gider
    const [call] = await sb('emergency_calls?select=id,caller_token', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ lat, lng, client_hash: hash, radius_m: radius, notified_count: 0 }),
    });
    const callUrl = `https://www.enyakinoed.com.tr/cagri/${call.id}`;

    if (targets.length) {
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;
      // Her gönüllüye kendi mesafesi yazsın: yakın mesafeler aynı bildirimde toplanır (en fazla birkaç istek)
      const groups = new Map<number, string[]>();
      for (const t of targets) {
        const key = roundDistance(t.d);
        groups.set(key, [...(groups.get(key) || []), t.id]);
      }
      const invalid: string[] = [];
      let sent = 0;
      const results = await Promise.all(
        [...groups].map(([dist, ids]) => {
          const mins = Math.max(1, Math.round(dist / WALK_MPS / 60));
          const distTr = dist >= 1000 ? `${(dist / 1000).toFixed(1).replace('.', ',')} km` : `${dist} m`;
          const distEn = dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${dist} m`;
          return sendPush({
            include_subscription_ids: ids,
            headings: { tr: `🚨 ${distTr} uzağında acil durum`, en: `🚨 Emergency ${distEn} from you` },
            contents: {
              tr: `Biri kalp masajı ve OED yardımı bekliyor · yürüyerek yaklaşık ${mins} dk. Yanında OED varsa getir. Gelebiliyorsan "Geliyorum"a dokun.`,
              en: `Someone needs CPR and an AED · about ${mins} min on foot. Bring an AED if you have one. Tap "I'm coming" if you can help.`,
            },
            // web_url: yalnız tarayıcı aboneleri; mobil uygulama data.url ile kendi içinde açar (url tarayıcıya atardı)
            web_url: callUrl,
            chrome_web_image: NOTIFICATION_BANNER,
            big_picture: NOTIFICATION_BANNER,
            web_buttons: [
              { id: 'geliyorum', text: '✋ Geliyorum', url: `${callUrl}?yanit=geliyorum` },
              { id: 'yol', text: '🧭 Yol tarifi', url: mapsUrl },
            ],
            buttons: [{ id: 'geliyorum', text: '✋ Geliyorum' }, { id: 'yol', text: '🧭 Yol tarifi' }],
            require_interaction: true,
            data: { latitude: lat, longitude: lng, type: 'emergency', callId: call.id, url: callUrl, mapsUrl },
            existing_android_channel_id: CHANNEL.emergency,
            android_visibility: 1,
            priority: 10,
            ttl: 900,
          }).then((x) => ({ ...x, ids }));
        }),
      );
      for (const { ok, out, ids } of results) {
        onesignalId = onesignalId || out?.id || null;
        const bad: string[] = Array.isArray(out?.errors?.invalid_player_ids) ? out.errors.invalid_player_ids : [];
        invalid.push(...bad);
        const otherErrors = out?.errors && !Array.isArray(out.errors) ? Object.keys(out.errors).filter((k) => k !== 'invalid_player_ids') : out?.errors;
        const noneSubscribed = Array.isArray(out?.errors) && out.errors.some((m: string) => /not subscribed/i.test(String(m)));
        if (noneSubscribed) continue;
        if (!ok || (Array.isArray(otherErrors) ? otherErrors.length : otherErrors)) {
          error = error || JSON.stringify(out?.errors || out).slice(0, 300);
          continue;
        }
        sent += ids.filter((id) => !bad.includes(id)).length;
      }
      if (invalid.length) {
        // Geçersiz/eskimiş abonelikleri temizle; kalanlara bildirim yine gitti
        await sb(`volunteers?player_id=in.(${invalid.map((x) => `"${x}"`).join(',')})`, {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ player_id: null }),
        }).catch(() => {});
      }
      // Bir grup gittiyse çağrı başarılı sayılır
      if (sent > 0) error = null;
      targets = targets.filter((t) => !invalid.includes(t.id)).slice(0, sent);
    }

    await sb(`emergency_calls?id=eq.${call.id}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ radius_m: radius, notified_count: error ? 0 : targets.length, onesignal_id: onesignalId, error }),
    });

    if (error) {
      console.error('OneSignal hatası:', error);
      return res.status(502).json({ error: 'Bildirim gönderilemedi. 112 ile iletişimde kalın.' });
    }
    await notifyAdmins({ title: '🚨 Acil çağrı yapıldı', body: targets.length ? `${targets.length} gönüllüye bildirim gitti (${radius >= 1000 ? radius / 1000 + ' km' : radius + ' m'} içinde).` : 'Yakında bildirim alabilecek gönüllü yoktu.', url: '/panel?sekme=calls' });
    return res.status(200).json({ notified: targets.length, radius, callId: call.id, callerToken: call.caller_token });
  } catch (e: any) {
    console.error('emergency-alert hatası:', e?.message);
    return res.status(500).json({ error: 'Gönüllüler şu anda çağrılamıyor. 112 ile iletişimde kalın.' });
  }
}

/**
 * Aynı kişi hem siteden hem mobil uygulamadan kayıtlıysa (aynı telefon) bildirimi bir kez alsın:
 * konumu en son güncellenen kayıt (o an kullandığı cihaz) seçilir. Telefonsuz kayıtlara dokunulmaz.
 */
export function dedupeByPhone<T extends { phone: string | null; updated_at: string | null }>(rows: T[]): T[] {
  const byPhone = new Map<string, T>();
  const out: T[] = [];
  for (const r of rows) {
    const digits = (r.phone || '').replace(/\D/g, '');
    const key = digits.length >= 10 ? digits.slice(-10) : '';
    if (!key) { out.push(r); continue; }
    const prev = byPhone.get(key);
    if (!prev || Date.parse(r.updated_at || '') > Date.parse(prev.updated_at || '')) byPhone.set(key, r);
  }
  return out.concat([...byPhone.values()]);
}
