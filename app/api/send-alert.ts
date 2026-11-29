// Eski uç nokta kapatıldı: dışarıdan gelen abonelik listesine bildirim gönderebiliyordu
// (herkes herkese bildirim atabilirdi). Yerine /api/emergency-alert kullanılıyor.
export default function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(410).json({ error: 'Bu uç nokta kaldırıldı. /api/emergency-alert kullanın.' });
}
