import type { ReactNode } from 'react';
import { HeaderBar } from '@/sections/HeaderBar';

export const CONTACT_EMAIL = 'enyakinoed@gmail.com';

/** Yasal sayfalar (gizlilik, veri silme) için ortak iskelet */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-12">
        <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">Yasal</p>
        <h1 className="mb-3 text-[2.1rem] sm:text-5xl font-extrabold tracking-[-0.02em] leading-[1.08] text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="mb-10 text-sm text-[var(--text-muted)]">Son güncelleme: {updated}</p>
        <div className="space-y-4 leading-7 text-[var(--text-secondary)]">{children}</div>
        <div className="mt-12 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--text-muted)]">
          © 2026 En Yakın OED — Hayat kurtarmak için geliştirildi
        </div>
      </div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 [&>p+p]:mt-3 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1">
      <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">{title}</h2>
      {children}
    </section>
  );
}

const mail = (
  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[var(--accent-red)] hover:underline">
    {CONTACT_EMAIL}
  </a>
);

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Gizlilik Politikası" updated="2 Aralık 2026">
      <Section title="1. Kapsam">
        <p>
          Bu politika, enyakinoed.com.tr web sitesi ve Google Play'deki "En Yakın OED" Android uygulaması için
          geçerlidir. Hizmet; en yakın Otomatik Eksternal Defibrilatör (OED) cihazlarını bulmaya, ilk yardım
          bilgisine ve yakındaki acil durumlarda gönüllülere haber vermeye yöneliktir. Hesap açmadan kullanılabilir;
          kişisel bilgi yalnızca aşağıda anlatılan özellikleri kullandığınızda işlenir.
        </p>
      </Section>

      <Section title="2. Konum">
        <p>
          <strong>Herkes için:</strong> "Konumumu bul" dediğinizde cihazınızın konumu, en yakın OED'leri sıralamak ve
          mesafeyi hesaplamak için yalnızca cihazınızda kullanılır; sunucuya gönderilmez.
        </p>
        <p>
          <strong>Gönüllüler için:</strong> Gönüllü olarak kayıt olursanız yaklaşık konumunuz sunucuya kaydedilir ve
          site veya uygulama açıkken güncellenir. Bu konum yalnızca yakınınızdaki bir acil çağrıda size bildirim
          gönderilip gönderilmeyeceğine karar vermek için kullanılır; kimseye gösterilmez.
        </p>
        <p>
          <strong>Acil çağrı yapan için:</strong> Acil durum düğmesiyle çağrı yaptığınızda çağrının konumu, yakındaki
          gönüllülerin size ulaşabilmesi için kaydedilir ve bildirimi alan gönüllülere iletilir.
        </p>
        <p>
          <strong>OED bildiren için:</strong> Yeni bir OED noktası bildirdiğinizde cihazın konumu, yer bilgisi ve
          isteğe bağlı fotoğraf, inceleme sonrası haritada yayınlanmak üzere kaydedilir.
        </p>
      </Section>

      <Section title="3. Gönüllü ilk yardım ağı">
        <p>Gönüllü kaydında şu bilgiler işlenir:</p>
        <ul>
          <li>Ad soyad ve telefon numarası</li>
          <li>Yaklaşık konum (yukarıda anlatıldığı gibi)</li>
          <li>Bildirim abonelik kimliği (cihazınıza bildirim gönderebilmek için)</li>
          <li>İsteğe bağlı olarak yüklediğiniz ilk yardım sertifikası (yalnızca yönetici tarafından doğrulama için görülür)</li>
          <li>Acil çağrılara verdiğiniz yanıtlar ("Geliyorum" gibi)</li>
        </ul>
        <p>
          Bu bilgiler herkese açık değildir ve yalnızca acil durum bildirimi ve gönüllü doğrulaması için kullanılır.
          Bildirim alan gönüllülere çağrı yapanın kimliği değil, yalnızca çağrının konumu gösterilir.
        </p>
      </Section>

      <Section title="4. Bildirimler">
        <p>
          Bildirim izni yalnızca gönüllü olduğunuzda istenir. Bildirimler OneSignal hizmeti ve Android'de Google
          Firebase Cloud Messaging üzerinden iletilir. Bildirim iznini cihaz ayarlarından istediğiniz zaman
          kapatabilirsiniz.
        </p>
      </Section>

      <Section title="5. Kötüye kullanımı önleme ve ziyaret istatistiği">
        <p>
          Sahte veya tekrarlı çağrıları önlemek için acil çağrılar, OED bildirimleri ve form gönderimleri; zaman ve IP
          adresinden türetilmiş, geri döndürülemez bir özet ile kayıt altına alınır. IP adresinin kendisi saklanmaz.
        </p>
        <p>
          <strong>Ziyaret istatistiği:</strong> Kaç kişinin siteyi ve uygulamayı kullandığını görmek için yalnızca açılan
          sayfanın yolu (ör. /rehber) ve gün bazında sayılar tutulur. Aynı ziyaretçiyi bir kez saymak için IP adresi ve
          tarayıcı bilgisinden her ay değişen, geri döndürülemez bir özet kullanılır; bu özet 90 gün sonra silinir. Çerez
          veya reklam takibi kullanılmaz, Google Analytics gibi bir analiz hizmeti yoktur.
        </p>
      </Section>

      <Section title="6. Hizmet sağlayıcılar">
        <p>Veriler satılmaz, reklam veya pazarlama amacıyla kullanılmaz. Hizmeti çalıştırmak için şu sağlayıcılar kullanılır:</p>
        <ul>
          <li>Supabase: veritabanı ve sertifika dosyalarının saklanması</li>
          <li>Vercel: web sitesi ve sunucu işlemleri</li>
          <li>OneSignal ve Google Firebase Cloud Messaging: bildirim iletimi</li>
          <li>Google (Apps Script / E-Tablolar): ilk yardım kursu başvuruları ve OED önerilerinin işlenmesi</li>
          <li>OpenStreetMap: harita görüntüleri ve adres arama (konumunuz yalnızca harita karoları ve arama için iletilir)</li>
        </ul>
      </Section>

      <Section title="7. Saklama ve silme">
        <p>
          Gönüllü bilgileri, gönüllülükten ayrılana kadar saklanır. Site veya uygulamadaki "Gönüllülükten ayrıl"
          düğmesi ad, telefon, konum, bildirim kimliği, sertifika ve çağrı yanıtlarınızı hemen ve kalıcı olarak siler.
          Cihazınıza erişiminiz yoksa silme talebi için{' '}
          <a href="/veri-silme" className="font-semibold text-[var(--accent-red)] hover:underline">veri silme sayfasına</a>{' '}
          bakın.
        </p>
        <p>
          Cihazınızda tutulan tercihler (dil, tema, gönüllü kayıt anahtarı) uygulama verilerini temizleyerek veya
          uygulamayı kaldırarak silinebilir.
        </p>
      </Section>

      <Section title="8. Güvenlik">
        <p>
          Veriler şifreli bağlantı (HTTPS) üzerinden iletilir. Gönüllü bilgileri ve sertifikalar herkese kapalı
          tutulur; yalnızca sunucu ve yetkili yönetici erişebilir.
        </p>
      </Section>

      <Section title="9. Kurs merkezi başvuruları">
        <p>
          İlk yardım eğitim merkezleri listeye eklenmek için başvurduğunda merkez adı, telefon ve e-posta adresi
          başvurunun değerlendirilmesi ve merkezin sayfada gösterilmesi için işlenir.
        </p>
      </Section>

      <Section title="10. Çocuklar">
        <p>
          Hizmet belirli bir yaş grubuna yönelik değildir ve çocuklardan bilerek kişisel bilgi toplamaz. Gönüllü
          kaydı, acil durumlarda yardıma gidebilecek yetişkinler için tasarlanmıştır.
        </p>
      </Section>

      <Section title="11. Değişiklikler ve iletişim">
        <p>
          Bu politika değiştiğinde güncel hali bu sayfada yayımlanır. Sorularınız ve kişisel verilerinize ilişkin
          talepleriniz için: {mail}
        </p>
      </Section>
    </LegalPage>
  );
}
