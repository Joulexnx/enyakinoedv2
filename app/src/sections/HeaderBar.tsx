import { t, lang, setLang, LANGS, type Lang } from '@/i18n';
import { useState, useEffect } from 'react';
import {
  Phone,
  Moon,
  Sun,
  Menu,
  X,
  Home,
  Map,
  Activity,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  ChevronRight,
  ClipboardCheck,
  Newspaper,
  BookHeart,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/hooks/useTheme';

export function HeaderBar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const goTo = (path: string) => {
    closeMenu();
    window.location.href = path;
  };

  const scrollToSection = (id: string) => {
    closeMenu();

    setTimeout(() => {
      const section = document.getElementById(id);

      if (!section) {
        return;
      }

      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 50);
  };

  return (
    <>
      {/* HEADER */}
      <motion.header
        initial={{
          y: -72,
          opacity: 0,
        }}
        animate={{
          y: 0,
          opacity: 1,
        }}
        transition={{
          duration: 0.5,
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
        className={`fixed top-0 left-0 right-0 z-[60] h-[72px] flex items-center transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--bg-primary)]/90 backdrop-blur-xl border-b border-[var(--border-subtle)]'
            : 'bg-[var(--bg-primary)]/85 backdrop-blur-md border-b border-[var(--border-subtle)]'
        }`}
      >
        <div className="max-w-[1240px] mx-auto w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">

          {/* LOGO */}
          <button
            type="button"
            onClick={() => goTo('/')}
            className="flex items-center gap-3 group"
            aria-label={t("En Yakın OED ana sayfa")}
          >
            <img src="/icon.svg" alt="" width="40" height="40" className="w-10 h-10 flex-shrink-0 rounded-[12px]" />

            <div className="flex flex-col items-start leading-none">
              <span className="text-[17px] sm:text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
                {t("En Yakın OED")}
              </span>

              <span className="hidden sm:block mt-1 text-[10px] font-medium tracking-[0.16em] uppercase text-[var(--text-muted)]">
                {t("Türkiye OED Haritası")}
              </span>
            </div>
          </button>

          {/* DESKTOP CENTER */}
          <nav className="hidden xl:flex items-center gap-0.5" aria-label={t("Ana menü")}>
            {[
              [t("Harita"), () => scrollToSection('oed-map')],
              [t("Ne yapmalı?"), () => scrollToSection('tyd')],
              [t("Rehberler"), () => goTo('/rehber')],
              [t("İlk yardım testi"), () => goTo('/ilk-yardim-testi')],
              [t("Gönüllü ol"), () => (window.location.pathname === '/' ? scrollToSection('gonullu') : goTo('/#gonullu'))],
              [t("İlk yardım kursları"), () => goTo('/ilk-yardim-kurslari')],
            ].map(([label, action]) => (
              <button
                key={label as string}
                type="button"
                onClick={action as () => void}
                className={`whitespace-nowrap px-3 py-2 rounded-[10px] text-[15px] font-medium transition-colors ${
                  (label === t("İlk yardım kursları") && window.location.pathname.startsWith('/ilk-yardim-kurslari')) ||
                  (label === t("Rehberler") && window.location.pathname.startsWith('/rehber')) ||
                  (label === t("İlk yardım testi") && window.location.pathname.startsWith('/ilk-yardim-testi'))
                    ? 'text-[var(--text-primary)] bg-[var(--bg-sunken)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-sunken)]'
                }`}
              >
                {label as string}
              </button>
            ))}
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-2">

            {/* DİL */}
            <label className="sr-only" htmlFor="lang-select">{t("Dil")}</label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="h-10 rounded-xl border border-transparent bg-transparent px-1.5 text-sm font-bold text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-sunken)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-red)]"
              aria-label={t("Dil")}
            >
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short}
                </option>
              ))}
            </select>

            {/* THEME */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] border border-transparent hover:border-[var(--border-subtle)] transition-all duration-200"
              aria-label={
                theme === 'dark'
                  ? t("Aydınlık mod")
                  : t("Koyu mod")
              }
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            {/* 112 */}
            <a
              href="tel:112"
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] text-white text-sm font-bold shadow-[0_6px_20px_rgba(239,68,68,0.18)] hover:-translate-y-px active:translate-y-0 transition-all duration-200"
            >
              <Phone
                className="w-4 h-4"
                strokeWidth={2.5}
              />

              <span className="hidden sm:inline">
                {t("112 Ara")}
              </span>

              <span className="sm:hidden">
                {t("112")}
              </span>
            </a>

            {/* HAMBURGER */}
            <button
              type="button"
              onClick={() =>
                setMenuOpen((value) => !value)
              }
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 border ${
                menuOpen
                  ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]'
                  : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--border-subtle)]'
              }`}
              aria-label={
                menuOpen
                  ? t("Menüyü kapat")
                  : t("Menüyü aç")
              }
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <X
                  className="w-5 h-5"
                  strokeWidth={2.2}
                />
              ) : (
                <Menu
                  className="w-5 h-5"
                  strokeWidth={2.2}
                />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* MENU */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* OVERLAY */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMenu}
              className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm"
            />

            {/* PANEL */}
            <motion.aside
              initial={{
                x: '100%',
                opacity: 0,
              }}
              animate={{
                x: 0,
                opacity: 1,
              }}
              exit={{
                x: '100%',
                opacity: 0,
              }}
              transition={{
                duration: 0.35,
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
              className="fixed top-0 right-0 bottom-0 z-[10001] h-[100dvh] w-[min(390px,88vw)] bg-[var(--bg-card)] border-l border-[var(--border-subtle)] shadow-[-20px_0_60px_rgba(0,0,0,0.18)]"
            >
              <div className="h-full flex flex-col overflow-y-auto overscroll-contain pb-[max(12px,env(safe-area-inset-bottom))]">

                {/* PANEL HEADER */}
                <div className="h-[72px] px-5 sm:px-6 flex items-center justify-between border-b border-[var(--border-subtle)]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--accent-red-light)] border border-[var(--border-subtle)] flex items-center justify-center">
                      <Activity
                        className="w-5 h-5 text-[var(--accent-red)]"
                        strokeWidth={2.4}
                      />
                    </div>

                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">
                        {t("En Yakın OED")}
                      </div>

                      <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                        {t("Menü")}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeMenu}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-all"
                    aria-label={t("Menüyü kapat")}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* MENU ITEMS */}
                <nav className="flex-1 px-4 py-5">

                  <div className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {t("Navigasyon")}
                  </div>

                  <div className="space-y-1">

                    {/* ANA SAYFA */}
                    <MenuItem
                      icon={
                        <Home className="w-[18px] h-[18px]" />
                      }
                      title={t("Ana Sayfa")}
                      description={t("En Yakın OED ana sayfası")}
                      onClick={() => goTo('/')}
                    />

                    {/* HARİTA */}
                    <MenuItem
                      icon={
                        <Map className="w-[18px] h-[18px]" />
                      }
                      title={t("OED Haritası")}
                      description={t("Yakınınızdaki OED noktalarını keşfedin")}
                      onClick={() =>
                        scrollToSection('oed-map')
                      }
                    />

                    {/* CİHAZLAR */}
                    <MenuItem
                      icon={
                        <Activity className="w-[18px] h-[18px]" />
                      }
                      title={t("Cihazlar")}
                      description={t("OED noktalarını listeleyin")}
                      onClick={() =>
                        scrollToSection('nearby-oed')
                      }
                    />

                    {/* BİLGİ */}
                    <MenuItem
                      icon={
                        <BookOpen className="w-[18px] h-[18px]" />
                      }
                      title={t("Bilgi")}
                      description={t("OED ve ilk yardım hakkında")}
                      onClick={() =>
                        scrollToSection('information')
                      }
                    />

                    {/* KURSLAR */}
                    <MenuItem
                      icon={
                        <GraduationCap className="w-[18px] h-[18px]" />
                      }
                      title={t("İlk Yardım Kursları")}
                      description={t("İlk yardım eğitim merkezlerini keşfedin")}
                      highlight
                      onClick={() =>
                        goTo('/ilk-yardim-kurslari')
                      }
                    />

                    {/* REHBERLER */}
                    <MenuItem
                      icon={<BookHeart className="w-[18px] h-[18px]" />}
                      title={t("İlk Yardım Rehberleri")}
                      description={t("Kalp masajı, OED, Heimlich: resimli, adım adım")}
                      onClick={() => goTo('/rehber')}
                    />

                    {/* TEST */}
                    <MenuItem
                      icon={<ClipboardCheck className="w-[18px] h-[18px]" />}
                      title={t("İlk Yardım Testi")}
                      description={t("10 soruda kendini dene, sonucunu paylaş")}
                      onClick={() => goTo('/ilk-yardim-testi')}
                    />
                  </div>

                  <div className="my-6 h-px bg-[var(--border-subtle)]" />

                  {/* KURUMSAL */}
                  <div className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {t("Kurumsal")}
                  </div>

                  <MenuItem
                    icon={<Newspaper className="w-[18px] h-[18px]" />}
                    title={t("Basın Kiti")}
                    description={t("Logo, görseller, tanıtım metni ve rakamlar")}
                    onClick={() => goTo('/basin')}
                  />

                  <div className="my-6 h-px bg-[var(--border-subtle)]" />

                  {/* YASAL */}
                  <div className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {t("Yasal")}
                  </div>

                  <MenuItem
                    icon={
                      <ShieldCheck className="w-[18px] h-[18px]" />
                    }
                    title={t("Gizlilik Politikası")}
                    description={t("Veri ve gizlilik bilgilerimiz")}
                    onClick={() =>
                      goTo('/gizlilik-politikasi')
                    }
                  />
                </nav>

                {/* PANEL FOOTER */}
                <div className="p-4 border-t border-[var(--border-subtle)]">
                  <div className="rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] p-4">
                    <div className="flex items-start gap-3">

                      <div className="w-9 h-9 rounded-xl bg-[var(--accent-red-light)] flex items-center justify-center flex-shrink-0">
                        <Phone
                          className="w-4 h-4 text-[var(--accent-red)]"
                          strokeWidth={2.4}
                        />
                      </div>

                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {t("Acil durumda")}
                        </div>

                        <div className="text-[11px] leading-relaxed text-[var(--text-muted)] mt-1">
                          {t("Önce 112 Acil Çağrı Merkezi'ni arayın.")}
                        </div>

                        <a
                          href="tel:112"
                          onClick={closeMenu}
                          className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-[var(--accent-red)] hover:text-[var(--accent-red-hover)] transition-colors"
                        >
                          {t("112'yi Ara")}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  highlight?: boolean;
}

function MenuItem({
  icon,
  title,
  description,
  onClick,
  highlight = false,
}: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 p-3 rounded-xl text-left group transition-all duration-200 ${
        highlight
          ? 'bg-[var(--accent-blue-light)] hover:bg-[var(--accent-blue-light)] border border-[var(--accent-blue)]/20'
          : 'hover:bg-[var(--bg-primary)] border border-transparent'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
          highlight
            ? 'bg-[var(--accent-blue-light)] text-[var(--accent-blue)]'
            : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] group-hover:bg-[var(--border-subtle)]'
        }`}
      >
        {icon}
      </div>

      <div className="flex-1 min-w-0">
        <div
          className={`text-sm font-semibold ${
            highlight
              ? 'text-[var(--accent-blue)]'
              : 'text-[var(--text-primary)]'
          }`}
        >
          {title}
        </div>

        <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-1 leading-snug">
          {description}
        </div>
      </div>

      <ChevronRight
        className={`w-4 h-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5 ${
          highlight
            ? 'text-[var(--accent-blue)]'
            : 'text-[var(--text-muted)]'
        }`}
      />
    </button>
  );
}