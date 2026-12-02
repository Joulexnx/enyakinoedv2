// Yönetim paneli sunucusu: giriş + OED önerileri + gönüllüler + acil çağrılar + kurs merkezleri.
import { allow, checkCredentials, clearSession, clientHash, gas, hasSession, onlyPost, readBody, notifyAdmins, rpc, sb, setSession, storageDelete, storageList, storageSignedUrl } from './_lib.js';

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
