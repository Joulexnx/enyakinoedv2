import { useEffect, useState } from 'react';
import { ThemeProvider } from '@/hooks/useTheme';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useVolunteerTracking } from '@/hooks/useVolunteerTracking';

import { HeaderBar } from '@/sections/HeaderBar';
import { EmergencyAlertBanner } from '@/sections/EmergencyAlertBanner';
import { HeroSection } from '@/sections/HeroSection';
import { StatisticsDashboard } from '@/sections/StatisticsDashboard';
import { MapSection } from '@/sections/MapSection';
import { NearbyOEDList } from '@/sections/NearbyOEDList';
import { InformationPanel } from '@/sections/InformationPanel';
import { TYDGuide } from '@/sections/TYDGuide';
import { Footer } from '@/sections/Footer';

import PrivacyPolicy from '@/pages/PrivacyPolicy';
import FirstAidCourses from '@/pages/FirstAidCourses';
import CourseCenterManagement from '@/pages/CourseCenterManagement';

import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyMode } from '@/components/EmergencyMode';

function HomePage() {
  useVolunteerTracking();

  const {
    status,
    userLocation,
    nearestDistance,
    walkingTime,
    sortedOEDs,
    requestLocation,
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
          oedCount={sortedOEDs.length}
        />

        <StatisticsDashboard
          nearestDistance={nearestDistance}
          walkingTime={walkingTime}
          oedCount={sortedOEDs.length}
        />

        <MapSection
          userLocation={userLocation}
          geolocationStatus={status}
          oedLocations={sortedOEDs}
          onRequestLocation={requestLocation}
        />

        <NearbyOEDList
          oedLocations={sortedOEDs}
        />

        <InformationPanel />

        <TYDGuide />
      </main>

      <Footer />

      <EmergencyMode
        open={emergencyOpen}
        onClose={closeEmergency}
        oedLocations={sortedOEDs}
        geolocationStatus={status}
        onRequestLocation={requestLocation}
      />

    </div>
  );
}

export default function App() {
  const path =
    window.location.pathname.replace(/\/+$/, '') || '/';

  const isManagementPage =
    path === '/kurs-merkezi-yonetim';

  return (
    <ThemeProvider>

      {path === '/gizlilik-politikasi' ? (
        <PrivacyPolicy />

      ) : path === '/ilk-yardim-kurslari' ? (
        <FirstAidCourses />

      ) : isManagementPage ? (
        <CourseCenterManagement />

      ) : (
        <HomePage />
      )}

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