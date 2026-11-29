import { t } from '@/i18n';
import { ClipboardCheck, BookHeart, ChevronRight } from 'lucide-react';
import { GUIDES } from '@/data/guides';

/** Ana sayfa: ilk yardım testi ve rehberlere giriş */
export function LearnSection() {
  return (
    <section id="ogren" className="scroll-mt-20 py-12 sm:py-16 px-4 sm:px-6" aria-labelledby="ogren-baslik">
      <div className="max-w-[1200px] mx-auto">
        <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("Öğren, hazır ol")}</p>
        <h2 id="ogren-baslik" className="text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
          {t("Acil anda ne yapacağını önceden bil")}
        </h2>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.3fr]">
          <a
            href="/ilk-yardim-testi"
            className="group flex flex-col justify-between gap-6 rounded-[22px] bg-[radial-gradient(120%_100%_at_0%_0%,#FF4459_0%,#D7263D_50%,#7A0F1E_100%)] p-6 sm:p-8 text-white shadow-[0_16px_40px_-12px_rgba(215,38,61,0.5)]"
          >
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><ClipboardCheck className="h-6 w-6" /></span>
              <p className="mt-4 text-2xl font-extrabold leading-tight">{t("İlk yardım testi")}</p>
              <p className="mt-2 text-white/90">{t("Biri yere yığılsa ne yapardın? 10 soruda kendini dene, cevapları açıklamalarıyla öğren, sonuç kartını paylaş.")}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 font-extrabold text-[#B3132A]">
              {t("Teste başla")} <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>

          <div className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--accent-red-light)] text-[var(--accent-red)]"><BookHeart className="h-6 w-6" /></span>
              <div>
                <p className="text-xl font-extrabold text-[var(--text-primary)]">{t("İlk yardım rehberleri")}</p>
                <p className="text-sm text-[var(--text-muted)]">{t("Resimli, adım adım; internet olmasa da açılır")}</p>
              </div>
            </div>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {GUIDES.map((g) => (
                <li key={g.slug}>
                  <a href={`/rehber/${g.slug}`} className="flex h-full items-center justify-between gap-3 rounded-xl bg-[var(--bg-sunken)] px-4 py-3 font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-red-light)]">
                    <span>{g.title.replace(/ \(otomatik eksternal defibrilatör\)/, '')}</span>
                    <ChevronRight className="h-4 w-4 flex-shrink-0 text-[var(--text-muted)]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
