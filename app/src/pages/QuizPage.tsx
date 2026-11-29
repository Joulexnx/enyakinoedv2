import { t } from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { Check, X, Share2, RotateCcw, BookOpen, GraduationCap, Download } from 'lucide-react';
import { HeaderBar } from '@/sections/HeaderBar';

import { pickQuiz, QUESTION_BANK, type QuizQuestion } from '@/data/quizBank';

const LAST_KEY = 'quiz_last_set';
/** Bir önceki çözülen setin soruları (tekrar gelmesin diye) */
function lastSet(): string[] {
  try {
    return JSON.parse(localStorage.getItem(LAST_KEY) || '[]');
  } catch {
    return [];
  }
}
function newQuiz(): QuizQuestion[] {
  const set = pickQuiz(10, lastSet());
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(set.map((x) => x.q)));
  } catch {
    /* gizli sekme */
  }
  return set;
}

function tier(score: number) {
  if (score === 10) return { title: 'Hayat kurtarıcı', text: 'Tüm soruları doğru bildin. Şimdi gönüllü olup bu bilgiyi sahada kullanabilirsin.' };
  if (score >= 7) return { title: 'Hazırlıklı', text: 'Temelleri biliyorsun. Kaçırdığın konulara rehberlerden bir göz at.' };
  if (score >= 4) return { title: 'Yolun yarısı', text: 'İyi bir başlangıç. Rehberleri okuyup testi tekrar çöz.' };
  return { title: 'Öğrenme zamanı', text: 'Herkes bir yerden başlar. Rehberler 2 dakikada okunur; bir ilk yardım kursu da büyük fark yaratır.' };
}

/** Paylaşılabilir sonuç kartı (1080×1350 PNG) */
async function drawCard(score: number): Promise<Blob> {
  await document.fonts?.ready;
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1350;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(540, 0, 100, 540, 300, 1300);
  g.addColorStop(0, '#FF4459');
  g.addColorStop(0.45, '#D7263D');
  g.addColorStop(1, '#5E0B17');
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = '800 44px Inter, system-ui, sans-serif';
  x.fillText('En Yakın OED · İlk Yardım Testi', 540, 150);
  x.font = '900 300px Inter, system-ui, sans-serif';
  x.fillText(`${score}/10`, 540, 560);
  const tr = tier(score);
  x.font = '900 92px Inter, system-ui, sans-serif';
  x.fillText(tr.title, 540, 720);
  x.font = '600 44px Inter, system-ui, sans-serif';
  x.globalAlpha = 0.92;
  x.fillText('Sen olsan ne yapardın?', 540, 860);
  x.fillText('10 soruda kendini test et:', 540, 920);
  x.globalAlpha = 1;
  // adres hapı
  x.fillStyle = '#fff';
  const w = 640, h = 110, px = 540 - w / 2, py = 990;
  x.beginPath();
  x.roundRect(px, py, w, h, 55);
  x.fill();
  x.fillStyle = '#D7263D';
  x.font = '900 52px Inter, system-ui, sans-serif';
  x.fillText('enyakinoed.com.tr', 540, py + 72);
  x.fillStyle = '#fff';
  x.font = '700 38px Inter, system-ui, sans-serif';
  x.fillText("Acil durumda önce 112", 540, 1230);
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Kart oluşturulamadı'))), 'image/png'));
}

