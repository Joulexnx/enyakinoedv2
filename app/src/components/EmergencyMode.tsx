import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Phone, X, Navigation, Heart, Loader2, MapPin } from 'lucide-react';
import type { GeolocationStatus, OEDLocation } from '@/types';

interface EmergencyModeProps {
  open: boolean;
  onClose: () => void;
  /** useGeolocation'dan gelen, mesafeye göre sıralı liste */
  oedLocations: OEDLocation[];
  geolocationStatus: GeolocationStatus;
  onRequestLocation: () => void;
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
function useCprMetronome() {
  const [running, setRunning] = useState(false);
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

  return { running, count, beat, start, stop };
}

export function EmergencyMode({
  open,
  onClose,
  oedLocations,
  geolocationStatus,
  onRequestLocation,
}: EmergencyModeProps) {
  const { running, count, beat, start, stop } = useCprMetronome();
  const closeRef = useRef<HTMLButtonElement>(null);
  const nearest = oedLocations[0]?.distance !== undefined ? oedLocations[0] : null;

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
            Acil durum
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={handleClose}
            aria-label="Acil durum modunu kapat"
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
          112'Yİ ARA
        </a>
        <p className="text-center text-sm text-[#f3c3c8]">
          Hoparlörü aç, operatörü dinle. Yanında biri varsa OED'yi getirmesini söyle.
        </p>

        <div className="rounded-[18px] bg-white/[0.07] p-4" aria-live="polite">
          {nearest ? (
            <>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.08em] text-[#ff8a97]">En yakın OED</p>
              <p className="text-xl font-extrabold leading-tight">{nearest.name}</p>
              <p className="mb-3 mt-1 text-sm text-[#e8c9cc]">{nearest.address}</p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-extrabold">{formatDistance(nearest.distance!)}</span>
                <span className="text-sm text-[#e8c9cc]">
                  ~{Math.max(1, Math.ceil(nearest.distance! / WALK_MPS / 60))} dk yürüme
                </span>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${nearest.lat},${nearest.lng}&travelmode=walking`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-3 font-extrabold text-[#140608]"
                >
                  <Navigation className="h-4 w-4" /> Yol tarifi
                </a>
              </div>
              {nearest.distance! > 1500 && (
                <p className="mt-3 text-sm text-[#d9a9ae]">
                  Kayıtlı cihaz uzak: OED'yi beklemeden kalp masajına başla, 112'ye yakındaki cihazı sor.
                </p>
              )}
            </>
          ) : geolocationStatus === 'loading' ? (
            <p className="flex items-center gap-2 text-[#d9a9ae]">
              <Loader2 className="h-4 w-4 animate-spin" /> Konumun alınıyor…
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[#d9a9ae]">
                {geolocationStatus === 'denied'
                  ? 'Konum izni verilmedi. En yakın OED için izin ver ya da 112\'ye sor.'
                  : 'En yakın OED için konumuna ihtiyaç var.'}
              </p>
              <button
                type="button"
                onClick={onRequestLocation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-3 font-bold text-[#140608]"
              >
                <MapPin className="h-4 w-4" /> Konumu dene
              </button>
            </div>
          )}
        </div>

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
              {running ? 'DURDUR' : 'KALP MASAJINI BAŞLAT'}
            </span>
          </button>
          <div className="text-center">
            <span className="block text-5xl font-extrabold tabular-nums leading-none">{count}</span>
            <small className="text-[#e8c9cc]">bası · {BPM}/dk · göğsün ortası, 5–6 cm</small>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
