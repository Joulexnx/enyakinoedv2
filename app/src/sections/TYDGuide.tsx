import { t } from '@/i18n';
import { Play } from 'lucide-react';

const tydSteps = [
  {
    step: 1,
    title: t("Çevre Güvenliği"),
    description: t("Önce kendi güvenliğinizi ve olay yerinin güvenliğini sağlayın. Elektrik, yangın veya trafik gibi tehlikeler varsa önce bunları ortadan kaldırın. Güvenli bir alan oluşturun."),
    duration: null,
    color: 'bg-[var(--accent-amber-light)] text-[var(--accent-amber)]',
  },
  {
    step: 2,
    title: t("Bilinç Kontrolü"),
    description: t("Hastanın omzunu hafifçe sarsın ve seslenin: \"İyi misiniz?\" Herhangi bir yanıt yoksa bilinç kapalıdır. Eğer hastada bilinç yoksa hemen 112'yi arayın."),
    duration: null,
    color: 'bg-[var(--accent-amber-light)] text-[var(--accent-amber)]',
  },
  {
    step: 3,
    title: t("112 Ara + OED Getir"),
    description: t("Hemen 112'yi arayın ve yardım isteyin. Etrafınızda birini OED (Otomatik Eksternal Defibrilatör) getirmesi için gönderin. Kamu alanlarında OED kutuları duvarlarda kırmızı kutular halindedir. Sağlık Bakanlığı tarafından yerleştirilen OED'ler kapak açıldığında alarm çalarak çevredekileri uyarır."),
    duration: null,
    color: 'bg-[var(--accent-red-light)] text-[var(--accent-red)]',
  },
  {
    step: 4,
    title: t("Ağız İçi Kontrolü"),
    description: t("Hastanın başını geriye atın (çene kaldırma). Ağız içinde yabancı cisim varsa parmakla temizleyin. Dilin geride kalmasını önleyin. Solunum yolunu açın."),
    duration: null,
    color: 'bg-[var(--accent-amber-light)] text-[var(--accent-amber)]',
  },
  {
    step: 5,
    title: t("Solunum Kontrolü"),
    description: t("Kulağınızı hastanın ağzına yaklaştırın. 10 saniye içinde normal solunum olup olmadığını kontrol edin. Göğüs hareketini gözlemleyin. Solunum yoksa hemen temel yaşam desteğine başlayın."),
    duration: t("10 saniye"),
    color: 'bg-[var(--accent-blue-light)] text-[var(--accent-blue)]',
  },
  {
    step: 6,
    title: t("30 Kalp Masajı (Bası)"),
    description: t("Göğüs kemiğinin ortasına iki elin avuç içini üst üste koyun. Kollar düz, vücudun ağırlığını kullanarak göğüs duvarını 5-6 cm derinlikte bastırın. Ritim: Dakikada 100-120 bası. Göğüs tamamen geri sıçramalıdır."),
    duration: t("30 bası"),
    color: 'bg-[var(--accent-green-light)] text-[var(--accent-green)]',
  },
  {
    step: 7,
    title: t("2 Nefes (Soluk)"),
    description: t("Hastanın burnunu kapatıp ağzını tamamen kaplayarak 1 saniyede 2 nefes verin. Her nefeste göğüs hafifçe kalkmalıdır. Nefes veremiyorsanız masaja devam edin."),
    duration: t("2 nefes"),
    color: 'bg-[var(--accent-green-light)] text-[var(--accent-green)]',
  },
  {
    step: 8,
    title: t("OED Bağla"),
    description: t("OED geldiyse cihazı açın, sesli yönergeleri izleyin. Pedleri göğüse yapıştırın ve cihazın şok yapmasını bekleyin. Şok uygulandıktan hemen sonra CPR'ye (30 bası + 2 nefes) devam edin. Profesyonel yardım gelene kadar durmayın!"),
    duration: null,
    color: 'bg-[var(--accent-red-light)] text-[var(--accent-red)]',
  },
];

interface TYDGuideProps {
  onOpenEmergency: () => void;
}

export function TYDGuide({ onOpenEmergency }: TYDGuideProps) {
  return (
    <section id="tyd" className="scroll-mt-20 py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">
              {t("Temel Yaşam Desteği (TYD)")}
            </p>
            <h2 className="text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
              {t("Biri yere yığıldığında: 8 adım")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenEmergency}
            className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 font-semibold text-[var(--bg-primary)] hover:opacity-90"
          >
            <Play className="h-4 w-4" /> {t("Masaj ritim sayacını aç")}
          </button>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {tydSteps.map((item) => (
            <li
              key={item.step}
              className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 pl-[68px]"
            >
              <span
                className={`absolute left-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${item.color}`}
                aria-hidden="true"
              >
                {item.step}
              </span>
              <h3 className="text-[1.02rem] font-bold leading-snug text-[var(--text-primary)]">
                <span className="sr-only">{t('{n}. adım: ', { n: item.step })}</span>
                {item.title}
              </h3>
              {item.duration && (
                <span className="mt-1.5 inline-block rounded-full bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {item.duration}
                </span>
              )}
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{item.description}</p>
            </li>
          ))}
        </ol>

        <p className="mt-4 rounded-2xl bg-[var(--accent-red-light)] px-5 py-4 text-sm font-semibold text-[var(--accent-red-text)]">
          {t("Unutmayın: 30 bası + 2 nefes döngüsünü profesyonel yardım gelene kadar sürdürün. Nefes vermekten çekiniyorsanız yalnızca kalp masajı yapmak da hayat kurtarır.")}
        </p>
      </div>
    </section>
  );
}
