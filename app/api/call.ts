// Acil çağrı koordinasyonu: gönüllü yanıtı ("Geliyorum"), görev ataması (olay yeri / OED getir) ve arayana canlı durum.
import { allow, clientHash, distanceM, inTurkey, onlyPost, readBody, sb } from './_lib.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CALL_MAX_AGE_MS = 2 * 3600_000; // 2 saatten eski çağrılar kapalı sayılır
const MAX_VOLUNTEER_DISTANCE_M = 5000; // gönüllü konumu bundan uzaksa yanıt kabul edilmez

type Call = { id: string; lat: number; lng: number; created_at: string; status: string; caller_token: string; notified_count: number };

async function loadCall(id: string): Promise<Call | null> {
  const rows = await sb(`emergency_calls?select=id,lat,lng,created_at,status,caller_token,notified_count&id=eq.${id}&limit=1`);
  return rows?.[0] || null;
}

const isOpen = (c: Call) => c.status === 'active' && Date.now() - new Date(c.created_at).getTime() < CALL_MAX_AGE_MS;

export default async function handler(req: any, res: any) {
  if (!onlyPost(req, res)) return;
  const b = readBody(req);
  if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Geçersiz çağrı.' });

  try {
    const call = await loadCall(b.id);
    if (!call) return res.status(404).json({ error: 'Çağrı bulunamadı.' });

    /* ---- Gönüllü sayfası: çağrı bilgisi (konum yalnızca bildirimi alanlarda olan link ile) ---- */
    if (b.action === 'get') {
      const responses = await sb(`call_responses?select=status,role&call_id=eq.${call.id}`);
      return res.status(200).json({
        lat: call.lat,
        lng: call.lng,
        createdAt: call.created_at,
        open: isOpen(call),
        coming: responses.filter((r: any) => r.status !== 'declined').length,
        oedTaken: responses.some((r: any) => r.role === 'oed' && r.status !== 'declined'),
      });
    }

    /* ---- Gönüllü yanıtı ---- */
    if (b.action === 'respond') {
      if (!UUID.test(String(b.volunteerId)) || !UUID.test(String(b.token))) return res.status(403).json({ error: 'Bu cihaz gönüllü olarak kayıtlı değil.' });
      if (!['coming', 'declined', 'arrived'].includes(b.status)) return res.status(400).json({ error: 'Geçersiz yanıt.' });
      if (!isOpen(call)) return res.status(410).json({ error: 'Bu çağrı kapandı. Teşekkürler!' });
      if (!(await allow('call-respond', clientHash(req), 20, 10))) return res.status(429).json({ error: 'Çok sık deneme.' });

      const vols = await sb(`volunteers?select=id,lat,lng,approved,is_active&id=eq.${b.volunteerId}&device_token=eq.${b.token}&limit=1`);
      const v = vols?.[0];
      if (!v || !v.approved || !v.is_active) return res.status(403).json({ error: 'Gönüllü kaydı doğrulanamadı.' });
      const vLat = inTurkey(b.lat, b.lng) ? b.lat : v.lat;
      const vLng = inTurkey(b.lat, b.lng) ? b.lng : v.lng;
      if (distanceM(vLat, vLng, call.lat, call.lng) > MAX_VOLUNTEER_DISTANCE_M) {
        return res.status(403).json({ error: 'Olay yerine çok uzaksın; yine de teşekkürler.' });
      }

      const existing = (await sb(`call_responses?select=volunteer_id,status,role&call_id=eq.${call.id}`)) as any[];
      const mine = existing.find((r) => r.volunteer_id === v.id);

      // Görev: ilk gelen doğrudan olay yerine (kalp masajı), ikinci gelen OED'yi getirir, sonrakiler olay yerine
      let role: 'direct' | 'oed' = mine?.role || 'direct';
      if (b.status === 'coming' && !mine?.role) {
        const active = existing.filter((r) => r.status !== 'declined' && r.volunteer_id !== v.id);
        const oedTaken = active.some((r) => r.role === 'oed');
        role = active.length >= 1 && !oedTaken ? 'oed' : 'direct';
      }
      const eta = Number.isFinite(Number(b.etaMin)) ? Math.max(0, Math.min(180, Math.round(Number(b.etaMin)))) : null;

      await sb('call_responses?on_conflict=call_id,volunteer_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          call_id: call.id,
          volunteer_id: v.id,
          status: b.status,
          role: b.status === 'declined' ? null : role,
          eta_min: b.status === 'arrived' ? 0 : eta,
          updated_at: new Date().toISOString(),
        }),
      });
      return res.status(200).json({ ok: true, role: b.status === 'declined' ? null : role });
    }

    /* ---- Arayanın canlı durum ekranı (gizli anahtar gerekir) ---- */
    if (b.action === 'status' || b.action === 'close') {
      if (!UUID.test(String(b.callerToken)) || b.callerToken !== call.caller_token) return res.status(403).json({ error: 'Yetkisiz.' });
      if (b.action === 'close') {
        await sb(`emergency_calls?id=eq.${call.id}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ status: 'closed', closed_at: new Date().toISOString() }),
        });
        return res.status(200).json({ ok: true });
      }
      const rows = (await sb(`call_responses?select=status,role,eta_min,created_at,updated_at&call_id=eq.${call.id}&order=created_at.asc`)) as any[];
      return res.status(200).json({
        open: isOpen(call),
        notified: call.notified_count,
        // Kimlik ya da konum yok; yalnızca görev, durum ve tahmini varış
        responders: rows
          .filter((r) => r.status !== 'declined')
          .map((r) => {
            const left = r.status === 'arrived' || r.eta_min == null ? null : Math.max(0, r.eta_min - Math.floor((Date.now() - new Date(r.updated_at).getTime()) / 60000));
            return { role: r.role, status: r.status, etaMin: left };
          }),
        declined: rows.filter((r) => r.status === 'declined').length,
      });
    }

    return res.status(400).json({ error: 'Bilinmeyen işlem.' });
  } catch (e: any) {
    console.error('call API hatası:', e?.message);
    return res.status(500).json({ error: 'Şu anda yapılamıyor, lütfen tekrar deneyin.' });
  }
}