export default function QuizPage() {
  const [quiz, setQuiz] = useState<QuizQuestion[]>(newQuiz);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [shareMsg, setShareMsg] = useState('');
  const done = answers.length === quiz.length;
  const score = useMemo(() => answers.filter(Boolean).length, [answers]);
  const q = quiz[i];

  useEffect(() => {
    document.title = 'İlk Yardım Testi: Acil Durumda Ne Yapardın? | En Yakın OED';
  }, []);

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
  };
  const next = () => {
    setAnswers((a) => [...a, picked === q.answer]);
    setPicked(null);
    setI((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const restart = () => {
    setQuiz(newQuiz());
    setI(0);
    setPicked(null);
    setAnswers([]);
    setShareMsg('');
  };

  const share = async () => {
    setShareMsg('');
    try {
      const blob = await drawCard(score);
      const file = new File([blob], 'ilk-yardim-testi.png', { type: 'image/png' });
      const text = `İlk yardım testinde ${score}/10 yaptım. Sen olsan ne yapardın? https://www.enyakinoed.com.tr/ilk-yardim-testi`;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ilk-yardim-testi.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setShareMsg(t("Sonuç kartın indirildi; Instagram ya da WhatsApp'ta paylaşabilirsin."));
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setShareMsg(t("Kart oluşturulamadı."));
    }
  };

  const tr = tier(score);
  const wrong = quiz.filter((_, k) => answers[k] === false);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <HeaderBar />
      <main className="mx-auto max-w-[720px] px-4 sm:px-6 pt-[104px] sm:pt-[120px] pb-28">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent-red)]">{t("İlk yardım testi")}</p>
        <h1 className="mt-2 text-[2rem] sm:text-[2.4rem] font-extrabold leading-tight tracking-[-0.02em]">{t("Acil durumda ne yapardın?")}</h1>
        {!done && i === 0 && picked === null && (
          <p className="mt-2 text-[var(--text-muted)]">{t("{n} soruluk havuzdan her seferinde farklı 10 soru gelir.", { n: QUESTION_BANK.length })}</p>
        )}

        {!done ? (
          <>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-sunken)]">
                <div className="h-full rounded-full bg-[var(--accent-red)] transition-all" style={{ width: `${(i / quiz.length) * 100}%` }} />
              </div>
              <span className="text-sm font-bold tabular-nums text-[var(--text-muted)]">{i + 1}/{quiz.length}</span>
            </div>

            <h2 className="mt-6 text-xl font-extrabold leading-snug">{q.q}</h2>
            <div className="mt-4 grid gap-2.5">
              {q.options.map((o, k) => {
                const isRight = picked !== null && k === q.answer;
                const isWrong = picked === k && k !== q.answer;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => choose(k)}
                    disabled={picked !== null}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition-colors ${
                      isRight ? 'border-[var(--accent-green)] bg-[var(--accent-green-light)]' : isWrong ? 'border-[var(--accent-red)] bg-[var(--accent-red-light)]' : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--text-muted)]'
                    }`}
                  >
                    {o}
                    {isRight && <Check className="h-5 w-5 flex-shrink-0 text-[var(--accent-green)]" />}
                    {isWrong && <X className="h-5 w-5 flex-shrink-0 text-[var(--accent-red)]" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="mt-4 rounded-2xl bg-[var(--bg-sunken)] p-4" aria-live="polite">
                <p className="font-extrabold">{picked === q.answer ? t("Doğru!") : t("Doğru cevap bu değildi.")}</p>
                <p className="mt-1 text-[var(--text-secondary)]">{q.why}</p>
                <button type="button" onClick={next} className="mt-4 min-h-12 w-full rounded-xl bg-[var(--accent-red)] px-5 font-bold text-white sm:w-auto">
                  {i + 1 === quiz.length ? t("Sonucu gör") : t("Sonraki soru")}
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="mt-6">
            <div className="rounded-[26px] bg-[radial-gradient(120%_90%_at_50%_0%,#FF4459_0%,#D7263D_45%,#5E0B17_100%)] p-8 text-center text-white">
              <p className="text-sm font-bold uppercase tracking-[0.12em] opacity-90">{t("Sonucun")}</p>
              <p className="mt-2 text-7xl font-black tabular-nums">{score}/10</p>
              <p className="mt-2 text-3xl font-black">{tr.title}</p>
              <p className="mx-auto mt-3 max-w-[30em] opacity-95">{tr.text}</p>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button type="button" onClick={share} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent-red)] px-5 font-bold text-white">
                {typeof navigator.share === 'function' ? <Share2 className="h-5 w-5" /> : <Download className="h-5 w-5" />} {t("Sonuç kartını paylaş")}
              </button>
              <button type="button" onClick={restart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
                <RotateCcw className="h-5 w-5" /> {t("Yeni sorularla tekrar çöz")}
              </button>
            </div>
            {shareMsg && <p className="mt-2 text-sm text-[var(--text-muted)]">{shareMsg}</p>}

            {wrong.length > 0 && (
              <div className="mt-6">
                <h2 className="text-lg font-extrabold">{t("Kaçırdıkların")}</h2>
                <ul className="mt-3 grid gap-2.5">
                  {wrong.map((w) => (
                    <li key={w.q} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                      <p className="font-bold">{w.q}</p>
                      <p className="mt-1 text-sm text-[var(--accent-green)]">✓ {w.options[w.answer]}</p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">{w.why}</p>
                      {w.guide && <a href={`/rehber/${w.guide}`} className="mt-2 inline-block text-sm font-semibold text-[var(--accent-red)]">{t("Rehberi oku →")}</a>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              <a href="/rehber" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
                <BookOpen className="h-5 w-5" /> {t("İlk yardım rehberleri")}
              </a>
              <a href="/ilk-yardim-kurslari" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold ring-[1.5px] ring-inset ring-[var(--border-subtle)]">
                <GraduationCap className="h-5 w-5" /> {t("Sertifikalı kurs bul")}
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
