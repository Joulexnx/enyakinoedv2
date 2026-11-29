/**
 * En Yakın OED – Panel API (Google Apps Script)
 *
 * KURULUM (bir kez):
 * 1) Yeni bir Google E-Tablo aç: "En Yakın OED Panel". Uzantılar → Apps Script.
 * 2) Bu dosyanın tamamını yapıştır, kaydet.
 * 3) Proje Ayarları (⚙) → Komut dosyası özellikleri → şu ikisini ekle:
 *      SECRET       = uzun, rastgele bir metin (Vercel'deki APPS_SCRIPT_SECRET ile AYNI)
 *      KURS_SHEET_ID = kurs başvurularının olduğu E-Tablo'nun kimliği
 *                      (adres çubuğundaki /d/ ile /edit arasındaki kısım)
 * 4) Dağıt → Yeni dağıtım → Tür: Web uygulaması
 *      Yürüten: Ben   |   Erişimi olan: Herkes
 *    Çıkan /exec ile biten adresi Vercel'e APPS_SCRIPT_URL olarak gir.
 *
 * Bu script'e yalnızca sitenin sunucusu (Vercel) SECRET ile erişir.
 * Ziyaretçiler doğrudan çağıramaz.
 */

var OED_SHEET = 'OED Önerileri';
var OED_HEADERS = [
  'ID', 'Tarih', 'Durum', 'Yer Adı', 'Cihazın Yeri', 'Açık Saatler', 'İl', 'İlçe',
  'Enlem', 'Boylam', 'Konum Doğruluğu (m)', 'Bulan Kişi', 'Fotoğraf', 'Not'
];
var PHOTO_FOLDER = 'En Yakın OED Fotoğrafları';

function props_() { return PropertiesService.getScriptProperties(); }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkSecret_(s) {
  var secret = props_().getProperty('SECRET');
  if (!secret || s !== secret) throw new Error('Yetkisiz');
}

function oedSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(OED_SHEET);
  if (!sh) {
    sh = ss.insertSheet(OED_SHEET);
    sh.getRange(1, 1, 1, OED_HEADERS.length).setValues([OED_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['Beklemede', 'Onaylandı', 'Reddedildi'], true).build();
    sh.getRange(2, 3, 1000, 1).setDataValidation(rule);
  }
  return sh;
}

/** Başlık satırına göre satırları nesneye çevirir. */
function readRows_(sh) {
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0].map(function (h) { return String(h).trim(); });
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (row.join('') === '') continue;
    var o = { _row: i + 1 };
    headers.forEach(function (h, j) {
      var v = row[j];
      if (v instanceof Date) v = Utilities.formatDate(v, 'Europe/Istanbul', 'yyyy-MM-dd HH:mm');
      if (h) o[h] = v;
    });
    out.push(o);
  }
  return out;
}

function colIndex_(sh, header) {
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).trim(); });
  var i = headers.indexOf(header);
  if (i < 0) throw new Error('Sütun bulunamadı: ' + header);
  return i + 1;
}

function photoFolder_() {
  var it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
}

/* ---------------- OED ---------------- */

function submitOed_(d) {
  var sh = oedSheet_();
  var id = 'OED-' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
  var photoUrl = '';
  if (d.photo && d.photo.data) {
    var blob = Utilities.newBlob(Utilities.base64Decode(d.photo.data), d.photo.mimeType || 'image/jpeg', id + '.jpg');
    var file = photoFolder_().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    photoUrl = 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1000';
  }
  sh.appendRow([
    id, new Date(), 'Beklemede', d.name || '', d.location || '', d.hours || '', d.city || '', d.district || '',
    Number(d.lat), Number(d.lng), d.accuracy ? Math.round(Number(d.accuracy)) : '', d.finder || '', photoUrl, ''
  ]);
  return { id: id };
}

function listOeds_(status) {
  return readRows_(oedSheet_()).filter(function (r) { return !status || r['Durum'] === status; }).reverse();
}

/** Haritada gösterilecek onaylı noktalar (kişisel bilgi yok). */
function approvedOeds_() {
  return readRows_(oedSheet_())
    .filter(function (r) { return r['Durum'] === 'Onaylandı' && r['Enlem'] && r['Boylam']; })
    .map(function (r) {
      return {
        id: r['ID'], name: r['Yer Adı'], location: r['Cihazın Yeri'], hours: r['Açık Saatler'],
        city: r['İl'], district: r['İlçe'], lat: Number(r['Enlem']), lng: Number(r['Boylam']), photo: r['Fotoğraf']
      };
    });
}

function updateOed_(d) {
  var sh = oedSheet_();
  var rows = readRows_(sh);
  var row = rows.filter(function (r) { return r['ID'] === d.id; })[0];
  if (!row) throw new Error('Kayıt bulunamadı');
  var fields = { 'Durum': d.status, 'Enlem': d.lat, 'Boylam': d.lng, 'Yer Adı': d.name, 'Cihazın Yeri': d.location, 'Açık Saatler': d.hours, 'Not': d.note };
  Object.keys(fields).forEach(function (k) {
    if (fields[k] !== undefined && fields[k] !== null) sh.getRange(row._row, colIndex_(sh, k)).setValue(fields[k]);
  });
  return { ok: true };
}

/* ---------------- Kurs merkezleri (mevcut tablo) ---------------- */

function courseSheet_() {
  var id = props_().getProperty('KURS_SHEET_ID');
  if (!id) throw new Error('KURS_SHEET_ID tanımlı değil');
  return SpreadsheetApp.openById(id).getSheets()[0];
}

function listCourses_() {
  return readRows_(courseSheet_()).reverse();
}

function updateCourse_(d) {
  var sh = courseSheet_();
  var rows = readRows_(sh);
  var row = rows.filter(function (r) { return String(r['Kurs ID']) === String(d.kursId); })[0];
  if (!row) throw new Error('Kurs bulunamadı');
  sh.getRange(row._row, colIndex_(sh, 'Durum')).setValue(d.status);
  return { ok: true };
}

/* ---------------- Giriş noktaları ---------------- */

function doPost(e) {
  try {
    var d = JSON.parse((e.postData && e.postData.contents) || '{}');
    checkSecret_(d.secret);
    // Okumalar kilitsiz; yazmalar aynı anda çakışmasın diye kilitli
    switch (d.action) {
      case 'listOeds': return json_({ success: true, data: listOeds_(d.status) });
      case 'approvedOeds': return json_({ success: true, data: approvedOeds_() });
      case 'listCourses': return json_({ success: true, data: listCourses_() });
    }
    var writers = { submitOed: submitOed_, updateOed: updateOed_, updateCourse: updateCourse_ };
    var fn = writers[d.action];
    if (!fn) return json_({ success: false, error: 'Bilinmeyen işlem' });
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      return json_({ success: true, data: fn(d.data || {}) });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ success: false, error: String(err && err.message || err) });
  }
}

function doGet() {
  return json_({ success: true, service: 'En Yakın OED Panel API' });
}
