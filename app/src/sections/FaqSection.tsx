import { t } from '@/i18n';
import { ChevronDown } from 'lucide-react';
import { FAQ } from '@/data/faq';

export function FaqSection() {
  return (
    <section id="sss" className="py-14 sm:py-20" aria-labelledby="sss-baslik">
      <div className="mx-auto max-w-[900px] px-4 sm:px-6">
        <h2 id="sss-baslik" className="text-2xl sm:text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
          {t("Sık sorulan sorular")}
        </h2>
        <div className="mt-6 grid gap-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 open:shadow-[var(--shadow-card)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[var(--text-primary)]">
                <h3 className="text-base">{t(q)}</h3>
                <ChevronDown className="h-5 w-5 flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">{t(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
