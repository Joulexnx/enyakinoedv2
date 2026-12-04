import { t, speechLang } from '@/i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Phone, X, Navigation, Heart, Loader2, MapPin, Users, Copy, Check, MessageCircle, Send } from 'lucide-react';
import type { GeolocationStatus, OEDLocation, UserLocation } from '@/types';

interface EmergencyModeProps {
  open: boolean;
  onClose: () => void;
  /** useGeolocation'dan gelen, mesafeye göre sıralı liste */
  oedLocations: OEDLocation[];
  geolocationStatus: GeolocationStatus;
  onRequestLocation: () => void;
  userLocation: UserLocation | null;
}

type CallState =
  | { s: 'idle' }
  | { s: 'confirm' }
  | { s: 'sending' }
  | { s: 'done'; notified: number; radius: number; callId?: string; callerToken?: string }
  | { s: 'error'; message: string };

/** Yakındaki gönüllüleri çağırma kutusu. Gönüllülerin kim/nerede olduğu asla gösterilmez. */
type Responder = { role: 'direct' | 'oed' | null; status: 'coming' | 'arrived'; etaMin: number | null };

const ACTIVE_CALL_KEY = 'oed_active_call';
function loadActiveCall(): CallState | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(ACTIVE_CALL_KEY) || 'null');
    // 2 saatten eski çağrı yeniden gösterilmez
    return v && Date.now() - v.at < 2 * 3600_000 ? { s: 'done', notified: v.notified, radius: v.radius, callId: v.callId, callerToken: v.callerToken } : null;
  } catch {
    return null;
  }
}

