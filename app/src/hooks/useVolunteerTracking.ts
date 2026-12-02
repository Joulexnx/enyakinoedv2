import { useEffect } from 'react';
import { getStoredVolunteer, sendVolunteerLocation } from '@/lib/volunteerApi';
import { getOneSignalSubscriptionId } from '@/lib/onesignal';

const MIN_INTERVAL_MS = 3 * 60_000; // en sık 3 dakikada bir
const MIN_MOVE_M = 150; // ya da 150 m'den fazla hareket edince
const PLAYER_TIMEOUT_MS = 8000; // bildirim kimliği için en fazla bu kadar bekle

function distanceM(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371000;
  const r = (x: number) => (x * Math.PI) / 180;
  const h =
    Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Bir sözü en fazla ms kadar bekler; süre dolarsa null döner (takılıp kalmasın). */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/**
 * Bu cihaz gönüllü olarak kayıtlıysa, site açıkken konumu sunucuya bildirir.
 * - Uygulama her açıldığında / öne geldiğinde konum hemen gönderilir.
 * - Açıkken: 150 m'den fazla hareket edince ya da en geç 3 dakikada bir.
 * - Konum gönderimi bildirim servisini (OneSignal) beklemez.
 * Not: Tarayıcılar arka planda konum vermez; konum yalnızca site/uygulama açıkken güncellenir.
 */
export function useVolunteerTracking() {
  useEffect(() => {
    let watchId: number | null = null;
    let last: { lat: number; lng: number; at: number } | null = null;
    let sending = false;
    let playerId: string | null = null;
    let playerSent = false;
    let playerLookup: Promise<void> | null = null;

    const send = async (lat: number, lng: number, force = false) => {
      const now = Date.now();
      const moved = last ? distanceM(last.lat, last.lng, lat, lng) : Infinity;
      if (sending) return;
      if (!force && last && now - last.at < MIN_INTERVAL_MS && moved < MIN_MOVE_M) return;
      // Öne gelme/odak olayları sık tetiklenebilir: aynı yerdeyken 20 sn içinde tekrar gönderme
      if (force && last && now - last.at < 20_000 && moved < MIN_MOVE_M) return;
      sending = true;
      try {
        await sendVolunteerLocation(lat, lng, playerId);
        last = { lat, lng, at: now };
        if (playerId) playerSent = true;
      } catch (e) {
        console.warn('Gönüllü konumu güncellenemedi:', e);
      } finally {
        sending = false;
      }
      // Bildirim kimliği henüz yoksa arkadan al; bulunursa bir kez daha gönder
      if (!playerSent && !playerLookup) {
        playerLookup = withTimeout(getOneSignalSubscriptionId(), PLAYER_TIMEOUT_MS)
          .then(async (id) => {
            if (id && id !== playerId) {
              playerId = id;
              if (last && getStoredVolunteer()) {
                await sendVolunteerLocation(last.lat, last.lng, playerId).then(() => (playerSent = true)).catch(() => {});
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            playerLookup = null;
          });
      }
    };

    /** Anlık konumu bir kez alıp beklemeden gönder (açılışta ve öne gelince) */
    const sendNow = () => {
      if (!getStoredVolunteer() || !navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => send(coords.latitude, coords.longitude, true),
        () => {
          /* izin yok ya da konum alınamadı */
        },
        { enableHighAccuracy: false, maximumAge: 30_000, timeout: 15_000 }
      );
    };

    const start = () => {
      if (!getStoredVolunteer() || !navigator.geolocation) return;
      sendNow();
      if (watchId !== null) return;
      watchId = navigator.geolocation.watchPosition(
        ({ coords }) => send(coords.latitude, coords.longitude),
        () => {
          /* izin yok ya da konum alınamadı: sessizce geç */
        },
        { enableHighAccuracy: false, maximumAge: 60_000, timeout: 20_000 }
      );
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') sendNow();
    };

    start();
    window.addEventListener('volunteer-registered', start);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      window.removeEventListener('volunteer-registered', start);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, []);
}
