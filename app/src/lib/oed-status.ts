import type { OEDLocation } from '@/types';

/** Cihazların anlık durumu takip edilmiyor; bu yüzden "Müsait" yerine dürüst bir etiket gösteriyoruz. */
export const STATUS_HINT =
  "Cihazın anlık durumu (kullanımda / arızalı) takip edilmiyor. Acil durumda önce 112'yi arayın.";

export function getStatusLabel(status: OEDLocation['status']): string {
  if (status === 'in-use') return 'Kullanımda';
  if (status === 'available') return 'Kayıtlı nokta';
  return 'Durum bilinmiyor';
}
