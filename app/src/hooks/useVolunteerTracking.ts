import { useEffect } from 'react';
import { getStoredVolunteer, sendVolunteerLocation } from '@/lib/volunteerApi';
import { getOneSignalSubscriptionId } from '@/lib/onesignal';

const MIN_INTERVAL_MS = 3 * 60_000; // en sık 3 dakikada bir
const MIN_MOVE_M = 150; // ya da 150 m'den fazla hareket edince

function distanceM(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371000;
  const r = (x: number) => (x * Math.PI) / 180;
  const h =
    Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Bu cihaz gönüllü olarak kayıtlıysa, site açıkken konumu seyrek aralıklarla sunucuya bildirir.
 * Not: Konum yalnızca site/uygulama açıkken güncellenir; arka planda takip yapılmaz.
 */
export function useVolunteerTracking() {
  useEffect(() => {
    let watchId: number | null = null;
    let last: { lat: number; lng: number; at: number } | null = null;
    let sending = false;
    let playerId: string | null = null;
    let playerChecked = false;

    const start = () => {
      if (!getStoredVolunteer() || !navigator.geolocation || watchId !== null) return;
      watchId = navigator.geolocation.watchPosition(
        async ({ coords }) => {
          const now = Date.now();
          const moved = last ? distanceM(last.lat, last.lng, coords.latitude, coords.longitude) : Infinity;
          if (sending || (last && now - last.at < MIN_INTERVAL_MS && moved < MIN_MOVE_M)) return;
          sending = true;
          try {
            // Bildirim kimliği kayıtta alınamadıysa burada arka planda yakalanır
            if (!playerChecked || !playerId) {
              playerId = await getOneSignalSubscriptionId();
              playerChecked = true;
            }
            await sendVolunteerLocation(coords.latitude, coords.longitude, playerId);
            last = { lat: coords.latitude, lng: coords.longitude, at: now };
          } catch (e) {
            console.warn('Gönüllü konumu güncellenemedi:', e);
          } finally {
            sending = false;
          }
        },
        () => {
          /* izin yok ya da konum alınamadı: sessizce geç */
        },
        { enableHighAccuracy: false, maximumAge: 60_000, timeout: 20_000 }
      );
    };

    start();
    window.addEventListener('volunteer-registered', start);
    return () => {
      window.removeEventListener('volunteer-registered', start);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, []);
}
