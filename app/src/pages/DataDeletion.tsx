import { CONTACT_EMAIL, LegalPage, Section } from '@/pages/PrivacyPolicy';

// Google Play "hesap ve veri silme" şartı için herkese açık sayfa: /veri-silme
export default function DataDeletion() {
  const subject = encodeURIComponent('Gönüllü verilerimin silinmesi');
  return (
    <LegalPage title="Verilerimi Sil" updated="2 Aralık 2026">
      <Section title="Kimin verisi tutuluyor?">
        <p>
          En Yakın OED'de hesap yoktur. Kişisel bilgi yalnızca <strong>gönüllü ilk yardım ağına</strong> kayıt
          olduysanız tutulur: ad soyad, telefon, yaklaşık konum, bildirim kimliği, varsa yüklediğiniz sertifika ve acil
          çağrılara verdiğiniz yanıtlar. Gönüllü değilseniz sunucuda size ait kişisel bilgi yoktur.
        </p>
      </Section>

      <Section title="1. Yol: Hemen kendiniz silin">
        <p>
          Kayıt olduğunuz cihazda En Yakın OED uygulamasını veya enyakinoed.com.tr sitesini açın, "Gönüllü ağı"
          bölümünde <strong>Gönüllülükten ayrıl</strong> düğmesine basın ve onaylayın.
        </p>
        <p>
          Yukarıda sayılan bilgilerin tamamı o anda kalıcı olarak silinir ve artık bildirim almazsınız. Bu işlem geri
          alınamaz; tekrar gönüllü olmak isterseniz yeniden kayıt olabilirsiniz.
        </p>
      </Section>

      <Section title="2. Yol: E-postayla talep edin">
        <p>
          Kayıt olduğunuz cihaza artık erişemiyorsanız (telefon değişti, uygulama silindi gibi){' '}
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}
            className="font-semibold text-[var(--accent-red)] hover:underline"
          >
            {CONTACT_EMAIL}
          </a>{' '}
          adresine kayıtta kullandığınız <strong>ad soyad ve telefon numarasını</strong> yazın. Kimliğinizi
          doğrulamak için o numaradan size ulaşabiliriz. Kaydınız en geç 30 gün içinde kalıcı olarak silinir ve size
          bilgi verilir.
        </p>
      </Section>

      <Section title="Silinmeyen kayıtlar">
        <ul>
          <li>
            Acil çağrı kayıtları (çağrının konumu ve zamanı): sizinle eşleşen bir bilgi içermez; kötüye kullanımı
            önlemek ve istatistik için tutulur.
          </li>
          <li>Haritaya eklenmiş OED noktaları: herkese açık yer bilgisidir, kişisel bilgi içermez.</li>
          <li>
            Kötüye kullanımı önleme kayıtları: IP adresinden türetilmiş geri döndürülemez özettir, kişiyle
            eşleştirilemez.
          </li>
        </ul>
      </Section>

      <Section title="Daha fazla bilgi">
        <p>
          Hangi bilgilerin neden işlendiği{' '}
          <a href="/gizlilik-politikasi" className="font-semibold text-[var(--accent-red)] hover:underline">
            gizlilik politikasında
          </a>{' '}
          anlatılır.
        </p>
      </Section>
    </LegalPage>
  );
}
