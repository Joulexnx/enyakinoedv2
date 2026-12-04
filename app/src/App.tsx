import { lazy, Suspense, useEffect, useState } from 'react';
import { ThemeProvider } from '@/hooks/useTheme';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useVolunteerTracking } from '@/hooks/useVolunteerTracking';

import { HeaderBar } from '@/sections/HeaderBar';
import { EmergencyAlertBanner } from '@/sections/EmergencyAlertBanner';
import { HeroSection } from '@/sections/HeroSection';
import { MapSection } from '@/sections/MapSection';
import { NearbyOEDList } from '@/sections/NearbyOEDList';
import { InformationPanel } from '@/sections/InformationPanel';
import { TYDGuide } from '@/sections/TYDGuide';
import { VolunteerSection } from '@/sections/VolunteerSection';
import { AddOedSection } from '@/sections/AddOedSection';
import { Footer } from '@/sections/Footer';

import OedPage from '@/pages/OedPage';
import { FaqSection } from '@/sections/FaqSection';
import { LearnSection } from '@/sections/LearnSection';
import { CityOedList } from '@/sections/CityOedList';
import GuidePage from '@/pages/GuidePage';
import { cityGroups, districtGroups, type CityGroup } from '@/lib/cities';
import { lang, stripLangPrefix, t } from '@/i18n';

// Ana sayfa, OED sayfaları ve rehberler internetsiz de açılmalı: ana pakette kalır.
// Diğer sayfalar ayrı dosyada; ilk açılışta indirilen JavaScript küçülür.
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const DataDeletion = lazy(() => import('@/pages/DataDeletion'));
const FirstAidCourses = lazy(() => import('@/pages/FirstAidCourses'));
const CourseCenterManagement = lazy(() => import('@/pages/CourseCenterManagement'));
const AdminPanel = lazy(() => import('@/pages/AdminPanel'));
const CallResponse = lazy(() => import('@/pages/CallResponse'));
const QuizPage = lazy(() => import('@/pages/QuizPage'));
const PressPage = lazy(() => import('@/pages/PressPage'));

import { MobileBottomNav } from '@/components/MobileBottomNav';
import { UpdateBanner } from '@/components/UpdateBanner';
import { EmergencyMode } from '@/components/EmergencyMode';

/** Şehir/ilçe sayfası başlık seçenekleri (scripts/prerender.mjs ile aynı tutulmalı) */
function cityTitles(name: string) {
  if (lang === 'en') return [`${name} AED Locations – Nearest Defibrillator | En Yakın OED`, `${name} AED Locations | En Yakın OED`];
  if (lang === 'ar') return [`أجهزة الصدمات (AED) في ${name} | En Yakın OED`];
  return [`${name} OED Noktaları – En Yakın Şok Cihazı | En Yakın OED`, `${name} OED Noktaları – En Yakın Defibrilatör`, `${name} OED Noktaları | En Yakın OED`];
}

function HomePage({ city }: { city?: CityGroup }) {
  useVolunteerTracking();

  useEffect(() => {
    if (!city) return;
    // scripts/prerender.mjs ile aynı: 60 karakteri geçmeyen ilk başlık
    const options = cityTitles(city.name);
    document.title = options.find((o) => o.length <= 60) ?? options[options.length - 1];
  }, [city]);

  const {
    status,
    userLocation,
    sortedOEDs,
    requestLocation,
    setManualLocation,
  } = useGeolocation();

  // #acil ile doğrudan açılabilir (ör. ana ekran kısayolu)
  const [emergencyOpen, setEmergencyOpen] = useState(
    () => window.location.hash === '#acil'
  );
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#acil') setEmergencyOpen(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const closeEmergency = () => {
    setEmergencyOpen(false);
    if (window.location.hash === '#acil') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-24 sm:pb-0">

      <HeaderBar />

      <EmergencyAlertBanner />

      <main>
        <HeroSection
          onRequestLocation={requestLocation}
          onOpenEmergency={() => setEmergencyOpen(true)}
          oedLocations={sortedOEDs}
          geolocationStatus={status}
          userLocation={userLocation}
          onPickAddress={setManualLocation}
          city={city?.name}
        />

        <MapSection
          userLocation={userLocation}
          geolocationStatus={status}
          oedLocations={sortedOEDs}
          onRequestLocation={requestLocation}
          focus={city?.oeds}
        />

        <NearbyOEDList
          oedLocations={
            city && !userLocation
              ? [...sortedOEDs.filter((o) => city.oeds.some((c) => c.id === o.id)), ...sortedOEDs.filter((o) => !city.oeds.some((c) => c.id === o.id))]
              : sortedOEDs
          }
        />

        {city && <CityOedList group={city} />}

        <AddOedSection />

        <InformationPanel />

        <TYDGuide onOpenEmergency={() => setEmergencyOpen(true)} />

        <VolunteerSection userLocation={userLocation} />

        <LearnSection />

        <FaqSection />
      </main>

      <Footer />

      <EmergencyMode
        open={emergencyOpen}
        onClose={closeEmergency}
        oedLocations={sortedOEDs}
        geolocationStatus={status}
        onRequestLocation={requestLocation}
        userLocation={userLocation}
      />

    </div>
  );
}

export default function App() {
  // "/en/..." ve "/ar/..." adresleri Türkçe adresle aynı sayfayı seçilen dilde açar
  const path =
    stripLangPrefix(window.location.pathname.replace(/\/+$/, '')).replace(/\/+$/, '') || '/';

  const callMatch = path.match(/^\/cagri\/([0-9a-f-]{36})$/i);
  const oedMatch = path.match(/^\/oed\/([^/]+)$/);
  const guideMatch = path.match(/^\/rehber(?:\/([a-z0-9-]+))?$/);
  const cityMatch = path.match(/^\/oed-noktalari\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/);
  const cityGroup = cityMatch ? cityGroups().find((g) => g.slug === cityMatch[1]) : undefined;
  const city = cityGroup && cityMatch?.[2] ? districtGroups(cityGroup).find((d) => d.slug === `${cityGroup.slug}/${cityMatch[2]}`) : cityGroup;

  const isManagementPage =
    path === '/kurs-merkezi-yonetim' || path === '/panel' || Boolean(callMatch);

  return (
    <ThemeProvider>
      <Suspense fallback={<p className="p-10 text-center text-[var(--text-muted)]">{t("Yükleniyor…")}</p>}>

      {path === '/gizlilik-politikasi' ? (
        <PrivacyPolicy />

      ) : path === '/veri-silme' ? (
        <DataDeletion />

      ) : path === '/ilk-yardim-kurslari' ? (
        <FirstAidCourses />

      ) : path === '/panel' ? (
        <AdminPanel />

      ) : callMatch ? (
        <CallResponse callId={callMatch[1]} />

      ) : guideMatch ? (
        <GuidePage slug={guideMatch[1]} />

      ) : path === '/ilk-yardim-testi' ? (
        <QuizPage />

      ) : path === '/basin' ? (
        <PressPage />

      ) : oedMatch ? (
        <OedPage slug={oedMatch[1]} />

      ) : isManagementPage ? (
        <CourseCenterManagement />

      ) : (
        <HomePage city={city} />
      )}

      </Suspense>

      {!isManagementPage && <UpdateBanner />}

      {!isManagementPage && (
        <MobileBottomNav
          activeItem={
            path === '/ilk-yardim-kurslari'
              ? 'courses'
              : 'home'
          }
        />
      )}

    </ThemeProvider>
  );
}