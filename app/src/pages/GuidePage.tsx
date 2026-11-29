import { t } from '@/i18n';
import { useEffect } from 'react';
import { Phone, Clock3, ChevronRight, HeartPulse, Lightbulb, BookOpen } from 'lucide-react';
import { HeaderBar } from '@/sections/HeaderBar';
import { GUIDES, guideBySlug } from '@/data/guides';
import { GuideArt } from '@/components/GuideArt';

/** /rehber (liste) ve /rehber/:slug (adım adım resimli rehber) */
export default function GuidePage({ slug }: { slug?: string }) {
  const g = slug ? guideBySlug(slug) : undefined;

  useEffect(() => {
    document.title = g ? `${g.seoTitle} | En Yakın OED` : 'İlk Yardım Rehberleri | En Yakın OED';
    window.scrollTo(0, 0);
  }, [g]);

  const others = GUIDES.filter((x) => x.slug !== g?.slug);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <main className="mx-auto max-w-[860px] px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-28">
        <nav className="text-sm text-[var(--text-muted)]" aria-label={t("Konum")}>
          <a href="/" className="hover:underline">{t("Ana Sayfa")}</a>
          <span className="mx-1.5">/</span>
          {g ? <a href="/rehber" className="hover:underline">{t("İlk yardım rehberleri")}</a> : <span>{t("İlk yardım rehberleri")}</span>}
        </nav>

        {slug && !g ? (
          <div className="mt-6">
            <h1 className="text-3xl font-extrabold">{t("Bu rehber bulunamadı")}</h1>
            <a href="/rehber" className="mt-4 inline-block font-semibold text-[var(--accent-red)]">{t("Tüm rehberler")}</a>
          </div>
        ) : g ? (
          <article>
            <p className="mt-5 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("İlk yardım rehberi")}</p>
            <h1 className="mt-2 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">{g.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <Clock3 className="h-4 w-4" /> {t("{m} dakikada okunur", { m: g.minutes })} · {t("{n} adım", { n: g.steps.length })}
            </p>
            <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">{g.intro}</p>

            <a href="tel:112" className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-red)] px-5 py-4 text-lg font-extrabold text-white sm:inline-flex">
              <Phone className="h-5 w-5" /> {t("Şu an acil bir durum varsa önce 112'yi ara")}
            </a>

            <ol className="mt-8 grid gap-5">
              {g.steps.map((s, i) => (
                <li key={i} className="grid gap-4 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:grid-cols-[240px_1fr] sm:p-5">
                  <GuideArt art={s.art} label={s.title} />
                  <div>
                    <p className="flex items-center gap-3">
                      <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-[var(--accent-red)] font-extrabold text-white">{i + 1}</span>
                      <span className="text-lg font-extrabold leading-snug">{s.title}</span>
                    </p>
                    <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <section className="mt-8 rounded-[22px] bg-[var(--accent-amber-light)] p-5">
              <h2 className="flex items-center gap-2 text-lg font-extrabold"><Lightbulb className="h-5 w-5 text-[var(--accent-amber)]" /> {t("Bilmen gerekenler")}</h2>
              <ul className="mt-3 grid gap-2 text-[var(--text-secondary)]">
                {g.tips.map((tip) => <li key={tip} className="flex gap-2"><span className="text-[var(--accent-amber)]">•</span> {tip}</li>)}
              </ul>
            </section>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/#acil" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 font-bold text-[var(--bg-primary)]">
                <HeartPulse className="h-5 w-5" /> {t("Sesli kalp masajı rehberini aç")}
              </a>
              <a href="/ilk-yardim-testi" className="inline-flex min-h-12 items-center gap-2 rounded-xl px-5 font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
                {t("Bilgini test et")}
              </a>
            </div>

            <p className="mt-6 text-xs text-[var(--text-muted)]">
              {t("Bu rehber bilgilendirme amaçlıdır ve ilk yardım eğitiminin yerini tutmaz. İçerik Avrupa Resüsitasyon Konseyi temel yaşam desteği önerilerine göre hazırlanmıştır. Acil durumda 112 operatörünün talimatlarına uyun.")}{' '}
              <a href="/ilk-yardim-kurslari" className="underline">{t("Sertifikalı ilk yardım kursu bul")}</a>
            </p>
          </article>
        ) : (
          <>
            <h1 className="mt-5 text-[2rem] sm:text-[2.6rem] font-extrabold leading-tight tracking-[-0.02em]">{t("İlk yardım rehberleri")}</h1>
            <p className="mt-3 text-lg text-[var(--text-secondary)]">{t("Acil anda ne yapacağını önceden öğren. Her rehber resimli ve adım adım; internet olmasa da açılır.")}</p>
          </>
        )}

        <section className="mt-10">
          {g && <h2 className="text-xl font-extrabold">{t("Diğer rehberler")}</h2>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {(g ? others : GUIDES).map((x) => (
              <li key={x.slug}>
                <a href={`/rehber/${x.slug}`} className="flex h-full items-center gap-4 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 hover:border-[var(--accent-red)]">
                  <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-[var(--accent-red-light)] text-[var(--accent-red)]"><BookOpen className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{x.title}</span>
                    <span className="block text-sm text-[var(--text-muted)]">{t("{n} adım", { n: x.steps.length })} · {t("{m} dk", { m: x.minutes })}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 text-[var(--text-muted)]" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