/** Çağrıdan sonra: kaç gönüllü yolda, görevleri ve tahmini varışları (5 sn'de bir yenilenir). */
function LiveResponders({ callId, callerToken }: { callId: string; callerToken: string }) {
  const [list, setList] = useState<Responder[] | null>(null);
  const [declined, setDeclined] = useState(0);
  useEffect(() => {
    let stop = false;
    let timer: number;
    const tick = async () => {
      try {
        const r = await fetch('/api/call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'status', id: callId, callerToken }) });
        const d = await r.json();
        if (!stop && r.ok) {
          setList(d.responders || []);
          setDeclined(d.declined || 0);
          if (!d.open) return;
        }
      } catch {
        /* ağ hatası: bir sonraki denemede */
      }
      if (!stop) timer = window.setTimeout(tick, 5000);
    };
    tick();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, [callId, callerToken]);

  if (!list) return <p className="mt-3 flex items-center gap-2 text-sm text-[#e8c9cc]"><Loader2 className="h-4 w-4 animate-spin" /> {t("Yanıtlar bekleniyor…")}</p>;
  const coming = list.filter((r) => r.status === 'coming').length;
  const arrived = list.filter((r) => r.status === 'arrived').length;
  const oedComing = list.some((r) => r.role === 'oed');
  return (
    <div className="mt-3 space-y-2">
      <p className="text-lg font-extrabold">
        {list.length === 0 ? t("Henüz yanıt yok…") : t('{n} gönüllü yolda', { n: coming }) + (arrived ? t(', {n} vardı', { n: arrived }) : '')}
      </p>
      {list.map((r, i) => (
        <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.08] px-3 py-2.5 text-sm">
          <span className="font-semibold">
            {t('{i}. gönüllü', { i: i + 1 })} · {r.role === 'oed' ? t("⚡ OED getiriyor") : t("🏃 olay yerine geliyor")}
          </span>
          <span className="whitespace-nowrap font-bold">
            {r.status === 'arrived' ? t("✓ vardı") : r.etaMin != null ? `~${t('{m} dk', { m: Math.max(1, r.etaMin) })}` : t("yolda")}
          </span>
        </div>
      ))}
      {!oedComing && (
        <p className="text-sm text-[#e8c9cc]">
          {t("OED getiren gönüllü yok: etraftakilerden birini en yakın OED'yi getirmeye gönder.")}
        </p>
      )}
      {declined > 0 && <p className="text-xs text-[#d9a9ae]">{t('{n} gönüllü gelemeyeceğini bildirdi.', { n: declined })}</p>}
    </div>
  );
}

function CallVolunteers({ userLocation, onRequestLocation }: { userLocation: UserLocation | null; onRequestLocation: () => void }) {
  const [state, setState] = useState<CallState>(() => loadActiveCall() || { s: 'idle' });

  const send = async () => {
    if (!userLocation) {
      onRequestLocation();
      setState({ s: 'error', message: t("Gönüllüleri çağırmak için konumuna ihtiyaç var. Konum iznini verip tekrar dene.") });
      return;
    }
    setState({ s: 'sending' });
    try {
      const r = await fetch('/api/emergency-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: userLocation.lat, lng: userLocation.lng, confirmed112: true }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data?.error || `Gönüllüler çağrılamadı (sunucu kodu ${r.status}). 112 ile iletişimde kal.`);
      const done: CallState = { s: 'done', notified: data.notified ?? 0, radius: data.radius ?? 0, callId: data.callId, callerToken: data.callerToken };
      setState(done);
      try {
        sessionStorage.setItem(ACTIVE_CALL_KEY, JSON.stringify({ ...done, at: Date.now() }));
      } catch {
        /* gizli sekme */
      }
    } catch (e) {
      setState({ s: 'error', message: e instanceof Error ? e.message : t("Gönüllüler çağrılamadı.") });
    }
  };

  return (
    <div className="rounded-[18px] bg-white/[0.07] p-4" aria-live="polite">
      {state.s === 'idle' && (
        <button
          type="button"
          onClick={() => setState({ s: 'confirm' })}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 font-extrabold text-[#140608]"
        >
          <Users className="h-5 w-5" /> {t("Yakındaki gönüllüleri çağır")}
        </button>
      )}
      {state.s === 'confirm' && (
        <div>
          <p className="font-bold">{t("112'yi aradın mı?")}</p>
          <p className="mt-1 text-sm text-[#e8c9cc]">
            {t("Gönüllüler 112'nin yerini tutmaz. Yakınındaki ilk yardım bilen gönüllülere bildirim gönderilecek.")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={send} className="flex-1 rounded-xl bg-white px-4 py-3 font-extrabold text-[#140608]">
              {t("Evet, aradım. Çağır")}
            </button>
            <a href="tel:112" className="flex-1 rounded-xl bg-[#ff2e46] px-4 py-3 text-center font-extrabold">
              {t("Önce 112'yi ara")}
            </a>
          </div>
        </div>
      )}
      {state.s === 'sending' && (
        <p className="flex items-center gap-2 text-[#e8c9cc]">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("Gönüllülere haber veriliyor…")}
        </p>
      )}
      {state.s === 'done' && (
        <div>
          <p className="font-semibold">
            {state.notified > 0
              ? t('✓ {n} gönüllüye bildirim gönderildi (yaklaşık {r} içinde). Kalp masajına devam et.', { n: state.notified, r: state.radius >= 1000 ? state.radius / 1000 + ' km' : state.radius + ' m' })
              : t("Yakınında şu an kayıtlı gönüllü yok. 112 ile iletişimde kal ve kalp masajına devam et.")}
          </p>
          {state.notified > 0 && state.callId && state.callerToken && <LiveResponders callId={state.callId} callerToken={state.callerToken} />}
          {state.callId && state.callerToken && (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(t("Çağrıyı bitirmek istiyor musun? Gönüllüler artık yanıt veremez."))) return;
                await fetch('/api/call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'close', id: state.callId, callerToken: state.callerToken }) }).catch(() => {});
                try { sessionStorage.removeItem(ACTIVE_CALL_KEY); } catch { /* yok say */ }
                setState({ s: 'idle' });
              }}
              className="mt-3 text-sm font-bold text-[#e8c9cc] underline"
            >
              {t("Çağrıyı bitir (yardım geldi)")}
            </button>
          )}
        </div>
      )}
      {state.s === 'error' && (
        <div>
          <p className="text-[#ffb3bb]">{state.message}</p>
          <button type="button" onClick={() => setState({ s: 'idle' })} className="mt-2 text-sm font-bold underline">
            {t("Tekrar dene")}
          </button>
        </div>
      )}
    </div>
  );
}

/** "112'ye söyleyeceğin adres": bulunduğun yerin adresi + koordinatı, yakınlara gönderme */
function LocationCard({ userLocation }: { userLocation: UserLocation | null }) {
  const [addr, setAddr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const lat = userLocation?.lat, lng = userLocation?.lng;

  useEffect(() => {
    if (lat == null || lng == null) return;
    let stop = false;
    setAddr(null);
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=tr&lat=${lat}&lon=${lng}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (stop || !j?.address) return;
        const a = j.address;
        const street = [a.road || a.pedestrian || a.footway || a.square, a.house_number].filter(Boolean).join(' No: ');
        const parts = [a.amenity || a.building || a.shop, street, a.neighbourhood || a.suburb || a.quarter, a.town || a.city_district || a.county, a.province || a.city || a.state];
        setAddr([...new Set(parts.filter(Boolean))].join(', ') || j.display_name);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [lat, lng]);

  if (lat == null || lng == null) return null;
  const coords = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  const map = `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
  const msg = `${t("ACİL DURUM! Buradayım, yardım lazım:")} ${addr ? addr + ' – ' : ''}${map}`;
  const copy = async () => {
    await navigator.clipboard?.writeText(addr ? `${addr}\n${coords}` : coords).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="rounded-[18px] border-2 border-white/15 bg-white/[0.06] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#ff8a97]">{t("112'ye söyleyeceğin adres")}</p>
      <p className="mt-1.5 text-2xl font-extrabold leading-snug">{addr ?? <span className="text-lg text-[#d9a9ae]">{t("Adres bulunuyor…")}</span>}</p>
      <p className="mt-1 font-mono text-lg font-bold tracking-wide text-[#ffd5da]">{coords}</p>
      {userLocation?.accuracy ? <p className="text-xs text-[#d9a9ae]">{t("Konum doğruluğu ~{m} m", { m: Math.round(userLocation.accuracy) })}</p> : null}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-2 text-sm font-extrabold text-[#06230f]">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        <a href={`sms:?&body=${encodeURIComponent(msg)}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-white px-2 text-sm font-extrabold text-[#140608]">
          <Send className="h-4 w-4" /> SMS
        </a>
        <button type="button" onClick={copy} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 text-sm font-bold">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? t("Kopyalandı") : t("Kopyala")}
        </button>
      </div>
      <p className="mt-2 text-xs text-[#d9a9ae]">{t("Konumunu yakınlarına gönder: harita linki ve adres mesaja eklenir.")}</p>
    </div>
  );
}

/** Acil durum modu açıkken ekran kararmasın; sekmeye dönünce kilit yeniden alınır. */
function useScreenAwake(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let stop = false;
    const acquire = async () => {
      if (stop || document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock.request('screen');
      } catch {
        /* pil tasarrufu vb. nedeniyle reddedildi */
      }
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      stop = true;
      document.removeEventListener('visibilitychange', acquire);
      lock?.release().catch(() => {});
    };
  }, [active]);
}

const BPM = 110; // Önerilen aralık 100–120/dk
const INTERVAL = 60 / BPM;
const WALK_MPS = 1.4;

function formatDistance(m: number) {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`;
}

/**
 * Kalp masajı ritim sayacı: Web Audio ile ileriye dönük zamanlama yapar,
 * böylece sekme yavaşlasa bile tıklar kaymaz. Ekranı açık tutmaya çalışır.
 */
/**
 * Sesli kalp masajı rehberi: önceden kaydedilmiş sesler (public/ses/<dil>/<kimlik>.mp3,
 * scripts/sesli_rehber.py üretir). Tarayıcının konuşma motoru uygulama içinde (WebView)
 * çalışmadığı için kayıtlar ritim tıklarıyla aynı AudioContext üzerinden çalınır.
 */
const VOICE_IDS = ['baslangic', 'otuz_ilk', 'altmis', 'doksan', 'bir_dakika', 'otuz', 'iki_dakika'] as const;
type VoiceId = (typeof VOICE_IDS)[number];
const voiceDir = `/ses/${speechLang.slice(0, 2)}/`;
const voiceBuffers = new Map<VoiceId, AudioBuffer>();
let voiceSource: AudioBufferSourceNode | null = null;
let voiceEndsAt = 0;

function loadVoices(ctx: AudioContext) {
  return Promise.all(
    VOICE_IDS.filter((id) => !voiceBuffers.has(id)).map(async (id) => {
      try {
        const r = await fetch(voiceDir + id + '.mp3');
        voiceBuffers.set(id, await ctx.decodeAudioData(await r.arrayBuffer()));
      } catch {
        /* bu kayıt yüklenemedi; ritim yine çalışır */
      }
    }),
  );
}

function stopVoice() {
  try {
    voiceSource?.stop();
  } catch {
    /* zaten bitti */
  }
  voiceSource = null;
  voiceEndsAt = 0;
}

function playVoice(ctx: AudioContext, id: VoiceId) {
  const buf = voiceBuffers.get(id);
  if (!buf) return;
  // Kısa "Otuz" uyarısı uzun bir talimatı yarıda kesmesin
  if (id === 'otuz' && ctx.currentTime < voiceEndsAt) return;
  stopVoice();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  g.gain.value = 1.6; // tıkların üstünde net duyulsun
  src.connect(g).connect(ctx.destination);
  src.start();
  voiceSource = src;
  voiceEndsAt = ctx.currentTime + buf.duration;
}

/** Kaçıncı basıda ne söyleneceği. ~110/dk: 110 bası ≈ 1 dk, 220 ≈ 2 dk. */
function voiceLine(n: number): VoiceId | null {
  if (n % 220 === 0) return 'iki_dakika';
  if (n === 110) return 'bir_dakika';
  if (n === 30) return 'otuz_ilk';
  if (n === 60) return 'altmis';
  if (n === 90) return 'doksan';
  if (n % 30 === 0) return 'otuz';
  return null;
}

function useCprMetronome() {
  const [running, setRunning] = useState(false);
  const [voice, setVoiceState] = useState(() => {
    try {
      return localStorage.getItem('cpr_voice') !== 'off';
    } catch {
      return true;
    }
  });
  const voiceRef = useRef(voice);
  const setVoice = (v: boolean) => {
    voiceRef.current = v;
    setVoiceState(v);
    if (!v) stopVoice();
    else if (ctxRef.current) void loadVoices(ctxRef.current);
    try {
      localStorage.setItem('cpr_voice', v ? 'on' : 'off');
    } catch {
      /* yok say */
    }
  };
  const [count, setCount] = useState(0);
  const [beat, setBeat] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextRef = useRef(0);
  const countRef = useRef(0);
  const wakeRef = useRef<WakeLockSentinel | null>(null);
  const runningRef = useRef(false);

  const click = (ctx: AudioContext, t: number, accent: boolean) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = accent ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.08);
  };

  const stop = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    stopVoice();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    wakeRef.current?.release().catch(() => {});
    wakeRef.current = null;
  }, []);

  const start = useCallback(async () => {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = ctxRef.current ?? new Ctx();
    ctxRef.current = ctx;
    if (ctx.state === 'suspended') await ctx.resume();

    countRef.current = 0;
    setCount(0);
    runningRef.current = true;
    setRunning(true);
    if (voiceRef.current) {
      await loadVoices(ctx);
      if (!runningRef.current) return;
      playVoice(ctx, 'baslangic');
    }
    nextRef.current = ctx.currentTime + 0.05;

    const schedule = () => {
      while (nextRef.current < ctx.currentTime + 0.12) {
        const n = ++countRef.current;
        const delay = Math.max(0, (nextRef.current - ctx.currentTime) * 1000);
        click(ctx, nextRef.current, n % 30 === 0);
        window.setTimeout(() => {
          if (!runningRef.current) return;
          setCount(n);
          setBeat(true);
          window.setTimeout(() => setBeat(false), 110);
          navigator.vibrate?.(35);
          const line = voiceRef.current ? voiceLine(n) : null;
          if (line) playVoice(ctx, line);
        }, delay);
        nextRef.current += INTERVAL;
      }
    };
    schedule();
    timerRef.current = window.setInterval(schedule, 25);

    try {
      wakeRef.current = (await navigator.wakeLock?.request('screen')) ?? null;
    } catch {
      /* ekran açık tutulamadı; sayaç yine çalışır */
    }
  }, []);

  useEffect(() => stop, [stop]);

  return { running, count, beat, start, stop, voice, setVoice };
}

export function EmergencyMode({
  open,
  onClose,
  oedLocations,
  geolocationStatus,
  onRequestLocation,
  userLocation,
}: EmergencyModeProps) {
  const { running, count, beat, start, stop, voice, setVoice } = useCprMetronome();
  const closeRef = useRef<HTMLButtonElement>(null);
  const nearest = oedLocations[0]?.distance !== undefined ? oedLocations[0] : null;
  useScreenAwake(open);

  // Açılınca konum yoksa iste
  useEffect(() => {
    if (open && geolocationStatus === 'idle') onRequestLocation();
  }, [open, geolocationStatus, onRequestLocation]);

  // Klavye: Esc kapatır; arka plan kaymasın
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && handleClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    stop();
    onClose();
  };

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-title"
      className="fixed inset-0 z-[10000] overflow-y-auto bg-[#140608] text-white"
    >
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 px-4 pb-8 pt-[max(16px,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <h2 id="emergency-title" className="text-sm font-bold uppercase tracking-[0.12em] text-[#ff8a97]">
            {t("Acil durum")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={handleClose}
            aria-label={t("Acil durum modunu kapat")}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <a
          href="tel:112"
          className="flex items-center justify-center gap-3 rounded-[22px] bg-[#ff2e46] px-4 py-6 text-3xl font-extrabold shadow-[0_0_0_10px_rgba(255,46,70,0.15)]"
        >
          <Phone className="h-8 w-8" />
          {t("112'Yİ ARA")}
        </a>
        <p className="text-center text-sm text-[#f3c3c8]">
          {t("Hoparlörü aç, operatörü dinle. Yanında biri varsa OED'yi getirmesini söyle.")}
        </p>

        <LocationCard userLocation={userLocation} />

        <div className="rounded-[18px] bg-white/[0.07] p-4" aria-live="polite">
          {nearest ? (
            <>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.08em] text-[#ff8a97]">{t("En yakın OED")}</p>
              <p className="text-xl font-extrabold leading-tight">{nearest.name}</p>
              <p className="mb-3 mt-1 text-sm text-[#e8c9cc]">{nearest.address}</p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-extrabold">{formatDistance(nearest.distance!)}</span>
                <span className="text-sm text-[#e8c9cc]">
                  ~{t('{m} dk yürüme', { m: Math.max(1, Math.ceil(nearest.distance! / WALK_MPS / 60)) })}
                </span>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${nearest.lat},${nearest.lng}&travelmode=walking`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-3 font-extrabold text-[#140608]"
                >
                  <Navigation className="h-4 w-4" /> {t("Yol tarifi")}
                </a>
              </div>
              {nearest.distance! > 1500 && (
                <p className="mt-3 text-sm text-[#d9a9ae]">
                  {t("Kayıtlı cihaz uzak: OED'yi beklemeden kalp masajına başla, 112'ye yakındaki cihazı sor.")}
                </p>
              )}
            </>
          ) : geolocationStatus === 'loading' ? (
            <p className="flex items-center gap-2 text-[#d9a9ae]">
              <Loader2 className="h-4 w-4 animate-spin" /> {t("Konumun alınıyor…")}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[#d9a9ae]">
                {geolocationStatus === 'denied'
                  ? t("Konum izni verilmedi. En yakın OED için izin ver ya da 112'ye sor.")
                  : t("En yakın OED için konumuna ihtiyaç var.")}
              </p>
              <button
                type="button"
                onClick={onRequestLocation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-3 font-bold text-[#140608]"
              >
                <MapPin className="h-4 w-4" /> {t("Konumu dene")}
              </button>
            </div>
          )}
        </div>

        <CallVolunteers userLocation={userLocation} onRequestLocation={onRequestLocation} />

        <div className="mt-auto flex flex-col items-center gap-3 pt-2">
          <button
            type="button"
            aria-pressed={running}
            onClick={() => (running ? stop() : start())}
            className={`flex aspect-square w-[min(78vw,280px)] flex-col items-center justify-center gap-2 rounded-full shadow-[0_12px_40px_rgba(255,46,70,0.35)] ${
              running
                ? 'bg-[radial-gradient(circle_at_50%_40%,#ff6577,#d7263d)]'
                : 'bg-[radial-gradient(circle_at_50%_40%,#ff4d62,#b3132a)]'
            }`}
          >
            <Heart
              className={`h-16 w-16 fill-white transition-transform duration-75 ${beat ? 'scale-[1.35]' : ''}`}
              aria-hidden="true"
            />
            <span className="px-6 text-center font-extrabold tracking-wide">
              {running ? t("DURDUR") : t("KALP MASAJINI BAŞLAT")}
            </span>
          </button>
          <div className="text-center">
            <span className="block text-5xl font-extrabold tabular-nums leading-none">{count}</span>
            <small className="text-[#e8c9cc]">{t('bası · {bpm}/dk · göğsün ortası, 5–6 cm', { bpm: BPM })}</small>
          </div>
          <button
            type="button"
            aria-pressed={voice}
            onClick={() => setVoice(!voice)}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            {voice ? t("🔊 Sesli rehber açık") : t("🔇 Sesli rehber kapalı")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
