import { t } from '@/i18n';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cityGroups } from '@/lib/cities';

type ModalType = 'privacy' | 'terms' | null;

const privacyContent = [
  {
    title: '1. Konum',
    text: "En yakın OED'yi bulmak için konumunuz yalnızca tarayıcınızda kullanılır ve kaydedilmez. Gönüllü olarak kayıt olduysanız, yakındaki acil durumlarda size haber verebilmek için site açıkken yaklaşık konumunuz sunucumuzda tutulur.",
  },
  {
    title: '2. Gönüllü bilgileri',
    text: 'Gönüllülerin adı, telefonu ve bildirim kimliği herkese açık değildir; yalnızca en yakın gönüllüleri belirlemek için sunucuda kullanılır ve üçüncü kişilerle paylaşılmaz. "Gönüllülükten ayrıl" ile istediğiniz an ayrılabilirsiniz.',
  },
  {
    title: '3. Tarayıcı depolama',
    text: 'Tema ve dil tercihiniz ile (gönüllüyseniz) cihaz kaydınız tarayıcınızın yerel depolamasında tutulur.',
  },
  {
    title: '4. Ayrıntılar',
    text: 'Tüm ayrıntılar için Gizlilik Politikası sayfasına bakın.',
  },
];

const termsContent = [
  {
    title: '1. Hizmet Kapsamı',
    text: "En Yakın OED, Türkiye genelindeki otomatik eksternal defibrilatörlerin (OED) konumlarını gösteren ve ilk yardım bilen gönüllüleri acil durumlarda haberdar eden bir bilgi platformudur. Profesyonel tıbbi hizmetin yerini tutmaz. Acil durumlarda önce 112'yi arayın.",
  },
  {
    title: '2. Veri Kaynakları',
    text: 'Konumlar ekibimizin doğruladığı listeden, OpenStreetMap katkıcılarından ve kullanıcıların gönderip yönetim panelinde onaylanan bildirimlerden gelir.',
  },
  {
    title: '3. Sorumluluk Reddi',
    text: "Cihazların anlık durumu (kullanımda, arızalı, kaldırılmış) takip edilmez. Bilgilerin kullanımından doğabilecek zararlardan En Yakın OED sorumlu tutulamaz. Gönüllüler 112'nin yerini tutmaz.",
  },
  {
    title: '4. Kötüye Kullanım',
    text: 'Asılsız acil çağrı yapmak ve sahte OED bildirmek yasaktır; çağrılar kötüye kullanımı önlemek için kayıt altına alınır.',
  },
  {
    title: '5. Değişiklikler',
    text: 'Bu koşullar zaman zaman güncellenebilir. Değişiklikler sitede yayınlandığı tarihten itibaren geçerlidir.',
  },
];

function LegalModal({
  type,
  onClose,
}: {
  type: ModalType;
  onClose: () => void;
}) {
  if (!type) return null;

  const isPrivacy = type === 'privacy';
  const title = isPrivacy
    ? 'Gizlilik Politikası'
    : 'Kullanım Koşulları';

  const content = isPrivacy
    ? privacyContent
    : termsContent;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{
          scale: 0.9,
          opacity: 0,
          y: 20,
        }}
        animate={{
          scale: 1,
          opacity: 1,
          y: 0,
        }}
        exit={{
          scale: 0.9,
          opacity: 0,
          y: 20,
        }}
        transition={{
          duration: 0.3,
          ease: [
            0.22,
            1,
            0.36,
            1,
          ] as [
            number,
            number,
            number,
            number
          ],
        }}
        className="bg-[var(--bg-card)] rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] flex-shrink-0">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {title}
          </h3>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--border-subtle)] transition-colors"
          >
            <X className="w-5 h-5 text-[var(--text-muted)]" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar space-y-5">
          {content.map((section, i) => (
            <div key={i}>
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">
                {section.title}
              </h4>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {section.text}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Footer() {
  const [modal, setModal] =
    useState<ModalType>(null);

  return (
    <>
      <footer className="py-6 bg-[var(--bg-card)] border-t border-[var(--border-subtle)]">
        <nav aria-label={t("OED noktaları")} className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-4 mb-4 border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)] text-center sm:text-left leading-6">
          <a href="/rehber" className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{t("İlk yardım rehberleri")}</a>
          {' · '}<a href="/ilk-yardim-testi" className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{t("İlk yardım testi")}</a>
          {' · '}<a href="/basin" className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{t("Basın kiti")}</a>
          <br />
          <span className="font-semibold text-[var(--text-secondary)]">{t("OED noktaları")}:</span>{' '}
          {cityGroups().map((g, i) => (
            <span key={g.slug}>
              {i > 0 && ' · '}
              <a href={`/oed-noktalari/${g.slug}`} className="hover:text-[var(--text-primary)]">{g.name}</a>
            </span>
          ))}
        </nav>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">

          <p className="text-xs text-[var(--text-muted)] text-center sm:text-left">
            &copy; 2026 En Yakın OED — {t('Hayat kurtarmak için geliştirildi')}
          </p>

          <div className="flex items-center gap-4">
            <button
              onClick={() => { window.location.href = '/gizlilik-politikasi'; }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              {t('Gizlilik Politikası')}
            </button>

            <span className="text-xs text-[var(--text-muted)]">
              ·
            </span>

            <a
              href="/veri-silme"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              {t('Verilerimi sil')}
            </a>

            <span className="text-xs text-[var(--text-muted)]">
              ·
            </span>

            <a
              href="https://www.instagram.com/basoftworks/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
              Instagram
            </a>

            <span className="text-xs text-[var(--text-muted)]">
              ·
            </span>

            <button
              onClick={() => setModal('terms')}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              {t('Kullanım Koşulları')}
            </button>
          </div>

        </div>
      </footer>

      <AnimatePresence>
        {modal && (
          <LegalModal
            type={modal}
            onClose={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}