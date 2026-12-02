import { t } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Clock3, Upload, Loader2, HeartHandshake } from 'lucide-react';
import { getVolunteerStats, uploadCertificate, type VolunteerStats } from '@/lib/volunteerApi';

/** Kayıtlı gönüllünün kendi kartı: rozet, yanıt sayısı, teşekkür, sertifika yükleme */
export function VolunteerCard() {
  const [s, setS] = useState<VolunteerStats | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getVolunteerStats().then(setS).catch(() => {});
  }, []);

  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    setMsg('');
    try {
      await uploadCertificate(f);
      setS((x) => (x ? { ...x, certStatus: 'pending' } : x));
      setMsg(t("Belgen alındı. İncelendikten sonra rozetin görünecek."));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : t("Yüklenemedi."));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  // Eksik/beklenmedik yanıtta kartı hiç gösterme (sayfanın geri kalanı çökmesin)
  if (!s || typeof s.name !== 'string' || !s.name) return null;
  const first = s.name.split(' ')[0];
  return (
    <div className="mt-6 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-red)] text-lg font-extrabold text-white">
          {first.charAt(0).toLocaleUpperCase('tr-TR')}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-extrabold text-[var(--text-primary)]">
            {s.name}
            {s.certStatus === 'verified' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-green-light)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-green)]">
                <BadgeCheck className="h-3.5 w-3.5" /> {t("Doğrulanmış ilk yardımcı")}
              </span>
            )}
            {s.certStatus === 'pending' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-light)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-amber)]">
                <Clock3 className="h-3.5 w-3.5" /> {t("Belge inceleniyor")}
              </span>
            )}
          </p>
          <p className="text-sm text-[var(--text-muted)]">
            {t("Gönüllü · {d} tarihinden beri", { d: new Date(s.since).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) })}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[var(--bg-card)] p-3">
          <p className="text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">{s.responses}</p>
          <p className="text-xs text-[var(--text-muted)]">{t("çağrıya yanıt verdin")}</p>
        </div>
        <div className="rounded-xl bg-[var(--bg-card)] p-3">
          <p className="text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">{s.arrived}</p>
          <p className="text-xs text-[var(--text-muted)]">{t("kez olay yerine ulaştın")}</p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-sm text-[var(--text-secondary)]">
        <HeartHandshake className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent-red)]" />
        {s.responses > 0
          ? t("Teşekkürler {name}! Yanıt verdiğin her çağrıda biri yalnız kalmadı.", { name: first })
          : t("Teşekkürler {name}! Yakınında biri yardım istediğinde ilk haber alanlardan biri olacaksın.", { name: first })}
      </p>

      {(s.certStatus === 'none' || s.certStatus === 'rejected') && (
        <div className="mt-4">
          <p className="text-sm text-[var(--text-muted)]">
            {s.certStatus === 'rejected'
              ? t("Yüklediğin belge doğrulanamadı. Okunaklı bir fotoğrafla tekrar deneyebilirsin.")
              : t("İlk yardım sertifikanı yükle, “Doğrulanmış ilk yardımcı” rozeti al. Belgen herkese kapalıdır, yalnızca yönetici görür.")}
          </p>
          <input ref={input} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-card)] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {t("Sertifikamı yükle")}
          </button>
        </div>
      )}
      {msg && <p className="mt-2 text-sm text-[var(--text-muted)]" aria-live="polite">{msg}</p>}
    </div>
  );
}
