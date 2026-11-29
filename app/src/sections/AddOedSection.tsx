import { t, tc } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, CheckCircle2, Loader2, MapPin, Plus, X } from 'lucide-react';
import { TURKEY_CITIES } from '@/pages/FirstAidCourses';

type Pos = { lat: number; lng: number; accuracy: number };

/** Fotoğrafı telefonda küçültür (en uzun kenar 1280 px, JPEG) ve base64 döndürür. */
async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => fail(new Error(t("Fotoğraf okunamadı.")));
      i.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.75).split(',')[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

const input =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-3 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-red)]';
const CITY_LIST = Object.keys(TURKEY_CITIES).sort((a, b) => a.localeCompare(b, 'tr-TR'));

function AddOedModal({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ name: '', location: '', hours: '', city: '', district: '', finder: '' });
  const [pos, setPos] = useState<Pos | null>(null);
  const [posMsg, setPosMsg] = useState('');
  const [photo, setPhoto] = useState<{ data: string; preview: string } | null>(null);
  const [state, setState] = useState<'form' | 'sending' | 'done'>('form');
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value, ...(k === 'city' ? { district: '' } : {}) }));

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && state !== 'sending' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, state]);

  const locate = () => {
    if (!navigator.geolocation) return setPosMsg(t("Cihazın konum desteklemiyor."));
    setPosMsg(t("Konum alınıyor…"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPos({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
        setPosMsg(t('✓ Konum eklendi (±{m} m)', { m: Math.round(coords.accuracy) }));
      },
      () => setPosMsg(t("Konum alınamadı. Konum iznini açıp tekrar dene.")),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await compressImage(file);
      setPhoto({ data, preview: `data:image/jpeg;base64,${data}` });
    } catch (x) {
      setErr(x instanceof Error ? x.message : t("Fotoğraf eklenemedi."));
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (f.name.trim().length < 3) return setErr(t("Yer adını yazın."));
    if (!pos) return setErr(t("Cihazın yanındayken \"Şu an yanındayım\" butonuna basın."));
    setState('sending');
    try {
      const r = await fetch('/api/oed-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, photo: photo ? { data: photo.data } : null }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error || `Gönderilemedi (sunucu kodu ${r.status}).`);
      setState('done');
    } catch (x) {
      setErr(x instanceof Error ? x.message : t("Gönderilemedi."));
      setState('form');
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4" onClick={() => state !== 'sending' && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-oed-title"
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[22px] sm:rounded-[22px] bg-[var(--bg-card)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4">
          <h2 id="add-oed-title" className="text-lg font-extrabold text-[var(--text-primary)]">{t("OED ekle")}</h2>
          <button type="button" onClick={onClose} disabled={state === 'sending'} aria-label={t("Kapat")} className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[var(--bg-sunken)]">
            <X className="h-5 w-5 text-[var(--text-muted)]" />
          </button>
        </div>

        {state === 'done' ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[var(--accent-green)]" />
            <p className="mt-4 text-xl font-extrabold text-[var(--text-primary)]">{t("Gönderildi, teşekkürler!")}</p>
            <p className="mt-2 text-[var(--text-muted)]">{t("Kontrol edildikten sonra haritada görünecek.")}</p>
            <button type="button" onClick={onClose} className="mt-6 min-h-12 rounded-xl bg-[var(--accent-red)] px-8 font-bold text-white">{t("Tamam")}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 p-5">
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              {t("Yer adı *")}
              <input className={`${input} mt-1.5`} value={f.name} onChange={set('name')} placeholder={t("Örn. Kadıköy Belediyesi")} required />
            </label>
            <label className="block text-sm font-semibold text-[var(--text-primary)]">
              {t("Cihaz tam olarak nerede?")}
              <input className={`${input} mt-1.5`} value={f.location} onChange={set('location')} placeholder={t("Örn. Giriş kapısının sağı, güvenlik masası arkası")} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold text-[var(--text-primary)]">
                {tc('İl', 'İl (form)')}
                <select className={`${input} mt-1.5`} value={f.city} onChange={set('city')}>
                  <option value="">{t("Seçin")}</option>
                  {CITY_LIST.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold text-[var(--text-primary)]">
                {t("İlçe")}
                <select className={`${input} mt-1.5`} value={f.district} onChange={set('district')} disabled={!f.city}>
                  <option value="">{t("Seçin")}</option>
                  {(TURKEY_CITIES[f.city] || []).map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold text-[var(--text-primary)]">
                {t("Açık saatler")}
                <input className={`${input} mt-1.5`} value={f.hours} onChange={set('hours')} placeholder={t("7/24 veya 09–18")} />
              </label>
              <label className="block text-sm font-semibold text-[var(--text-primary)]">
                {t("Adınız")}
                <input className={`${input} mt-1.5`} value={f.finder} onChange={set('finder')} autoComplete="name" />
              </label>
            </div>

            <button type="button" onClick={locate} className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 font-bold text-[var(--bg-primary)]">
              <MapPin className="h-5 w-5" /> {t("Şu an cihazın yanındayım")}
            </button>
            {posMsg && <p className="text-sm text-[var(--text-muted)]" aria-live="polite">{posMsg}</p>}

            <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPhoto} />
            {photo ? (
              <div className="relative">
                <img src={photo.preview} alt={t("Eklenen fotoğraf")} className="h-44 w-full rounded-xl object-cover" />
                <button type="button" onClick={() => setPhoto(null)} className="absolute right-2 top-2 rounded-lg bg-black/60 px-2.5 py-1 text-sm font-semibold text-white">{t("Kaldır")}</button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)]">
                <Camera className="h-5 w-5" /> {t("Fotoğraf çek / ekle")}
              </button>
            )}

            {err && <p className="text-sm font-semibold text-[var(--accent-red)]" role="alert">{err}</p>}
            <button disabled={state === 'sending'} className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-red)] px-4 font-bold text-white disabled:opacity-60">
              {state === 'sending' && <Loader2 className="h-5 w-5 animate-spin" />} Gönder
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

export function AddOedSection() {
  const [open, setOpen] = useState(false);
  return (
    <section id="oed-ekle" className="scroll-mt-20 px-4 sm:px-6 pb-4">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 rounded-[22px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-7">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{t("Bildiğin bir OED var mı?")}</h2>
          <p className="mt-1 text-[var(--text-muted)]">{t("Yanındayken konumunu ve fotoğrafını gönder; kontrol edilip haritaya eklensin.")}</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-red)] px-6 font-bold text-white hover:bg-[var(--accent-red-hover)]">
          <Plus className="h-5 w-5" /> {t("OED ekle")}
        </button>
      </div>
      {open && <AddOedModal onClose={() => setOpen(false)} />}
    </section>
  );
}
