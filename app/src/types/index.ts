export interface OEDLocation {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  distance?: number;
  /**
   * 'available' = kayıtlı ve kamuya açık nokta. Cihazın anlık durumu (kullanımda / arızalı)
   * takip edilmediği için arayüzde "Müsait" olarak gösterilmez.
   */
  status: 'available' | 'in-use' | 'unknown';
  hours: string;
  /** Konum yaklaşık ise ya da erişimle ilgili uyarı varsa gösterilir */
  note?: string;
  /** Veri kaynağı (ör. 'OpenStreetMap'); boşsa kendi doğrulamamız */
  source?: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export type GeolocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'error';

export interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtitle: string;
  color: 'red' | 'blue' | 'amber' | 'green';
  isCounter?: boolean;
}

export interface OEDCardProps {
  oed: OEDLocation;
  index: number;
}
