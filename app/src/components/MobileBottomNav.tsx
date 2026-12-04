import { t } from '@/i18n';
import { useState } from 'react';

import {
  Home,
  Map,
  Activity,
  BookOpen,
  GraduationCap,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeItem?: string;
}

const navItems = [
  {
    id: 'home',
    label: t("Ana Sayfa"),
    icon: Home,
    action: 'home',
  },
  {
    id: 'map',
    label: t("Harita"),
    icon: Map,
    action: 'map',
  },
  {
    id: 'devices',
    label: t("Cihazlar"),
    icon: Activity,
    action: 'devices',
  },
  {
    id: 'info',
    label: t("Bilgi"),
    icon: BookOpen,
    action: 'info',
  },
  {
    id: 'courses',
    label: t("Kurslar"),
    icon: GraduationCap,
    action: 'courses',
  },
];

export function MobileBottomNav({
  activeItem = 'home',
}: MobileBottomNavProps) {
  const [currentItem, setCurrentItem] =
    useState(activeItem);

  const handleNavigation = (action: string) => {
    if (action === 'home') {
      setCurrentItem('home');

      if (
        window.location.pathname !== '/' &&
        window.location.pathname !== ''
      ) {
        window.location.href = '/';
        return;
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });

      return;
    }

    if (action === 'map') {
      setCurrentItem('map');

      if (
        window.location.pathname !== '/' &&
        window.location.pathname !== ''
      ) {
        window.location.href = '/#oed-map';
        return;
      }

      const section =
        document.getElementById('oed-map');

      if (section) {
        section.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }

      return;
    }

    if (action === 'devices') {
      setCurrentItem('devices');

      if (
        window.location.pathname !== '/' &&
        window.location.pathname !== ''
      ) {
        window.location.href = '/#nearby-oed';
        return;
      }

      const section =
        document.getElementById('nearby-oed');

      if (section) {
        section.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }

      return;
    }

    if (action === 'info') {
      setCurrentItem('info');

      if (
        window.location.pathname !== '/' &&
        window.location.pathname !== ''
      ) {
        window.location.href = '/#information';
        return;
      }

      const section =
        document.getElementById('information');

      if (section) {
        section.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }

      return;
    }

    if (action === 'courses') {
      setCurrentItem('courses');

      if (
        window.location.pathname !==
        '/ilk-yardim-kurslari'
      ) {
        window.location.href =
          '/ilk-yardim-kurslari';
      }

      return;
    }
  };

  return (
    <>
      {/* MOBİL ALT NAVİGASYON */}
      <nav
        className="
          fixed
          left-0
          right-0
          bottom-0
          z-[9999]
          sm:hidden
          pointer-events-none
        "
        aria-label={t("Mobil navigasyon")}
      >
        <div
          className="
            mx-2
            mb-[calc(8px+env(safe-area-inset-bottom))]
            pointer-events-auto
          "
        >
          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-subtle)]
              bg-[var(--bg-card)]
              shadow-[0_8px_30px_rgba(0,0,0,0.28)]
            "
          >
            <div className="grid grid-cols-5 h-[72px] px-1">
              {navItems.map((item) => {
                const Icon = item.icon;

                const isActive =
                  currentItem === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleNavigation(
                        item.action
                      )
                    }
                    className="
                      relative
                      flex
                      flex-col
                      items-center
                      justify-center
                      gap-1
                      transition-transform
                      duration-200
                      active:scale-95
                    "
                    aria-label={item.label}
                    aria-current={
                      isActive
                        ? 'page'
                        : undefined
                    }
                  >
                    {isActive && (
                      <div
                        className="
                          absolute
                          top-1.5
                          w-12
                          h-8
                          rounded-xl
                          bg-[var(--accent-red-light)]
                        "
                      />
                    )}

                    {isActive && (
                      <div
                        className="
                          absolute
                          top-0.5
                          w-7
                          h-0.5
                          rounded-full
                          bg-[var(--accent-red)]
                        "
                      />
                    )}

                    <div
                      className={`
                        relative
                        z-10
                        flex
                        items-center
                        justify-center
                        w-7
                        h-7
                        transition-colors
                        duration-200
                        ${
                          isActive
                            ? 'text-[var(--accent-red)]'
                            : 'text-[var(--text-secondary)]'
                        }
                      `}
                    >
                      <Icon
                        className="w-[20px] h-[20px]"
                        strokeWidth={
                          isActive
                            ? 2.5
                            : 1.9
                        }
                      />
                    </div>

                    <span
                      className={`
                        relative
                        z-10
                        text-[10.5px]
                        font-semibold
                        leading-none
                        transition-colors
                        duration-200
                        ${
                          isActive
                            ? 'text-[var(--accent-red)]'
                            : 'text-[var(--text-secondary)]'
                        }
                      `}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Telefonun kendi geri/ana ekran tuşlarının arkası (uçtan uca ekranda içerik oraya kaymasın) */}
      <div
        className="fixed inset-x-0 bottom-0 z-[9998] h-[env(safe-area-inset-bottom)] bg-[var(--bg-primary)] sm:hidden"
        aria-hidden="true"
      />

      {/* MOBİL ALT GÜVENLİ ALAN */}
      <div
        className="
          sm:hidden
          h-[calc(104px+env(safe-area-inset-bottom))]
          w-full
          pointer-events-none
          bg-transparent
        "
        aria-hidden="true"
      />
    </>
  );
}
