import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, LogOut, RefreshCw, MapPin, Check, X, ExternalLink, Lock, Trash2, BellRing, BellOff, Send, Download } from 'lucide-react';
import { getOneSignalSubscriptionId, requestOneSignalPermission } from '@/lib/onesignal';

type Tab = 'visits' | 'oed' | 'volunteers' | 'calls' | 'courses' | 'push';
type Row = Record<string, any>;

async function api(action: string, body: Record<string, unknown> = {}) {
  const r = await fetch('/api/panel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ action, ...body }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data?.error || `Sunucu hatası (${r.status})`), { status: r.status });
  return data;
}

const fmtDate = (v: string) => {
  if (!v) return '–';
  const d = new Date(v.includes('T') || v.includes('Z') ? v : v.replace(' ', 'T'));
  return isNaN(+d) ? v : d.toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
};
const mapsLink = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

const card = 'rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]';
const btn = 'inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 min-h-10 text-sm font-semibold';
const btnGhost = `${btn} ring-[1.5px] ring-inset ring-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-sunken)]`;
const input = 'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-[var(--text-primary)] outline-none focus:border-[var(--accent-red)]';

/* ---------------- Giriş ---------------- */

function Login({ onDone }: { onDone: () => void }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await api('login', { username: u, password: p });
      onDone();
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Giriş yapılamadı.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg-primary)]">
      <form onSubmit={submit} className={`${card} w-full max-w-sm p-7 shadow-[var(--shadow-card)]`}>
        <img src="/icon.svg" alt="" className="h-11 w-11 rounded-xl" />
        <h1 className="mt-4 text-2xl font-extrabold text-[var(--text-primary)]">Yönetim paneli</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">En Yakın OED</p>
        <label className="mt-6 block text-sm font-semibold text-[var(--text-primary)]">
          Kullanıcı adı
          <input className={`${input} mt-1.5`} value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required />
        </label>
        <label className="mt-4 block text-sm font-semibold text-[var(--text-primary)]">
          Şifre
          <input className={`${input} mt-1.5`} type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required />
        </label>
        {err && <p className="mt-3 text-sm font-semibold text-[var(--accent-red)]" role="alert">{err}</p>}
        <button disabled={busy} className={`${btn} mt-5 w-full min-h-12 bg-[var(--accent-red)] text-white hover:bg-[var(--accent-red-hover)] disabled:opacity-60`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Giriş yap
        </button>
      </form>
    </div>
  );
}

/* ---------------- OED önerileri ---------------- */

