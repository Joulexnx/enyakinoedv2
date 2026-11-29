import { HeaderBar } from '@/sections/HeaderBar';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-12">
        <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">
          Yasal
        </p>

        <h1 className="mb-3 text-[2.1rem] sm:text-5xl font-extrabold tracking-[-0.02em] leading-[1.08] text-[var(--text-primary)]">
          Gizlilik Politikası
        </h1>

        <p className="mb-10 text-sm text-[var(--text-muted)]">
          Son güncelleme: 1 Ekim 2026
        </p>

        <div className="space-y-4 leading-7 text-[var(--text-secondary)]">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              1. Genel
            </h2>
            <p>
              En Yakın OED, kullanıcıların kendilerine en yakın Otomatik
              Eksternal Defibrilatör (OED) cihazlarını bulmasına yardımcı olmak
              amacıyla geliştirilmiştir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              2. Toplanan ve İşlenen Bilgiler
            </h2>
            <p>
              Uygulama, OED cihazlarına olan mesafeyi hesaplayabilmek amacıyla
              cihazın konum bilgisini kullanır.
            </p>
            <p className="mt-3">
              Konum bilgisi yalnızca OED cihazlarının kullanıcıya olan
              mesafesini hesaplamak amacıyla kullanılır. Mevcut uygulama
              işleyişine göre konum bilgisi sunucularımıza kaydedilmez ve
              üçüncü taraflarla paylaşılmaz.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              3. Konum Verileri
            </h2>
            <p>
              En Yakın OED, kullanıcının cihaz konumunu yakındaki OED
              cihazlarını belirlemek ve mesafe hesaplamak amacıyla kullanır.
              Konum verisi uygulamanın mevcut işleyişi kapsamında cihaz
              üzerinde işlenir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              Gönüllü İlk Yardım Ağı
            </h2>
            <p>
              Gönüllü olarak kayıt olan kullanıcıların adı, telefon numarası,
              bildirim abonelik kimliği ve site açıkken güncellenen yaklaşık
              konumu, yalnızca yakınlarındaki acil durumlarda kendilerine
              bildirim gönderebilmek amacıyla işlenir. Bu bilgiler
              herkese açık değildir; yalnızca sunucu tarafından, en yakın
              gönüllüleri belirlemek için kullanılır ve üçüncü kişilerle
              paylaşılmaz.
            </p>
            <p className="mt-3">
              Acil çağrılar, kötüye kullanımı önlemek amacıyla çağrının konumu,
              zamanı ve IP adresinden türetilmiş geri döndürülemez bir özetle
              kayıt altına alınır. Gönüllüler sitedeki "Gönüllülükten ayrıl"
              butonuyla istedikleri an ayrılabilir veya verilerinin silinmesi
              için iletişim adresine yazabilir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              4. Çerezler ve Yerel Depolama
            </h2>
            <p>
              Uygulama, bazı kullanıcı tercihlerini ve uygulama ayarlarını
              cihazın yerel depolama alanında (localStorage) saklayabilir.
              Bu bilgiler kullanıcının cihazında tutulur.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              5. Verilerin Paylaşılması
            </h2>
            <p>
              En Yakın OED, kullanıcı konum bilgisini reklam, pazarlama veya
              veri satışı amacıyla üçüncü taraflarla paylaşmaz.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              6. Veri Saklama ve Silme
            </h2>
            <p>
              Konum bilgisi sunucularımızda saklanmadığından, sunucularımızda
              konum verisine ilişkin kullanıcı kaydı tutulmaz.
            </p>
            <p className="mt-3">
              Cihaz üzerinde yerel olarak tutulan uygulama tercihleri,
              uygulama verilerinin cihaz ayarlarından temizlenmesi veya
              uygulamanın kaldırılmasıyla silinebilir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              7. Güvenlik
            </h2>
            <p>
              Kullanıcı verilerinin korunması amacıyla uygun teknik ve idari
              güvenlik önlemlerinin uygulanması hedeflenmektedir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              8. Çocukların Gizliliği
            </h2>
            <p>
              En Yakın OED belirli bir yaş grubuna yönelik olarak
              tasarlanmamıştır. Uygulama, çocuklardan bilerek kişisel bilgi
              toplamak amacıyla geliştirilmemiştir.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              9. Politika Değişiklikleri
            </h2>
            <p>
              Bu gizlilik politikası, uygulamanın özelliklerinde veya veri
              işleme yöntemlerinde meydana gelebilecek değişikliklere bağlı
              olarak güncellenebilir. Güncel politika bu sayfada yayımlanır.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-[var(--text-primary)]">
              10. İletişim
            </h2>
            <p>
              Gizlilik politikası veya kişisel verilerin işlenmesi hakkında
              sorularınız için aşağıdaki e-posta adresinden bizimle
              iletişime geçebilirsiniz:
            </p>

            <p className="mt-3">
              <a
                href="mailto:alperoyanik@gmail.com"
                className="font-semibold text-[var(--accent-red)] hover:underline"
              >
                alperoyanik@gmail.com
              </a>
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--text-muted)]">
          © 2026 En Yakın OED — Hayat kurtarmak için geliştirildi
        </div>
      </div>
    </div>
  );
}