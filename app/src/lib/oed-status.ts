import { t } from '@/i18n';
import type { OEDLocation } from '@/types';

/** Cihazların anlık durumu takip edilmiyor; bu yüzden "Müsait" yerine dürüst bir etiket gösteriyoruz. */
export const STATUS_HINT =
  t("Cihazın anlık durumu (kullanımda / arızalı) takip edilmiyor. Acil durumda önce 112'yi arayın.");

export function getStatusLabel(status: OEDLocation['status']): string {
  if (status === 'in-use') return t("Kullanımda");
  if (status === 'available') return t("Kayıtlı nokta");
  return t("Durum bilinmiyor");
}