function OedTab() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState('Beklemede');
  const [err, setErr] = useState('');
  const [busyId, setBusyId] = useState('');
  const [edits, setEdits] = useState<Record<string, { lat: string; lng: string }>>({});

  const load = useCallback(async () => {
    setRows(null);
    setErr('');
    try {
      setRows((await api('oeds', { status: filter })).data || []);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Yüklenemedi');
      setRows([]);
    }
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  const update = async (r: Row, status: string) => {
    setBusyId(r['ID']);
    try {
      const e = edits[r['ID']];
      await api('updateOed', {
        data: { id: r['ID'], status, ...(e ? { lat: Number(e.lat.replace(',', '.')), lng: Number(e.lng.replace(',', '.')) } : {}) },
      });
      setRows((rs) => (rs || []).filter((x) => filter === '' || x['ID'] !== r['ID']).map((x) => (x['ID'] === r['ID'] ? { ...x, Durum: status } : x)));
    } catch (x) {
      alert(x instanceof Error ? x.message : 'Güncellenemedi');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['Beklemede', 'Onaylandı', 'Reddedildi', ''].map((s) => (
          <button key={s || 'all'} onClick={() => setFilter(s)} className={`${btn} ${filter === s ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]' : 'ring-[1.5px] ring-inset ring-[var(--border-subtle)] text-[var(--text-primary)]'}`}>
            {s || 'Tümü'}
          </button>
        ))}
        <button onClick={load} className={`${btnGhost} ml-auto`}><RefreshCw className="h-4 w-4" /> Yenile</button>
      </div>
      <p className="mb-4 text-sm text-[var(--text-muted)]">Onayladığın nokta birkaç dakika içinde sitedeki haritada görünür. Konum kaymışsa enlem/boylamı düzeltip onayla.</p>
      {err && <p className="mb-3 font-semibold text-[var(--accent-red)]">{err}</p>}
      {!rows ? <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /> : rows.length === 0 ? (
        <p className={`${card} p-8 text-center text-[var(--text-muted)]`}>Bu durumda kayıt yok.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((r) => {
            const lat = Number(r['Enlem']), lng = Number(r['Boylam']);
            const e = edits[r['ID']] || { lat: String(r['Enlem'] ?? ''), lng: String(r['Boylam'] ?? '') };
            return (
              <article key={r['ID']} className={`${card} overflow-hidden`}>
                {r['Fotoğraf'] ? (
                  <a href={r['Fotoğraf']} target="_blank" rel="noopener noreferrer">
                    <img src={r['Fotoğraf']} alt={`${r['Yer Adı']} fotoğrafı`} className="h-48 w-full object-cover bg-[var(--bg-sunken)]" loading="lazy" />
                  </a>
                ) : (
                  <div className="flex h-20 items-center justify-center bg-[var(--bg-sunken)] text-sm text-[var(--text-muted)]">Fotoğraf yok</div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[var(--text-primary)]">{r['Yer Adı']}</h3>
                      <p className="text-sm text-[var(--text-muted)]">{[r['İlçe'], r['İl']].filter(Boolean).join(', ') || '–'} · {fmtDate(r['Tarih'])}</p>
                    </div>
                    <span className="rounded-full bg-[var(--bg-sunken)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">{r['Durum']}</span>
                  </div>
                  {r['Cihazın Yeri'] && <p className="mt-2 text-sm text-[var(--text-secondary)]">📍 {r['Cihazın Yeri']}</p>}
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {r['Açık Saatler'] && <>Saatler: {r['Açık Saatler']} · </>}Bulan: {r['Bulan Kişi'] || '–'}
                    {r['Konum Doğruluğu (m)'] && <> · Konum ±{r['Konum Doğruluğu (m)']} m</>}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <input className={input} value={e.lat} aria-label="Enlem" onChange={(ev) => setEdits((s) => ({ ...s, [r['ID']]: { ...e, lat: ev.target.value } }))} />
                    <input className={input} value={e.lng} aria-label="Boylam" onChange={(ev) => setEdits((s) => ({ ...s, [r['ID']]: { ...e, lng: ev.target.value } }))} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Number.isFinite(lat) && Number.isFinite(lng) && (
                      <a href={mapsLink(lat, lng)} target="_blank" rel="noopener noreferrer" className={btnGhost}><MapPin className="h-4 w-4" /> Haritada aç</a>
                    )}
                    <button disabled={busyId === r['ID']} onClick={() => update(r, 'Onaylandı')} className={`${btn} bg-[var(--accent-green)] text-white disabled:opacity-60`}><Check className="h-4 w-4" /> Onayla</button>
                    <button disabled={busyId === r['ID']} onClick={() => update(r, 'Reddedildi')} className={`${btnGhost} disabled:opacity-60`}><X className="h-4 w-4" /> Reddet</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Gönüllüler ---------------- */

function VolunteersTab() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows((await api('volunteers')).data || []);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Yüklenemedi');
      setRows([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggle = async (r: Row, field: 'approved' | 'is_active') => {
    const v = !r[field];
    // Kapatmak çağrı bildirimlerini durdurur; yanlışlıkla dokunulmasın
    if (field === 'approved' && !v && !window.confirm(`${r.name} artık acil çağrı bildirimi almayacak. Kapatılsın mı?`)) return;
    setRows((rs) => (rs || []).map((x) => (x.id === r.id ? { ...x, [field]: v } : x)));
    try {
      await api('updateVolunteer', { id: r.id, [field]: v });
    } catch (x) {
      alert(x instanceof Error ? x.message : 'Güncellenemedi');
      load();
    }
  };

  const review = async (r: Row, cert_status: 'verified' | 'rejected') => {
    setRows((rs) => (rs || []).map((x) => (x.id === r.id ? { ...x, cert_status, certified: cert_status === 'verified' ? true : x.certified } : x)));
    try {
      await api('updateVolunteer', { id: r.id, cert_status });
    } catch (x) {
      alert(x instanceof Error ? x.message : 'Güncellenemedi');
      load();
    }
  };
  const viewCert = async (r: Row) => {
    const w = window.open('', '_blank');
    try {
      const { url } = await api('certUrl', { id: r.id });
      if (w) w.location.href = url;
    } catch (x) {
      w?.close();
      alert(x instanceof Error ? x.message : 'Açılamadı');
    }
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`${r.name} adlı gönüllü kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return;
    try {
      await api('deleteVolunteer', { id: r.id });
      setRows((rs) => (rs || []).filter((x) => x.id !== r.id));
    } catch (x) {
      alert(x instanceof Error ? x.message : 'Silinemedi');
    }
  };

  const active = (rows || []).filter((r) => r.approved && r.is_active && r.player_id).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="text-sm text-[var(--text-muted)]">{rows ? `${rows.length} gönüllü · ${active} kişi şu an bildirim alabiliyor` : ''}</p>
        <button onClick={load} className={`${btnGhost} ml-auto`}><RefreshCw className="h-4 w-4" /> Yenile</button>
      </div>
      {err && <p className="mb-3 font-semibold text-[var(--accent-red)]">{err}</p>}
      {!rows ? <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /> : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-[var(--text-muted)]">
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="p-3">Ad</th><th className="p-3">Telefon</th><th className="p-3">Sertifika</th><th className="p-3">Yanıt</th><th className="p-3">Bildirim</th>
                <th className="p-3">Son konum</th><th className="p-3">Bildirim alsın</th><th className="p-3"><span className="sr-only">Sil</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border-subtle)] last:border-0 text-[var(--text-primary)]">
                  <td className="p-3 font-semibold">{r.name}</td>
                  <td className="p-3">{r.phone ? <a className="underline" href={`tel:${r.phone}`}>{r.phone}</a> : '–'}</td>
                  <td className="p-3">
                    {r.cert_status === 'verified' ? (
                      <span className="font-semibold text-[var(--accent-green)]">✓ Doğrulandı</span>
                    ) : r.cert_status === 'pending' ? (
                      <span className="flex flex-wrap items-center gap-1.5">
                        <button onClick={() => viewCert(r)} className="font-semibold underline">Belgeyi gör</button>
                        <button onClick={() => review(r, 'verified')} className={`${btn} min-h-8 px-2.5 bg-[var(--accent-green-light)] text-[var(--accent-green)]`}>Onayla</button>
                        <button onClick={() => review(r, 'rejected')} className={`${btn} min-h-8 px-2.5 bg-[var(--bg-sunken)] text-[var(--text-muted)]`}>Reddet</button>
                      </span>
                    ) : r.cert_status === 'rejected' ? (
                      <span className="text-[var(--text-muted)]">Reddedildi</span>
                    ) : r.certified ? 'Beyan (belge yok)' : '–'}
                  </td>
                  <td className="p-3 tabular-nums">{(r.call_responses || []).filter((c: any) => c.status !== 'declined').length || '–'}</td>
                  <td className="p-3">{r.player_id ? 'Açık' : <span className="text-[var(--text-muted)]">Kapalı</span>}</td>
                  <td className="p-3 text-[var(--text-muted)]">{fmtDate(r.updated_at)}</td>
                  <td className="p-3">
                    <button onClick={() => toggle(r, 'approved')} className={`${btn} min-h-8 px-3 ${r.approved && r.is_active ? 'bg-[var(--accent-green-light)] text-[var(--accent-green)]' : 'bg-[var(--bg-sunken)] text-[var(--text-muted)]'}`}>
                      {r.approved && r.is_active ? 'Evet' : 'Hayır'}
                    </button>
                    {!r.is_active && <span className="ml-2 text-xs text-[var(--text-muted)]">(kendisi ayrıldı)</span>}
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => remove(r)} aria-label={`${r.name} gönüllüsünü sil`} title="Sil" className={`${btn} min-h-8 px-2.5 text-[var(--accent-red)] hover:bg-[var(--accent-red-light)]`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Acil çağrılar ---------------- */

function CallsTab() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows((await api('calls')).data || []);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Yüklenemedi');
      setRows([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <div>
      <div className="mb-4 flex"><button onClick={load} className={`${btnGhost} ml-auto`}><RefreshCw className="h-4 w-4" /> Yenile</button></div>
      {err && <p className="mb-3 font-semibold text-[var(--accent-red)]">{err}</p>}
      {!rows ? <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /> : rows.length === 0 ? (
        <p className={`${card} p-8 text-center text-[var(--text-muted)]`}>Henüz acil çağrı yok.</p>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[600px] text-sm">
            <thead className="text-left text-[var(--text-muted)]">
              <tr className="border-b border-[var(--border-subtle)]"><th className="p-3">Zaman</th><th className="p-3">Konum</th><th className="p-3">Yarıçap</th><th className="p-3">Bildirim giden</th><th className="p-3">Gelen gönüllü</th><th className="p-3">Durum</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border-subtle)] last:border-0 text-[var(--text-primary)]">
                  <td className="p-3">{fmtDate(r.created_at)}</td>
                  <td className="p-3"><a className="inline-flex items-center gap-1 underline" href={mapsLink(r.lat, r.lng)} target="_blank" rel="noopener noreferrer">Haritada <ExternalLink className="h-3 w-3" /></a></td>
                  <td className="p-3">{r.radius_m ? `${r.radius_m} m` : '–'}</td>
                  <td className="p-3 font-semibold">{r.notified_count}</td>
                  <td className="p-3">
                    {(() => {
                      const rs: { status: string; role: string }[] = r.call_responses || [];
                      const came = rs.filter((x) => x.status !== 'declined');
                      return came.length ? `${came.length}${rs.some((x) => x.role === 'oed' && x.status !== 'declined') ? ' (OED dahil)' : ''}` : '–';
                    })()}
                  </td>
                  <td className="p-3">{r.error ? <span className="text-[var(--accent-red)]">Hata</span> : 'Gönderildi'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Kurs merkezleri ---------------- */

const pick = (r: Row, ...keys: string[]) => {
  for (const k of keys) if (r[k] !== undefined && String(r[k]).trim() !== '') return String(r[k]);
  return '';
};

/** "06.11.2026 14:54:51", "2026-11-06 14:54" ya da "06.11.2026" biçimlerindeki bitiş tarihi geçti mi? */
function isExpired(v: string): boolean {
  if (!v) return false;
  let d: Date | null = null;
  const tr = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/.exec(v);
  if (tr) d = new Date(+tr[3], +tr[2] - 1, +tr[1], tr[4] ? +tr[4] : 23, tr[5] ? +tr[5] : 59);
  else {
    const p = new Date(v.replace(' ', 'T'));
    if (!isNaN(+p)) d = p;
  }
  return !!d && d.getTime() < Date.now();
}

function CoursesTab() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    setRows(null);
    setErr('');
    try {
      setRows((await api('courses')).data || []);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Yüklenemedi');
      setRows([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const statuses = useMemo(() => {
    const s = new Set(['Beklemede', 'Onaylandı', 'Pasif']);
    (rows || []).forEach((r) => r['Durum'] && s.add(String(r['Durum'])));
    return [...s];
  }, [rows]);

  const change = async (r: Row, status: string) => {
    const id = r['Kurs ID'];
    setBusy(id);
    try {
      await api('updateCourse', { data: { kursId: id, status } });
      setRows((rs) => (rs || []).map((x) => (x['Kurs ID'] === id ? { ...x, Durum: status } : x)));
    } catch (x) {
      alert(x instanceof Error ? x.message : 'Güncellenemedi');
    } finally {
      setBusy('');
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="text-sm text-[var(--text-muted)]">Kurs başvuruları E-Tablo'dan okunur; durum değişikliği tabloya yazılır. Sitede görünmesi için durum "Onaylandı" ve bugün yayın–bitiş tarihleri arasında olmalı.</p>
        <button onClick={load} className={`${btnGhost} ml-auto`}><RefreshCw className="h-4 w-4" /> Yenile</button>
      </div>
      {err && <p className="mb-3 font-semibold text-[var(--accent-red)]">{err}</p>}
      {!rows ? <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /> : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[820px] text-sm">
            <thead className="text-left text-[var(--text-muted)]">
              <tr className="border-b border-[var(--border-subtle)]"><th className="p-3">Merkez</th><th className="p-3">İl</th><th className="p-3">İletişim</th><th className="p-3">Paket</th><th className="p-3">Yayın</th><th className="p-3">Durum</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r['Kurs ID'] || r._row} className="border-b border-[var(--border-subtle)] last:border-0 text-[var(--text-primary)] align-top">
                  <td className="p-3"><span className="font-semibold">{pick(r, 'Kurs Merkezi', 'Merkez Adı', 'merkezAdı', 'Kurs Merkezi Adı') || '–'}</span><br /><span className="text-xs text-[var(--text-muted)]">{r['Kurs ID']}</span></td>
                  <td className="p-3">{pick(r, 'İl', 'Şehir', 'şehir') || '–'}</td>
                  <td className="p-3">{pick(r, 'Telefon', 'telefon')}<br /><span className="text-[var(--text-muted)]">{pick(r, 'E-posta', 'e-posta', 'Eposta')}</span></td>
                  <td className="p-3">{pick(r, 'Paket') || '–'} {pick(r, 'Ödeme Dönemi') && <span className="text-[var(--text-muted)]">· {pick(r, 'Ödeme Dönemi')}</span>}</td>
                  <td className="p-3 text-[var(--text-muted)]">
                    {pick(r, 'Yayın Tarihi') || '–'}<br />{pick(r, 'Bitiş Tarihi')}
                    {isExpired(pick(r, 'Bitiş Tarihi')) && (
                      <span className="mt-1 block w-fit rounded-full bg-[var(--accent-amber-light)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-amber)]" title="Bitiş tarihi geçtiği için sitede gösterilmiyor">
                        Süresi doldu · sitede görünmüyor
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <select disabled={busy === r['Kurs ID'] || !r['Kurs ID']} value={r['Durum'] || ''} onChange={(e) => change(r, e.target.value)} className={`${input} py-2`}>
                      {statuses.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Sayfa ---------------- */

/** Bu cihaza yönetici bildirimleri: acil çağrı, yeni gönüllü, OED önerisi, kurs başvurusu, sertifika */
function PushCard() {
  const [state, setState] = useState<'loading' | 'on' | 'off' | 'unsupported'>('loading');
  const [devices, setDevices] = useState(0);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const standalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true);
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);

  const refresh = useCallback(async () => {
    if (!('Notification' in window) && !ios) return setState('unsupported');
    try {
      const id = Notification?.permission === 'granted' ? await getOneSignalSubscriptionId() : null;
      const r = await api('pushStatus', { subscriptionId: id || '' });
      setDevices(r.devices || 0);
      setState(r.registered ? 'on' : 'off');
    } catch {
      setState('off');
    }
  }, [ios]);
  useEffect(() => { refresh(); }, [refresh]);

  const enable = async () => {
    setBusy(true);
    setMsg('');
    try {
      const id = await requestOneSignalPermission();
      if (!id) throw new Error(ios && !standalone ? 'iPhone’da önce paneli ana ekrana ekleyip oradan açman gerekiyor.' : 'Bildirim izni verilmedi. Tarayıcı ayarlarından bu siteye izin verip tekrar dene.');
      const label = `${ios ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Bilgisayar'} · ${new Date().toLocaleDateString('tr-TR')}`;
      await api('pushRegister', { subscriptionId: id, label });
      await api('pushTest');
      setMsg('Açıldı. Birkaç saniye içinde bir test bildirimi gelmeli.');
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Açılamadı.');
    } finally {
      setBusy(false);
    }
  };
  const disable = async () => {
    setBusy(true);
    try {
      const id = await getOneSignalSubscriptionId();
      if (id) await api('pushUnregister', { subscriptionId: id });
      setMsg('Bu cihazda panel bildirimleri kapatıldı.');
      await refresh();
    } finally {
      setBusy(false);
    }
  };
  const test = async () => {
    setMsg('');
    await api('pushTest').then(() => setMsg('Test bildirimi gönderildi.')).catch((e) => setMsg(e.message));
  };

  if (state === 'loading') return null;
  return (
    <section className={`${card} mb-5 flex flex-wrap items-center gap-3 p-4`}>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${state === 'on' ? 'bg-[var(--accent-green-light)] text-[var(--accent-green)]' : 'bg-[var(--accent-red-light)] text-[var(--accent-red)]'}`}>
        {state === 'on' ? <BellRing className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-[var(--text-primary)]">{state === 'on' ? 'Bu cihaza panel bildirimleri geliyor' : 'Panel bildirimleri'}</p>
        <p className="text-sm text-[var(--text-muted)]">
          {state === 'unsupported'
            ? 'Bu tarayıcı bildirim desteklemiyor.'
            : 'Acil çağrı, yeni gönüllü, OED önerisi, kurs başvurusu ve sertifika yüklemelerinde anında haber al.'}
          {devices > 0 && ` · ${devices} cihaz kayıtlı`}
        </p>
        {ios && !standalone && state !== 'on' && <p className="mt-1 text-xs text-[var(--text-muted)]">iPhone: Paylaş → Ana Ekrana Ekle ile paneli ekle, oradan açıp bu düğmeye bas.</p>}
        {msg && <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]" aria-live="polite">{msg}</p>}
      </div>
      {state === 'off' && (
        <button onClick={enable} disabled={busy} className={`${btn} bg-[var(--accent-red)] text-white disabled:opacity-60`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />} Bu cihaza bildirim gönder
        </button>
      )}
      {state === 'on' && (
        <>
          <button onClick={test} className={btnGhost}>Test bildirimi</button>
          <button onClick={disable} disabled={busy} className={btnGhost}>Kapat</button>
        </>
      )}
    </section>
  );
}

type VisitDay = { day: string; visitors: number; app_visitors: number; views: number };
type VisitStats = {
  daily: VisitDay[] | null;
  today: { visitors: number; views: number } | null;
  week: { visitors: number } | null;
  month: { visitors: number } | null;
  weekViews: number;
  monthViews: number;
  topPages: { path: string; views: number }[] | null;
};

function VisitsTab() {
  const [s, setS] = useState<VisitStats | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    setS(null);
    setErr('');
    try {
      setS((await api('visits')).data);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Yüklenemedi');
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  const daily = s?.daily || [];
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const stat = (label: string, value: number | undefined, sub: string) => (
    <div className={`${card} p-4`}>
      <p className="text-sm text-[var(--text-muted)]">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-[var(--text-primary)]">{(value ?? 0).toLocaleString('tr-TR')}</p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">{sub}</p>
    </div>
  );
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <p className="text-sm text-[var(--text-muted)]">Çerezsiz, anonim sayım. Botlar ve panel sayılmaz.</p>
        <button onClick={load} className={`${btnGhost} ml-auto`}><RefreshCw className="h-4 w-4" /> Yenile</button>
      </div>
      {err && <p className="mb-3 font-semibold text-[var(--accent-red)]">{err}</p>}
      {!s && !err ? <Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /> : s && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stat('Bugün ziyaretçi', s.today?.visitors, `${(s.today?.views ?? 0).toLocaleString('tr-TR')} sayfa görüntüleme`)}
            {stat('Son 7 gün', s.week?.visitors, `${s.weekViews.toLocaleString('tr-TR')} sayfa görüntüleme`)}
            {stat('Son 30 gün', s.month?.visitors, `${s.monthViews.toLocaleString('tr-TR')} sayfa görüntüleme`)}
            {stat('Bugün uygulamadan', daily[0]?.app_visitors, 'mobil uygulama ziyaretçisi')}
          </div>

          <div className={`${card} p-4`}>
            <h3 className="mb-3 font-bold text-[var(--text-primary)]">Günlük ziyaretçi (son 30 gün)</h3>
            <div className="space-y-1.5">
              {daily.map((d) => (
                <div key={d.day} className="flex items-center gap-3 text-sm">
                  <span className="w-20 shrink-0 text-[var(--text-muted)]">{new Date(d.day + 'T12:00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' })}</span>
                  <div className="h-5 flex-1 rounded bg-[var(--bg-sunken)]">
                    <div className="h-5 rounded bg-[var(--accent-red)]" style={{ width: `${(d.visitors / max) * 100}%` }} />
                  </div>
                  <span className="w-24 shrink-0 text-right font-semibold text-[var(--text-primary)]">
                    {d.visitors}{d.app_visitors ? <span className="font-normal text-[var(--text-muted)]"> ({d.app_visitors} uyg.)</span> : null}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={`${card} overflow-x-auto`}>
            <h3 className="p-4 pb-2 font-bold text-[var(--text-primary)]">En çok görüntülenen sayfalar (30 gün)</h3>
            {(s.topPages || []).length === 0 ? <p className="p-4 pt-0 text-[var(--text-muted)]">Henüz veri yok.</p> : (
              <table className="w-full text-sm">
                <tbody>
                  {(s.topPages || []).map((p) => (
                    <tr key={p.path} className="border-t border-[var(--border-subtle)] text-[var(--text-primary)]">
                      <td className="p-3"><a className="underline" href={p.path} target="_blank" rel="noopener noreferrer">{p.path}</a></td>
                      <td className="p-3 text-right font-semibold">{Number(p.views).toLocaleString('tr-TR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)]">Ziyaretçi sayısı yaklaşıktır: aynı kişi farklı cihaz veya ağdan gelirse ayrı sayılır.</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Özel bildirim (duyuru) ---------------- */

const LINKS: [string, string][] = [
  ['/', 'Ana sayfa'],
  ['/rehber', 'İlk yardım rehberleri'],
  ['/rehber/kalp-masaji-nasil-yapilir', 'Kalp masajı rehberi'],
  ['/ilk-yardim-testi', 'İlk yardım testi'],
  ['/ilk-yardim-kurslari', 'İlk yardım kursları'],
  ['play', 'Uygulamayı güncelle (Google Play)'],
];
const TARGETS: [string, string, string][] = [
  ['app', 'Uygulama kullanıcıları', 'Mobil uygulamada bildirim izni veren herkes'],
  ['all', 'Herkes', 'Uygulama + sitede bildirim izni veren herkes'],
  ['volunteers', 'Tüm gönüllüler', 'Onaylı ve aktif, bildirimi açık gönüllüler'],
  ['selected', 'Seçtiğim gönüllüler', 'Listeden işaretlediğin gönüllüler'],
  ['me', 'Sadece bana (deneme)', 'Panel bildirimleri açık olan kendi cihazların'],
];

/** "Seçtiğim gönüllüler" için işaretlenebilir liste */
function VolunteerPicker({ selected, setSelected }: { selected: string[]; setSelected: (v: string[]) => void }) {
  const [list, setList] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => { api('volunteers').then((r) => setList(r.data || [])).catch(() => setList([])); }, []);
  if (!list) return <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]"><Loader2 className="h-4 w-4 animate-spin" /> Gönüllüler yükleniyor…</p>;
  const ok = (v: Row) => !!v.player_id;
  const shown = list.filter((v) => !q || `${v.name} ${v.phone}`.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')));
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const allShown = shown.filter(ok).map((v) => v.id as string);
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input className={`${input} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="İsim veya telefon ara" />
        <button type="button" className="text-sm font-semibold text-[var(--accent-red)]" onClick={() => setSelected([...new Set([...selected, ...allShown])])}>Tümünü seç</button>
        <button type="button" className="text-sm font-semibold text-[var(--text-muted)]" onClick={() => setSelected([])}>Temizle</button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{selected.length} gönüllü seçildi</p>
      <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
        {shown.length === 0 && <li className="text-sm text-[var(--text-muted)]">Gönüllü bulunamadı.</li>}
        {shown.map((v) => (
          <li key={v.id}>
            <label className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${ok(v) ? 'cursor-pointer hover:bg-[var(--bg-sunken)]' : 'opacity-50'}`}>
              <input type="checkbox" disabled={!ok(v)} checked={selected.includes(v.id)} onChange={() => toggle(v.id)} />
              <span className="font-semibold text-[var(--text-primary)]">{v.name || 'İsimsiz'}</span>
              <span className="text-xs text-[var(--text-muted)]">
                {!ok(v) ? 'bildirimi kapalı' : !v.approved ? 'onay bekliyor' : !v.is_active ? 'pasif' : v.certified ? 'sertifikalı' : ''}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PushTab() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [path, setPath] = useState('/');
  const [target, setTarget] = useState('me');
  const [image, setImage] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [hist, setHist] = useState<Row[]>([]);
  const loadHist = useCallback(() => { api('broadcasts').then((r) => setHist(r.data || [])).catch(() => {}); }, []);
  useEffect(() => { loadHist(); }, [loadHist]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (target === 'selected' && !picked.length) { setMsg({ ok: false, text: 'En az bir gönüllü seçin.' }); return; }
    const label = target === 'selected' ? `${picked.length} seçili gönüllü` : TARGETS.find((t) => t[0] === target)?.[1];
    if (target !== 'me' && !window.confirm(`"${title}" bildirimi şu kitleye gönderilecek: ${label}. Geri alınamaz. Gönderilsin mi?`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await api('broadcast', { title, body, path, target, image, volunteerIds: target === 'selected' ? picked : undefined });
      setMsg({ ok: true, text: r.recipients === 0 ? 'Gönderildi ama bu kitlede bildirim izni veren kimse yok.' : `Gönderildi${typeof r.recipients === 'number' ? ` · ${r.recipients} cihaz` : ''}.` });
      if (target !== 'me') { setTitle(''); setBody(''); }
      loadHist();
    } catch (x) {
      setMsg({ ok: false, text: x instanceof Error ? x.message : 'Gönderilemedi.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <form onSubmit={send} className={`${card} p-5 space-y-4`}>
        <div>
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Özel bildirim gönder</h2>
          <p className="text-sm text-[var(--text-muted)]">Duyuru, yeni özellik, hatırlatma… Telefonlarda "Duyurular" kanalından gelir; kullanıcı bu kanalı acil çağrılardan ayrı kapatabilir.</p>
        </div>
        <button
          type="button"
          className={`${btnGhost} w-full sm:w-auto`}
          onClick={() => {
            setTitle('Yeni sürüm hazır 🎉');
            setBody('En Yakın OED güncellendi: daha iyi bildirimler ve iyileştirmeler. Güncellemek için dokun, Google Play açılsın.');
            setPath('play');
            setTarget('app');
            setImage(true);
            setMsg(null);
          }}
        >
          <Download className="h-4 w-4" /> Hazır güncelleme mesajını doldur
        </button>
        <label className="block text-sm font-semibold text-[var(--text-primary)]">
          Başlık <span className="font-normal text-[var(--text-muted)]">({title.length}/65)</span>
          <input className={`${input} mt-1.5`} value={title} maxLength={65} onChange={(e) => setTitle(e.target.value)} placeholder="Ör. Yeni: sesli kalp masajı rehberi" required />
        </label>
        <label className="block text-sm font-semibold text-[var(--text-primary)]">
          Mesaj <span className="font-normal text-[var(--text-muted)]">({body.length}/240)</span>
          <textarea className={`${input} mt-1.5 min-h-24`} value={body} maxLength={240} onChange={(e) => setBody(e.target.value)} placeholder="Ör. Acil durum modunda kalp masajı artık sesli komutlarla adım adım anlatılıyor." required />
        </label>
        <label className="block text-sm font-semibold text-[var(--text-primary)]">
          Dokununca açılacak sayfa
          <select className={`${input} mt-1.5`} value={LINKS.some((l) => l[0] === path) ? path : 'ozel'} onChange={(e) => setPath(e.target.value === 'ozel' ? '/oed/' : e.target.value)}>
            {LINKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            <option value="ozel">Başka bir sayfa…</option>
          </select>
          {!LINKS.some((l) => l[0] === path) && <input className={`${input} mt-2`} value={path} onChange={(e) => setPath(e.target.value)} placeholder="/rehber/heimlich-manevrasi" />}
        </label>
        <fieldset>
          <legend className="text-sm font-semibold text-[var(--text-primary)]">Kime</legend>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {TARGETS.map(([v, l, d]) => (
              <label key={v} className={`cursor-pointer rounded-xl border p-3 text-sm ${target === v ? 'border-[var(--accent-red)] bg-[var(--accent-red-light)]' : 'border-[var(--border-subtle)]'}`}>
                <input type="radio" name="target" value={v} checked={target === v} onChange={() => setTarget(v)} className="sr-only" />
                <span className="block font-bold text-[var(--text-primary)]">{l}</span>
                <span className="block text-xs text-[var(--text-muted)]">{d}</span>
              </label>
            ))}
          </div>
          {target === 'selected' && <div className="mt-3"><VolunteerPicker selected={picked} setSelected={setPicked} /></div>}
        </fieldset>
        <label className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
          <input type="checkbox" checked={image} onChange={(e) => setImage(e.target.checked)} /> Büyük görsel ekle ({path === 'play' ? 'güncelleme afişi' : 'duyuru afişi'})
        </label>
        {msg && <p className={`text-sm font-semibold ${msg.ok ? 'text-green-600' : 'text-[var(--accent-red)]'}`} role="status">{msg.text}</p>}
        <button disabled={busy} className={`${btn} min-h-12 w-full bg-[var(--accent-red)] text-white hover:bg-[var(--accent-red-hover)] disabled:opacity-60`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {target === 'me' ? 'Kendime deneme gönder' : 'Bildirimi gönder'}
        </button>
      </form>

      <div className="space-y-4">
        <div className={`${card} p-4`}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Önizleme</p>
          <div className="rounded-2xl bg-[#1f1b1c] p-3 text-white shadow-lg">
            <div className="flex items-center gap-2 text-[11px] text-white/60">
              <img src="/icon.svg" alt="" className="h-4 w-4 rounded" /> En Yakın OED · şimdi
            </div>
            <div className="mt-1.5 flex gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{title || 'Bildirim başlığı'}</p>
                <p className="text-[13px] leading-snug text-white/80 line-clamp-3">{body || 'Mesajın burada görünür.'}</p>
              </div>
              <img src="/notification-icon.png" alt="" className="h-10 w-10 shrink-0 rounded-full" />
            </div>
            {image && <img src={path === 'play' ? '/guncelleme-banner.png' : '/duyuru-banner.png'} alt="" className="mt-2 w-full rounded-lg" />}
          </div>
        </div>
        <div className={`${card} p-4`}>
          <p className="mb-2 font-bold text-[var(--text-primary)]">Son gönderilenler</p>
          {hist.length === 0 ? <p className="text-sm text-[var(--text-muted)]">Henüz duyuru yok.</p> : (
            <ul className="space-y-2">
              {hist.map((h) => (
                <li key={h.id} className="border-t border-[var(--border-subtle)] pt-2 text-sm first:border-0 first:pt-0">
                  <p className="font-semibold text-[var(--text-primary)]">{h.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{fmtDate(h.created_at)} · {TARGETS.find((t) => t[0] === h.target)?.[1] || h.target}{typeof h.recipients === 'number' ? ` · ${h.recipients} cihaz` : ''}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const TABS: [Tab, string][] = [['visits', 'Ziyaretler'], ['oed', 'OED önerileri'], ['volunteers', 'Gönüllüler'], ['calls', 'Acil çağrılar'], ['courses', 'Kurs merkezleri'], ['push', 'Bildirim gönder']];

export default function AdminPanel() {
  const [auth, setAuth] = useState<'checking' | 'in' | 'out'>('checking');
  const [tab, setTab] = useState<Tab>(() => {
    // Bildirimden gelindiyse ilgili sekme (ör. /panel?sekme=calls)
    const q = new URLSearchParams(window.location.search).get('sekme');
    return (['visits', 'oed', 'volunteers', 'calls', 'courses', 'push'] as Tab[]).includes(q as Tab) ? (q as Tab) : 'oed';
  });

  useEffect(() => {
    document.title = 'Yönetim paneli – En Yakın OED';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    api('me').then(() => setAuth('in')).catch(() => setAuth('out'));
    return () => meta.remove();
  }, []);

  if (auth === 'checking') return <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]"><Loader2 className="h-6 w-6 animate-spin text-[var(--text-muted)]" /></div>;
  if (auth === 'out') return <Login onDone={() => setAuth('in')} />;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 sm:px-6 h-16">
          <img src="/icon.svg" alt="" className="h-9 w-9 rounded-xl" />
          <span className="font-extrabold text-[var(--text-primary)]">Yönetim paneli</span>
          <a href="/" className="ml-auto text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]">Siteye dön</a>
          <button onClick={async () => { await api('logout').catch(() => {}); setAuth('out'); }} className={btnGhost}><LogOut className="h-4 w-4" /> Çıkış</button>
        </div>
        <nav className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-4 sm:px-6 pb-2" aria-label="Panel bölümleri">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
              className={`${btn} whitespace-nowrap ${tab === id ? 'bg-[var(--accent-red-light)] text-[var(--accent-red)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6">
        <PushCard />
        {tab === 'visits' && <VisitsTab />}
        {tab === 'oed' && <OedTab />}
        {tab === 'volunteers' && <VolunteersTab />}
        {tab === 'calls' && <CallsTab />}
        {tab === 'courses' && <CoursesTab />}
        {tab === 'push' && <PushTab />}
      </main>
    </div>
  );
}
