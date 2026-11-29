import { t, locale } from '@/i18n';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Hand, Navigation, Loader2, CheckCircle2, X, Zap, MapPin, Phone } from 'lucide-react';
import { OED_LOCATIONS } from '@/data/oed-locations';
import { getStoredVolunteer } from '@/lib/volunteerApi';

type CallInfo = { lat: number; lng: number; createdAt: string; open: boolean; coming: number; oedTaken: boolean };
type Pos = { lat: number; lng: number };
type Oed = { name: string; address: string; lat: number; lng: number };

const WALK_MPS = 1.4;

function dist(a: Pos, b: Pos) {
  const R = 6371000;
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmt = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);
const minutes = (m: number) => Math.max(1, Math.ceil(m / WALK_MPS / 60));

async function callApi(body: Record<string, unknown>) {
  const r = await fetch('/api/call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.error || `Sunucu hatası (${r.status})`);
  return d;
}

function getPosition(timeout = 12000): Promise<Pos | null> {
  return new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => res(null),
      { enableHighAccuracy: true, timeout, maximumAge: 60000 }
    );
  });
}

export default function CallResponse({ callId }: { callId: string }) {
  const [call, setCall] = useState<CallInfo | null>(null);
  const [err, setErr] = useState('');
  const [me, setMe] = useState<Pos | null>(null);
  const [oeds, setOeds] = useState<Oed[]>(OED_LOCATIONS);
  const [state, setState] = useState<'idle' | 'sending' | 'coming' | 'declined' | 'arrived'>('idle');
  const [role, setRole] = useState<'direct' | 'oed' | null>(null);
  const volunteer = getStoredVolunteer();

  useEffect(() => {
    document.title = t("Acil çağrı – En Yakın OED");
    callApi({ action: 'get', id: callId }).then(setCall).catch((e) => setErr(e.message));
    getPosition().then(setMe);
    fetch('/api/oeds')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => Array.isArray(j?.data) && setOeds([...OED_LOCATIONS, ...j.data.map((o: any) => ({ name: o.name, address: [o.district, o.city].filter(Boolean).join(', '), lat: o.lat, lng: o.lng }))]))
      .catch(() => {});
  }, [callId]);

  const incident = call ? { lat: call.lat, lng: call.lng } : null;
  // Olay yerine en yakın OED (görev "OED getir" ise buradan alınacak)
  const nearestOed = useMemo(() => {
    if (!incident) return null;
    return oeds.map((o) => ({ ...o, d: dist(incident, o) })).sort((a, b) => a.d - b.d)[0] || null;
  }, [incident?.lat, incident?.lng, oeds]); // eslint-disable-line react-hooks/exhaustive-deps

  const plan = useMemo(() => {
    if (!incident) return null;
    const from = me;
    const viaOed = role === 'oed' && nearestOed && nearestOed.d < 1500;
    const total = from ? (viaOed ? dist(from, nearestOed!) + nearestOed!.d + 0 : dist(from, incident)) : null;
    const eta = total != null ? minutes(total) + (viaOed ? 1 : 0) : null;
    const origin = from ? `&origin=${from.lat},${from.lng}` : '';
    const url = viaOed
      ? `https://www.google.com/maps/dir/?api=1${origin}&destination=${incident.lat},${incident.lng}&waypoints=${nearestOed!.lat},${nearestOed!.lng}&travelmode=walking`
      : `https://www.google.com/maps/dir/?api=1${origin}&destination=${incident.lat},${incident.lng}&travelmode=walking`;
    return { viaOed, total, eta, url };
  }, [incident?.lat, incident?.lng, me, role, nearestOed]); // eslint-disable-line react-hooks/exhaustive-deps

  const respond = useCallback(
    async (status: 'coming' | 'declined' | 'arrived') => {
      if (!volunteer?.token) return;
      setState('sending');
      setErr('');
      try {
        // Yanıt gecikmesin: konum hazır değilse en fazla 4 sn beklenir, yoksa kayıtlı son konum kullanılır
        const pos = me || (await getPosition(4000));
        if (pos && !me) setMe(pos);
        // Tahmini varış: önce rol bilinmediği için doğrudan mesafe; rol "oed" gelirse yeniden gönderilir
        const directEta = pos && incident ? minutes(dist(pos, incident)) : null;
        const out = await callApi({ action: 'respond', id: callId, volunteerId: volunteer.id, token: volunteer.token, status, lat: pos?.lat, lng: pos?.lng, etaMin: directEta });
        setRole(out.role);
        if (status === 'coming' && out.role === 'oed' && pos && incident && nearestOed && nearestOed.d < 1500) {
          const eta = minutes(dist(pos, nearestOed) + nearestOed.d) + 1;
          callApi({ action: 'respond', id: callId, volunteerId: volunteer.id, token: volunteer.token, status, lat: pos.lat, lng: pos.lng, etaMin: eta }).catch(() => {});
        }
        setState(status);
      } catch (e) {
        setErr(e instanceof Error ? e.message : t("Gönderilemedi."));
        setState('idle');
      }
    },
    [volunteer, me, incident, callId, nearestOed]
  );

  // Bildirimdeki "Geliyorum" butonuyla açıldıysa otomatik yanıtla
  useEffect(() => {
    if (call?.open && state === 'idle' && volunteer?.token && new URLSearchParams(location.search).get('yanit') === 'geliyorum') {
      respond('coming');
      history.replaceState(null, '', location.pathname);
    }
  }, [call?.open]); // eslint-disable-line react-hooks/exhaustive-deps

  const card = 'rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6';
  const big = 'flex w-full min-h-14 items-center justify-center gap-2 rounded-2xl px-5 text-lg font-extrabold';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-[560px] px-4 pt-[max(20px,env(safe-area-inset-top))] pb-10">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-muted)]">
          <img src="/icon.svg" alt="" className="h-7 w-7 rounded-lg" /> {t("En Yakın OED")}
        </a>

        <p className="mt-6 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Acil çağrı")}</p>
        <h1 className="mt-1 text-[2rem] font-extrabold leading-tight tracking-[-0.02em]">{t("Yakınında yardım gerekiyor")}</h1>

        {err && <p className="mt-4 rounded-xl bg-[var(--accent-red-light)] p-4 font-semibold text-[var(--accent-red)]">{err}</p>}
        {!call && !err && <Loader2 className="mt-8 h-7 w-7 animate-spin text-[var(--text-muted)]" />}

        {call && incident && (
          <div className="mt-5 space-y-4">
            <div className={card}>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-[var(--accent-red)]" />
                <p className="font-semibold">
                  {me ? t('Olay yeri {d} uzakta · ~{m} dk yürüme', { d: fmt(dist(me, incident)), m: minutes(dist(me, incident)) }) : t("Mesafe için konum izni gerekiyor")}
                </p>
              </div>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                {call.coming > 0 ? t('{n} gönüllü yanıt verdi.', { n: call.coming }) : t("Henüz kimse yanıt vermedi; ilk sen olabilirsin.")}{' '}
                {t("Çağrı {time}'de yapıldı.", { time: new Date(call.createdAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) })}
              </p>
            </div>

            {!call.open ? (
              <p className={`${card} font-semibold text-[var(--text-muted)]`}>{t("Bu çağrı kapandı. İlgin için teşekkürler!")}</p>
            ) : !volunteer?.token ? (
              <div className={card}>
                <p className="font-semibold">{t("Bu cihaz gönüllü olarak kayıtlı değil.")}</p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{t("Yine de gidebilirsin; 112 aranmış durumda.")}</p>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${incident.lat},${incident.lng}&travelmode=walking`} target="_blank" rel="noopener noreferrer" className={`${big} mt-4 bg-[var(--text-primary)] text-[var(--bg-primary)]`}>
                  <Navigation className="h-5 w-5" /> {t("Yol tarifi")}
                </a>
              </div>
            ) : state === 'idle' || state === 'sending' ? (
              <div className="space-y-3">
                <button type="button" disabled={state === 'sending'} onClick={() => respond('coming')} className={`${big} min-h-16 bg-[var(--accent-red)] text-white shadow-[0_10px_30px_rgba(215,38,61,0.35)] disabled:opacity-70`}>
                  {state === 'sending' ? <Loader2 className="h-6 w-6 animate-spin" /> : <Hand className="h-6 w-6" />} Geliyorum
                </button>
                <button type="button" disabled={state === 'sending'} onClick={() => respond('declined')} className={`${big} text-base font-semibold text-[var(--text-muted)] ring-[1.5px] ring-inset ring-[var(--border-subtle)]`}>
                  <X className="h-5 w-5" /> {t("Gelemiyorum")}
                </button>
              </div>
            ) : state === 'declined' ? (
              <p className={`${card} font-semibold`}>{t("Tamam, teşekkürler. Diğer gönüllüler yönlendiriliyor.")}</p>
            ) : (
              <div className="space-y-3">
                <div className={`${card} border-[var(--accent-red)]/40`}>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Görevin")}</p>
                  {plan?.viaOed ? (
                    <>
                      <p className="mt-1 flex items-center gap-2 text-xl font-extrabold"><Zap className="h-5 w-5 text-[var(--accent-red)]" /> {t("Önce OED'yi al, sonra gel")}</p>
                      <p className="mt-2 text-[var(--text-secondary)]"><b>{nearestOed!.name}</b> — {nearestOed!.address}</p>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">{t('Cihaz olay yerine {d} uzaklıkta. Bir gönüllü zaten kalp masajına gidiyor.', { d: fmt(nearestOed!.d) })}</p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-xl font-extrabold">{t("Doğrudan olay yerine git")}</p>
                      <p className="mt-2 text-sm text-[var(--text-muted)]">{t("Varınca kalp masajına başla ya da devral (dakikada 100–120 bası). Diğer gönüllüler OED getirecek.")}</p>
                    </>
                  )}
                  {plan?.eta != null && <p className="mt-3 font-semibold">{t('Tahmini varış: ~{m} dk', { m: plan.eta })}</p>}
                </div>
                <a href={plan?.url} target="_blank" rel="noopener noreferrer" className={`${big} bg-[var(--text-primary)] text-[var(--bg-primary)]`}>
                  <Navigation className="h-5 w-5" /> {t("Yol tarifini aç")}
                </a>
                {state === 'arrived' ? (
                  <p className={`${card} flex items-center gap-2 font-semibold text-[var(--accent-green)]`}><CheckCircle2 className="h-5 w-5" /> {t("Vardın olarak işaretlendi. Kolay gelsin!")}</p>
                ) : (
                  <button type="button" onClick={() => respond('arrived')} className={`${big} text-base ring-[1.5px] ring-inset ring-[var(--border-subtle)]`}>
                    <CheckCircle2 className="h-5 w-5" /> {t("Vardım")}
                  </button>
                )}
                <a href="tel:112" className="flex items-center justify-center gap-2 py-2 text-sm font-semibold text-[var(--accent-red)]"><Phone className="h-4 w-4" /> {t("Gerekirse 112")}</a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
