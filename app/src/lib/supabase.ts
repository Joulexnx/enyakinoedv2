import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // Anahtar eksikse createClient hata fırlatıp tüm sayfayı beyaz bırakıyordu.
  // Artık site açılır; yalnızca gönüllü özellikleri çalışmaz.
  console.warn('Supabase ayarları eksik (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Gönüllü özellikleri devre dışı.');
}

export const supabase = createClient(
  url || 'https://yapilandirilmamis.supabase.co',
  anonKey || 'yapilandirilmamis'
);
