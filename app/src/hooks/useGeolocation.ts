import { useState, useCallback, useEffect, useMemo } from 'react';
import type { UserLocation, GeolocationStatus, OEDLocation } from '@/types';
import { OED_LOCATIONS } from '@/data/oed-locations';

// Haversine formula to calculate distance in meters
function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

// Estimate walking time in minutes
function getWalkingTime(distanceMeters: number): number {
  const walkingSpeedMps = 1.4; // ~5 km/h
  const seconds = distanceMeters / walkingSpeedMps;
  return Math.ceil(seconds / 60);
}

/** Panelden onaylanan OED'leri (E-Tablo) sabit listeye ekler. Hata olursa sabit liste kalır. */
function useApprovedOeds(): OEDLocation[] {
  const [extra, setExtra] = useState<OEDLocation[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/oeds')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => {
        if (cancelled || !Array.isArray(j?.data)) return;
        const list: OEDLocation[] = j.data
          .filter((o: any) => Number.isFinite(o.lat) && Number.isFinite(o.lng))
          .map((o: any, i: number) => ({
            id: 100000 + i,
            name: String(o.name || 'OED Noktası'),
            address: [o.district, o.city].filter(Boolean).join(', ') || String(o.location || ''),
            lat: o.lat,
            lng: o.lng,
            status: 'available' as const,
            hours: String(o.hours || 'Saat bilgisi yok'),
            note: o.location ? `Konum: ${o.location}` : undefined,
            source: 'Gönüllü bildirimi',
            ref: o.id ? String(o.id) : undefined,
          }));
        setExtra(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return extra;
}

export function useGeolocation() {
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const extra = useApprovedOeds();
  const all = useMemo(() => [...OED_LOCATIONS, ...extra], [extra]);

  const sortedOEDs = useMemo<OEDLocation[]>(() => {
    if (!userLocation) return all;
    return all
      .map((oed) => ({ ...oed, distance: getDistance(userLocation.lat, userLocation.lng, oed.lat, oed.lng) }))
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [all, userLocation]);

  const nearest = userLocation ? sortedOEDs[0] : undefined;
  const nearestDistance =
    nearest?.distance === undefined ? '-' : nearest.distance < 1000 ? `${nearest.distance}m` : `${(nearest.distance / 1000).toFixed(1)}km`;
  const walkingTime = nearest?.distance === undefined ? '-' : `${getWalkingTime(nearest.distance)}dk`;

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude, accuracy });
        setStatus('granted');
      },
      () => {
        setStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  /** Konum izni olmadan: adresle bulunan noktayı arama merkezi yap */
  const setManualLocation = useCallback((lat: number, lng: number, label: string) => {
    setUserLocation({ lat, lng, label });
    setStatus('granted');
  }, []);

  return {
    status,
    userLocation,
    setManualLocation,
    nearestDistance,
    walkingTime,
    sortedOEDs,
    requestLocation,
  };
}
