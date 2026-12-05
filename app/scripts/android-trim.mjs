// `npx cap sync android` sonrası: uygulamada gerekmeyen büyük site dosyalarını Android paketinden çıkarır.
// (Bunlar yalnız paylaşım önizlemesi / bildirim görseli olarak canlı siteden kullanılır.)
// Paket küçük kalsın: Play Console'a yüklenen AAB tarayıcıdan yüklemede ~10 MB sınırına takılmasın.
import { rmSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'public');
for (const f of ['og-image.png', 'notification-banner.png']) {
  rmSync(join(dir, f), { force: true });
  console.log('android-trim: çıkarıldı', f);
}
