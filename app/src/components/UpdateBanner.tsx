import { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Download, X } from 'lucide-react';
import { t } from '@/i18n';
import { isNativeApp, SITE_ORIGIN } from '@/lib/native';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=tr.com.enyakinoed.twa';
// Eski Play sürümü (TWA, kod 3) siteyi Chrome'da açar; ilk açılışta referrer bu olur
const TWA_REFERRER = 'android-app://tr.com.enyakinoed.twa';
const TWA_VERSION = 3;

/** Bu oturum eski TWA uygulamasının içinde mi? (sessionStorage: normal Chrome sekmelerine taşmaz) */
function isOldTwa(): boolean {
  try {
    if (document.referrer.startsWith(TWA_REFERRER)) sessionStorage.setItem('oed-twa', '1');
    return sessionStorage.getItem('oed-twa') === '1';
  } catch {
    return false;
  }
}

/** Uygulamanın daha yeni sürümü Play'de varsa "Güncelle" şeridi gösterir (sürüm: /app-version.json). */
export function UpdateBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let current: number | null = null;
      if (isNativeApp) current = Number((await CapApp.getInfo().catch(() => null))?.build) || null;
      else if (isOldTwa()) current = TWA_VERSION;
      if (!current) return;
      try {
        if (sessionStorage.getItem('oed-update-dismissed') === '1') return;
      } catch { /* yok say */ }
      const url = (isNativeApp ? SITE_ORIGIN : '') + '/app-version.json';
      const info = await fetch(url, { cache: 'no-store' }).then((r) => r.json()).catch(() => null);
      if (!cancelled && typeof info?.latest === 'number' && info.latest > current) setShow(true);
    })();
    return () => { cancelled = true; };
  }, []);

  if (!show) return null;
  const dismiss = () => {
    setShow(false);
    try { sessionStorage.setItem('oed-update-dismissed', '1'); } catch { /* yok say */ }
  };

  return (
    <div
      role="status"
      className="fixed inset-x-3 z-[70] mx-auto max-w-[520px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 shadow-[0_12px_40px_rgba(0,0,0,0.25)] bottom-[calc(96px+env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-red-light)] text-[var(--accent-red)]">
          <Download className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight text-[var(--text-primary)]">{t('Uygulamanın yeni sürümü var')}</p>
          <p className="text-sm leading-snug text-[var(--text-muted)]">{t('Acil çağrı bildirimleri için güncelleyin.')}</p>
        </div>
        <a
          href={PLAY_URL}
          className="inline-flex min-h-10 shrink-0 items-center rounded-xl bg-[var(--accent-red)] px-4 text-sm font-semibold text-white"
        >
          {t('Güncelle')}
        </a>
        <button type="button" onClick={dismiss} aria-label={t('Kapat')} className="p-1 text-[var(--text-muted)]">
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
