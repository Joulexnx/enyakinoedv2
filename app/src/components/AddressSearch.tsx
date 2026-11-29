import { t } from '@/i18n';
import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface AddressSearchProps {
  onPick: (lat: number, lng: number, label: string) => void;
  compact?: boolean;
}

/** Konum izni olmadan: il, ilçe ya da adres yazıp en yakın OED'leri bulma (OpenStreetMap Nominatim). */
export function AddressSearch({ onPick, compact }: AddressSearchProps) {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (text.length < 2) return;
    setBusy(true);
    setMsg('');
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=tr&limit=1&accept-language=tr&q=${encodeURIComponent(text)}`;
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const [hit] = r.ok ? await r.json() : [];
      if (!hit) {
        setMsg(t("Bu adres bulunamadı. İl ve ilçe ile tekrar dene (ör. \"Kadıköy İstanbul\")."));
        return;
      }
      const label = String(hit.display_name || text).split(',').slice(0, 3).join(',');
      onPick(Number(hit.lat), Number(hit.lon), label);
    } catch {
      setMsg(t("Arama şu an yapılamıyor. İnternet bağlantını kontrol et."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={search} role="search" className={compact ? '' : 'mt-4'}>
      <label htmlFor="oed-address-search" className="sr-only">{t("İl, ilçe veya adres")}</label>
      <div className="flex gap-2">
        <input
          id="oed-address-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("İl, ilçe veya adres yaz")}
          autoComplete="street-address"
          className="min-h-12 w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-red)]"
        />
        <button
          type="submit"
          disabled={busy}
          aria-label={t("Ara")}
          className="min-h-12 inline-flex flex-shrink-0 items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 font-semibold text-[var(--bg-primary)] disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="hidden sm:inline">{t("Ara")}</span>
        </button>
      </div>
      {msg && <p className="mt-2 text-sm text-[var(--accent-red)]" role="alert">{msg}</p>}
    </form>
  );
}
