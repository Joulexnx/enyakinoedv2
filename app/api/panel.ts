// Yönetim paneli sunucusu: giriş + OED önerileri + gönüllüler + acil çağrılar + kurs merkezleri.
import { CHANNEL, ANNOUNCEMENT_BANNER, UPDATE_BANNER, allow, checkCredentials, linkTo, sendPush, clearSession, clientHash, gas, hasSession, onlyPost, readBody, notifyAdmins, rpc, sb, setSession, storageDelete, storageList, storageSignedUrl } from './_lib.js';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=tr.com.enyakinoed.twa';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OED_STATUSES = ['Beklemede', 'Onaylandı', 'Reddedildi'];

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);

  try {
    if (b.action === 'login') {
      if (!(await allow('panel-login', clientHash(req), 8, 15))) {
        return res.status(429).json({ error: 'Çok fazla deneme. 15 dakika sonra tekrar deneyin.' });
      }
      if (!checkCredentials(b.username, b.password)) return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
      setSession(res);
      return res.status(200).json({ ok: true });
    }
    if (b.action === 'logout') {
      clearSession(res);
      return res.status(200).json({ ok: true });
    }
    if (!hasSession(req)) return res.status(401).json({ error: 'Oturum gerekli.' });

    switch (b.action) {
      case 'me':
        return res.status(200).json({ ok: true });

      /* ---- Yönetici bildirimleri (bu cihaz) ---- */
      case 'pushRegister': {
        const id = String(b.subscriptionId || '');
        if (!/^[0-9a-f-]{20,64}$/i.test(id)) return res.status(400).json({ error: 'Bildirim kimliği alınamadı.' });
        await sb('admin_push_devices', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ subscription_id: id, label: String(b.label || '').slice(0, 80) || null }),
        });
        return res.status(200).json({ ok: true });
      }
      case 'pushStatus': {
        const id = String(b.subscriptionId || '');
        const rows = /^[0-9a-f-]{20,64}$/i.test(id) ? await sb(`admin_push_devices?select=subscription_id&subscription_id=eq.${id}`) : [];
        const all = await sb('admin_push_devices?select=subscription_id');
        return res.status(200).json({ registered: rows.length > 0, devices: all.length });
      }
      case 'pushUnregister': {
        const id = String(b.subscriptionId || '');
        if (!/^[0-9a-f-]{20,64}$/i.test(id)) return res.status(400).json({ error: 'Geçersiz kimlik.' });
        await sb(`admin_push_devices?subscription_id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
        return res.status(200).json({ ok: true });
      }
      /* ---- Duyuru: yöneticinin yazdığı özel bildirim ---- */
      case 'broadcast': {
        const title = String(b.title || '').trim().slice(0, 65);
        const body = String(b.body || '').trim().slice(0, 240);
        const path = String(b.path || '/').trim() || '/';
        const target = ['all', 'me', 'volunteers', 'selected'].includes(b.target) ? String(b.target) : 'app';
        if (title.length < 3 || body.length < 3) return res.status(400).json({ error: 'Başlık ve mesaj yazın.' });
        const toPlay = path === 'play';
        if (!toPlay && !/^\/[\w\-./?=&%#]*$/.test(path)) return res.status(400).json({ error: "Bağlantı '/' ile başlayan bir site sayfası olmalı (ör. /rehber)." });
        // Kendine denemeler ayrı ve geniş sınırda; gerçek duyurular saatte 20
        if (target === 'me') {
          if (!(await allow('panel-broadcast-test', 'panel', 60, 60))) return res.status(429).json({ error: 'Saatte en fazla 60 deneme bildirimi gönderilebilir.' });
        } else if (!(await allow('panel-broadcast', 'panel', 20, 60))) return res.status(429).json({ error: 'Saatte en fazla 20 duyuru gönderilebilir.' });
        let audience: Record<string, unknown>;
        if (target === 'me') {
          const ids = (await sb('admin_push_devices?select=subscription_id')).map((r: any) => r.subscription_id).filter(Boolean);
          if (!ids.length) return res.status(400).json({ error: 'Önce bu cihaza panel bildirimlerini açın.' });
          audience = { include_subscription_ids: ids };
        } else if (target === 'volunteers' || target === 'selected') {
          // Gönüllüler: kayıtta tutulan bildirim kimliği (player_id) ile
          let q = 'volunteers?select=player_id&player_id=not.is.null';
          if (target === 'volunteers') q += '&approved=eq.true&is_active=eq.true';
          else {
            const sel = (Array.isArray(b.volunteerIds) ? b.volunteerIds : []).map(String).filter((x: string) => UUID.test(x)).slice(0, 500);
            if (!sel.length) return res.status(400).json({ error: 'En az bir gönüllü seçin.' });
            q += `&id=in.(${sel.join(',')})`;
          }
          const ids = [...new Set((await sb(q)).map((r: any) => r.player_id).filter(Boolean))];
          if (!ids.length) return res.status(400).json({ error: 'Seçilen gönüllülerde bildirimi açık kimse yok.' });
          audience = { include_subscription_ids: ids };
        } else if (target === 'app') {
          // Uygulama açılırken "kaynak=uygulama" etiketi eklenir (src/lib/onesignal.ts)
          audience = { filters: [{ field: 'tag', key: 'kaynak', relation: '=', value: 'uygulama' }] };
        } else {
          audience = { included_segments: ['Total Subscriptions'] };
        }
        const { ok, out } = await sendPush({
          ...audience,
          headings: { tr: title, en: title },
          contents: { tr: body, en: body },
          // 'play': güncelleme duyurusu. app_url uygulamada Play Store'u açar, web_url tarayıcıda.
          ...(toPlay ? { app_url: PLAY_URL, web_url: PLAY_URL } : linkTo(path)),
          ...(b.image ? { big_picture: toPlay ? UPDATE_BANNER : ANNOUNCEMENT_BANNER, chrome_web_image: toPlay ? UPDATE_BANNER : ANNOUNCEMENT_BANNER } : {}),
          existing_android_channel_id: CHANNEL.news,
          ttl: 3 * 86400,
        });
        const errs = out?.errors;
        const noOne = Array.isArray(errs) && errs.some((m: string) => /not subscribed|no recipients|All included players/i.test(String(m)));
        if (noOne) return res.status(200).json({ ok: true, recipients: 0 });
        if (!ok || (errs && !(typeof errs === 'object' && !Array.isArray(errs) && Object.keys(errs).every((k) => k === 'invalid_player_ids')))) {
          console.error('Duyuru hatası:', JSON.stringify(out).slice(0, 300));
          return res.status(502).json({ error: 'Bildirim gönderilemedi: ' + JSON.stringify(errs || out).slice(0, 160) });
        }
        await sb('admin_broadcasts', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ title, body, path, target, onesignal_id: out?.id || null, recipients: typeof out?.recipients === 'number' ? out.recipients : null }),
        }).catch(() => {});
        return res.status(200).json({ ok: true, recipients: typeof out?.recipients === 'number' ? out.recipients : null });
      }
      case 'broadcasts':
        return res.status(200).json({ data: await sb('admin_broadcasts?select=*&order=created_at.desc&limit=30').catch(() => []) });

      case 'pushTest':
        await notifyAdmins({ title: 'Panel bildirimleri açık ✓', body: 'Acil çağrı, yeni gönüllü, OED önerisi ve kurs başvurusu geldiğinde buradan haber alacaksın.', url: '/panel' });
        return res.status(200).json({ ok: true });

      /* ---- OED önerileri (E-Tablo) ---- */
      case 'oeds':
        return res.status(200).json({ data: await gas('listOeds', { status: b.status || '' }) });
      case 'updateOed': {
        const d = b.data || {};
        if (!d.id) return res.status(400).json({ error: 'Kayıt seçilmedi.' });
        if (d.status && !OED_STATUSES.includes(d.status)) return res.status(400).json({ error: 'Geçersiz durum.' });
        for (const k of ['lat', 'lng']) if (d[k] !== undefined && !Number.isFinite(Number(d[k]))) return res.status(400).json({ error: 'Geçersiz koordinat.' });
        return res.status(200).json({ data: await gas('updateOed', { data: d }) });
      }

      /* ---- Gönüllüler (Supabase) ---- */
      case 'volunteers':
        return res.status(200).json({
          data: await sb('volunteers?select=id,name,phone,certified,approved,is_active,updated_at,created_at,player_id,cert_status,cert_path,cert_uploaded_at,call_responses(status)&order=created_at.desc&limit=1000'),
        });
      case 'updateVolunteer': {
        if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
        const patch: Record<string, unknown> = {};
        if (typeof b.approved === 'boolean') patch.approved = b.approved;
        if (typeof b.is_active === 'boolean') patch.is_active = b.is_active;
        if (['verified', 'rejected', 'pending'].includes(b.cert_status)) {
          patch.cert_status = b.cert_status;
          patch.cert_reviewed_at = new Date().toISOString();
          if (b.cert_status === 'verified') patch.certified = true;
        }
        if (!Object.keys(patch).length) return res.status(400).json({ error: 'Değişiklik yok.' });
        await sb(`volunteers?id=eq.${b.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) });
        // Gönüllüye haber ver: kayıt onaylandı / sertifika doğrulandı
        const msg =
          patch.approved === true
            ? { tr: ['🙌 Gönüllü kaydın onaylandı', 'Artık yakınında biri kalp masajı ya da OED yardımı istediğinde haber alacaksın. Teşekkürler!'] }
            : patch.cert_status === 'verified'
              ? { tr: ['🎓 Sertifikan doğrulandı', 'İlk yardım sertifikan onaylandı; gönüllü kartında artık rozetin görünüyor.'] }
              : null;
        if (msg) {
          const v = (await sb(`volunteers?select=player_id&id=eq.${b.id}&limit=1`).catch(() => []))?.[0];
          if (v?.player_id) {
            await sendPush({
              include_subscription_ids: [v.player_id],
              headings: { tr: msg.tr[0], en: msg.tr[0] },
              contents: { tr: msg.tr[1], en: msg.tr[1] },
              ...linkTo('/'),
              existing_android_channel_id: CHANNEL.info,
            }).catch((e) => console.error('onay bildirimi gönderilemedi:', e?.message));
          }
        }
        return res.status(200).json({ ok: true });
      }

      case 'certUrl': {
        if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
        const rows = await sb(`volunteers?select=cert_path&id=eq.${b.id}&limit=1`);
        const path = rows?.[0]?.cert_path;
        if (!path) return res.status(404).json({ error: 'Sertifika yüklenmemiş.' });
        return res.status(200).json({ url: await storageSignedUrl('sertifikalar', path, 300) });
      }

      case 'deleteVolunteer': {
        if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Geçersiz kayıt.' });
        // Kişisel veri: gönüllünün yüklediği sertifika dosyaları da silinir
        await storageDelete('sertifikalar', await storageList('sertifikalar', String(b.id))).catch((e) => console.error('sertifika silinemedi:', e?.message));
        await sb(`volunteers?id=eq.${b.id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
        return res.status(200).json({ ok: true });
      }

      /* ---- Acil çağrılar (Supabase) ---- */
      case 'calls':
        return res.status(200).json({
          data: await sb('emergency_calls?select=id,created_at,lat,lng,radius_m,notified_count,error,status,call_responses(status,role)&order=created_at.desc&limit=300'),
        });

      /* ---- Ziyaret sayacı (anonim) ---- */
      case 'visits':
        return res.status(200).json({ data: await rpc('visit_stats', {}) });

      /* ---- Kurs merkezleri (mevcut E-Tablo) ---- */
      case 'courses':
        return res.status(200).json({ data: await gas('listCourses') });
      case 'updateCourse': {
        const d = b.data || {};
        if (!d.kursId || typeof d.status !== 'string' || !d.status.trim() || d.status.length > 30) return res.status(400).json({ error: 'Geçersiz istek.' });
        return res.status(200).json({ data: await gas('updateCourse', { data: { kursId: d.kursId, status: d.status } }) });
      }
    }
    return res.status(400).json({ error: 'Bilinmeyen işlem.' });
  } catch (e: any) {
    console.error('panel hatası:', e?.message);
    return res.status(500).json({ error: e?.message || 'Sunucu hatası.' });
  }
}
