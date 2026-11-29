import { DICT } from './dict';

export type Lang = 'tr' | 'en' | 'ar';
export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'tr', label: 'Türkçe', short: 'TR' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ar', label: 'العربية', short: 'AR' },
];

function detect(): Lang {
  try {
    const saved = localStorage.getItem('lang') as Lang | null;
    if (saved === 'tr' || saved === 'en' || saved === 'ar') return saved;
  } catch {
    /* gizli sekme */
  }
  const nav = (navigator.language || 'tr').toLowerCase();
  if (nav.startsWith('tr')) return 'tr';
  if (nav.startsWith('ar')) return 'ar';
  return 'en';
}

/** Sayfa yüklenirken bir kez belirlenir; dil değişince sayfa yeniden yüklenir. */
export const lang: Lang = detect();

if (typeof document !== 'undefined') {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

/** Türkçe metni seçili dile çevirir. {x} yer tutucuları vars ile doldurulur. Sözlükte yoksa Türkçesi kalır. */
export function t(tr: string, vars?: Record<string, string | number>): string {
  let out = tr;
  if (lang !== 'tr') {
    const row = DICT[tr];
    if (row) out = lang === 'en' ? row[0] : row[1];
  }
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
}

/** Aynı Türkçe kelimenin farklı yerlerde farklı çevirisi gerektiğinde: Türkçede tr, diğer dillerde ctxKey'in çevirisi. */
export function tc(tr: string, ctxKey: string): string {
  return lang === 'tr' ? tr : t(ctxKey);
}

export function setLang(next: Lang) {
  try {
    localStorage.setItem('lang', next);
  } catch {
    /* yok say */
  }
  window.location.reload();
}

/** Sesli rehber için konuşma dili */
export const speechLang = lang === 'en' ? 'en-US' : lang === 'ar' ? 'ar-SA' : 'tr-TR';
/** Tarih/saat biçimi */
export const locale = lang === 'en' ? 'en-GB' : lang === 'ar' ? 'ar' : 'tr-TR';
