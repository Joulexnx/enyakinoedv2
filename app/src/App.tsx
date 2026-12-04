import { useEffect, useState } from 'react';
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

import PrivacyPolicy from '@/pages/PrivacyPolicy';
import DataDeletion from '@/pages/DataDeletion';
import FirstAidCourses from '@/pages/FirstAidCourses';
import CourseCenterManagement from '@/pages/CourseCenterManagement';
import AdminPanel from '@/pages/AdminPanel';
import CallResponse from '@/pages/CallResponse';
import OedPage from '@/pages/OedPage';
import { FaqSection } from '@/sections/FaqSection';
import { LearnSection } from '@/sections/LearnSection';
import { CityOedList } from '@/sections/CityOedList';
import GuidePage from '@/pages/GuidePage';
import QuizPage from '@/pages/QuizPage';
import PressPage from '@/pages/PressPage';
import { cityGroups, type CityGroup } from '@/lib/cities';

import { MobileBottomNav } from '@/components/MobileBottomNav';
import { UpdateBanner } from '@/components/UpdateBanner';
import { EmergencyMode } from '@/components/EmergencyMode';

function HomePage({ city }: { city?: CityGroup }) {
  useVolunteerTracking();

  useEffect(() => {
    if (!city) return;
    // scripts/prerender.mjs ile aynı: 60 karakteri geçmeyen ilk başlık
    const options = [`${city.name} OED Noktaları – En Yakın Şok Cihazı | En Yakın OED`, `${city.name} OED Noktaları – En Yakın Defibrilatör`, `${city.name} OED Noktaları | En Yakın OED`];
    document.title = options.find((o) => o.length <= 60) ?? options[2];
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
  const path =
    window.location.pathname.replace(/\/+$/, '') || '/';

  const callMatch = path.match(/^\/cagri\/([0-9a-f-]{36})$/i);
  const oedMatch = path.match(/^\/oed\/([^/]+)$/);
  const guideMatch = path.match(/^\/rehber(?:\/([a-z0-9-]+))?$/);
  const citySlugMatch = path.match(/^\/oed-noktalari\/([a-z0-9-]+)$/)?.[1];
  const city = citySlugMatch ? cityGroups().find((g) => g.slug === citySlugMatch) : undefined;

  const isManagementPage =
    path === '/kurs-merkezi-yonetim' || path === '/panel' || Boolean(callMatch);

  return (
    <ThemeProvider>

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