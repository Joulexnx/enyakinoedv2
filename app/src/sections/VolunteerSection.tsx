import { t } from '@/i18n';
import { useEffect, useState } from 'react';
import { HeartHandshake, BellRing, MapPin, CheckCircle2 } from 'lucide-react';
import { VolunteerModal } from '@/components/VolunteerModal';
import { VolunteerCard } from '@/components/VolunteerCard';
import { getStoredVolunteer, leaveVolunteering, sendTestNotification, verifyStoredVolunteer } from '@/lib/volunteerApi';
import type { UserLocation } from '@/types';

interface VolunteerSectionProps {
  userLocation: UserLocation | null;
}

export function VolunteerSection({ userLocation }: VolunteerSectionProps) {
  const [open, setOpen] = useState(false);
  const [registered, setRegistered] = useState(() => Boolean(getStoredVolunteer()));
  const [leaving, setLeaving] = useState(false);
  const [testMsg, setTestMsg] = useState('');

  useEffect(() => {
    const onReg = () => setRegistered(true);
    const onCleared = () => setRegistered(false);
    window.addEventListener('volunteer-registered', onReg);
    window.addEventListener('volunteer-cleared', onCleared);
    // Cihazdaki kayıt sunucuda silinmişse (ör. panelden) "kayıtlı" göstermeyelim
    if (getStoredVolunteer()) verifyStoredVolunteer().then((ok) => !ok && setRegistered(false));
    // #gonullu ile doğrudan formu aç (ör. menüden)
    if (window.location.hash === '#gonullu-ol') setOpen(true);
    return () => {
      window.removeEventListener('volunteer-registered', onReg);
      window.removeEventListener('volunteer-cleared', onCleared);
    };
  }, []);

  const leave = async () => {
    if (!window.confirm(t("Gönüllülükten ayrılmak istediğinize emin misiniz? Adınız, telefonunuz, konumunuz ve sertifikanız kalıcı olarak silinir; artık acil çağrı bildirimi almazsınız."))) return;
    setLeaving(true);
    try {
      await leaveVolunteering();
      setRegistered(false);
    } catch {
      window.alert(t("Şu anda işlem yapılamadı. İnternet bağlantını kontrol edip tekrar dene."));
    } finally {
      setLeaving(false);
    }
  };

  const test = async () => {
    setTestMsg(t("Gönderiliyor…"));
    try {
      await sendTestNotification();
      setTestMsg(t("Gönderildi. Birkaç saniye içinde bildirim gelmeli."));
    } catch (e) {
      setTestMsg(e instanceof Error ? e.message : t("Gönderilemedi."));
    }
  };

  return (
    <section id="gonullu" className="scroll-mt-20 py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-[var(--shadow-card)]">
        <div className="grid lg:grid-cols-[1.2fr_1fr]">
          <div className="p-6 sm:p-9">
            <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Gönüllü ağı")}</p>
            <h2 className="text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
              {t("İlk yardım biliyorsan, yakınındaki bir hayata yetiş.")}
            </h2>
            <p className="mt-3 max-w-[36em] text-[var(--text-muted)] leading-relaxed">
              {t("Yakınında biri acil durum modundan yardım istediğinde telefonuna bildirim gelir. Bildirime dokununca yol tarifi açılır. 112 gelene kadar kalp masajına başlayan her dakika fark yaratır.")}
            </p>

            {registered ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-green-light)] px-4 py-3 font-semibold text-[var(--accent-green)]">
                  <CheckCircle2 className="h-5 w-5" /> {t("Bu cihaz gönüllü olarak kayıtlı")}
                </span>
                <button
                  type="button"
                  onClick={leave}
                  disabled={leaving}
                  className="min-h-12 rounded-xl px-5 font-semibold text-[var(--text-muted)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)] disabled:opacity-60"
                >
                  {leaving ? t("Çıkılıyor…") : t("Gönüllülükten ayrıl")}
                </button>
                <button
                  type="button"
                  onClick={test}
                  className="min-h-12 rounded-xl px-5 font-semibold text-[var(--text-primary)] ring-[1.5px] ring-inset ring-[var(--border-subtle)] hover:bg-[var(--bg-sunken)]"
                >
                  {t("Bana test bildirimi gönder")}
                </button>
                {testMsg && <p className="w-full text-sm text-[var(--text-muted)]" aria-live="polite">{testMsg}</p>}
                <div className="w-full"><VolunteerCard /></div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="mt-6 min-h-12 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-red)] px-6 font-bold text-white shadow-[0_8px_24px_rgba(215,38,61,0.3)] hover:bg-[var(--accent-red-hover)]"
              >
                <HeartHandshake className="h-5 w-5" /> {t("Gönüllü ol")}
              </button>
            )}
          </div>

          <ul className="grid gap-px bg-[var(--border-subtle)] border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)]">
            {[
              [HeartHandshake, t("Kayıt ol"), t("Adın, telefonun ve izinlerin. 30 saniye sürer.")],
              [MapPin, t("Site açıkken konumun güncellenir"), t("Sadece yakınındaki çağrılar için kullanılır, kimseyle paylaşılmaz.")],
              [BellRing, t("Acil anda bildirim al"), t("En yakındaki gönüllülere aynı anda haber gider.")],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof HeartHandshake;
              return (
                <li key={title as string} className="flex gap-4 bg-[var(--bg-card)] p-5 sm:p-6">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--accent-red-light)] text-[var(--accent-red)]">
                    <I className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{title as string}</p>
                    <p className="mt-0.5 text-sm text-[var(--text-muted)]">{text as string}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <VolunteerModal isOpen={open} onClose={() => setOpen(false)} userLocation={userLocation} />
    </section>
  );
}
