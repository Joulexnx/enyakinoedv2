// İlk yardım testi soru havuzu. Her açılışta buradan rastgele 10 soru seçilir, şıklar karıştırılır.
// İçerik ERC 2025 / AHA 2025 kılavuzları (2026–2027'de geçerli) ve temel ilk yardım eğitimi önerilerine göre yazılmıştır.
// answer: doğru şıkkın options içindeki sırası (0'dan başlar).

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
  /** İlgili rehber sayfası (varsa) */
  guide?: string;
}

const CPR = 'kalp-masaji-nasil-yapilir';
const AED = 'oed-nasil-kullanilir';
const KID = 'bebek-ve-cocukta-kalp-masaji';
const CHOKE = 'heimlich-manevrasi';

export const QUESTION_BANK: QuizQuestion[] = [
  // --- Kalp masajı ---
  { q: 'Biri yere yığıldı; yanıt vermiyor ve normal nefes almıyor. İlk ne yaparsın?', options: ["112'yi arar, hemen kalp masajına başlarım", 'Yüzüne su serperim, kendine gelmesini beklerim', 'Bacaklarını kaldırıp beklerim', 'Ambulans gelene kadar dokunmam'], answer: 0, why: "Normal nefes almayan, yanıtsız kişide kalp durmuş olabilir. Her dakika önemli: 112'yi ara ve basılara başla.", guide: CPR },
  { q: 'Kalp masajında ellerini nereye koyarsın?', options: ['Sol göğse, kalbin üstüne', 'Göğsün ortasına, göğüs kemiğinin alt yarısına', 'Karnın üst kısmına', 'Boynun yanına'], answer: 1, why: 'Eller göğsün tam ortasına, göğüs kemiğinin alt yarısına konur. Kalp "solda" diye yana basılmaz.', guide: CPR },
  { q: 'Yetişkinde göğsü ne kadar derine bastırmalısın?', options: ['2–3 cm', '5–6 cm', '10 cm', 'Hafifçe, acıtmadan'], answer: 1, why: 'Etkili bası için göğüs 5–6 cm aşağı inmeli ve her basıdan sonra tamamen geri gelmelidir.', guide: CPR },
  { q: 'Basıların hızı ne olmalı?', options: ['Dakikada yaklaşık 60', 'Dakikada 100–120', 'Olabildiğince hızlı, 150 üstü', 'Dakikada 30'], answer: 1, why: "Dakikada 100–120 bası önerilir. En Yakın OED'deki sesli rehber bu ritmi senin için sayar.", guide: CPR },
  { q: 'İlk yardım eğitimin yok ve nefes vermeyi bilmiyorsun. Kalp masajında ne yaparsın?', options: ['Ara vermeden sadece göğüs basısı yaparım', 'Hiçbir şey yapmam, yanlış yaparım diye korkarım', 'Sadece nefes veririm', 'Her 5 basıda bir dururum'], answer: 0, why: 'Eğitimsiz kişiler için kesintisiz göğüs basısı önerilir; hiçbir şey yapmamaktan çok daha iyidir.', guide: CPR },
  { q: 'Eğitimli biri yetişkinde kalp masajını hangi oranda yapar?', options: ['30 bası, 2 nefes', '15 bası, 1 nefes', '5 bası, 5 nefes', '100 bası, 10 nefes'], answer: 0, why: 'Yetişkinde 30 göğüs basısı ve 2 kurtarıcı nefes dönüşümlü uygulanır.', guide: CPR },
  { q: 'Kalp masajına ne zaman son verirsin?', options: ['Sağlık ekibi gelince, kişi normal nefes alınca ya da artık devam edemeyecek kadar yorulunca', '2 dakika sonra', 'Kaburga kırıldığını hissedince', 'Kişi yanıt vermiyorsa 5 dakika sonra'], answer: 0, why: 'Basılar yardım gelene, kişi uyanana ya da sen tükenene kadar sürer. Yanında biri varsa 2 dakikada bir yer değiştirin.', guide: CPR },
  { q: 'Kalp masajı yaparken kaburga kırıldığını hissettin. Ne yaparsın?', options: ['Basmaya devam ederim', 'Hemen dururum', 'Daha hafif ve yavaş basarım', 'Elimi yana kaydırırım'], answer: 0, why: 'Kaburga kırılması kalp masajında olabilir ve hayat kurtarmak için kabul edilen bir risktir. Doğru yerde, doğru derinlikte devam et.', guide: CPR },
  { q: "112'yi aradığında operatöre ilk vermen gereken bilgi hangisi?", options: ['Bulunduğun yerin tam adresi ya da konumu', 'Kendi adın ve soyadın', 'Kişinin yaşı', 'Olayın nasıl başladığının ayrıntıları'], answer: 0, why: "Ekibin seni bulması için önce adres gerekir. En Yakın OED'nin acil durum modu adresini ve koordinatını ekranda gösterir.", guide: CPR },
  // --- OED ---
  { q: "OED'yi (şok cihazı) kimler kullanabilir?", options: ['Sadece doktorlar', 'Sadece sertifikalı ilk yardımcılar', 'Herkes: cihaz sesli olarak yönlendirir', 'Sadece ambulans ekibi'], answer: 2, why: 'OED eğitimsiz kişiler için tasarlanmıştır; ne yapacağını söyler ve yalnızca gerekiyorsa şok verir.', guide: AED },
  { q: 'OED kalp ritmini analiz ederken ne yapmalısın?', options: ['Kimsenin kişiye dokunmadığından emin olmalıyım', 'Basmaya devam etmeliyim', 'Pedleri çıkarıp yeniden takmalıyım', 'Kişiyi yan yatırmalıyım'], answer: 0, why: 'Analiz ve şok sırasında kimse dokunmamalı; dokunmak analizi bozar ve şok anında tehlikelidir.', guide: AED },
  { q: 'OED şok verdikten sonra ne yaparsın?', options: ['Hemen kalp masajına devam ederim', 'Nabız için bir dakika beklerim', 'Cihazı kapatırım', 'Pedleri çıkarırım'], answer: 0, why: 'Şoktan hemen sonra basılara dönülür. Cihaz açık ve pedler takılı kalır; 2 dakikada bir yeniden analiz eder.', guide: AED },
  { q: 'Yetişkinde OED pedleri nereye yapıştırılır?', options: ['Biri sağ köprücük kemiğinin altına, diğeri sol koltuk altının altına (yana)', 'İkisi de göğsün ortasına yan yana', 'Biri karına, biri sırta', 'İkisi de sol göğse'], answer: 0, why: 'Pedler kalbi aralarına alacak şekilde yapıştırılır; pedlerin üstündeki çizim de yerlerini gösterir.', guide: AED },
  { q: 'OED geldi ama kişinin göğsü yağmurdan ıslak. Ne yaparsın?', options: ['Göğsü hızlıca kurulayıp pedleri yapıştırırım', 'Kuruyana kadar beklerim', 'OED kullanmaktan vazgeçerim', 'Pedleri giysinin üstüne yapıştırırım'], answer: 0, why: 'OED ıslak ortamda da kullanılabilir; pedlerin yapışması için göğsü kurula ve şok anında kimse dokunmasın.', guide: AED },
  { q: 'OED "şok önerilmiyor" dedi. Ne yaparsın?', options: ['Kalp masajına devam ederim', 'Cihaz bozuk diye kapatırım', 'Kişinin iyileştiğini düşünüp dururum', 'Pedleri değiştiririm'], answer: 0, why: 'Şok her ritimde gerekmez. Cihazın talimatına uyarak basılara devam et; OED birkaç dakikada bir yeniden kontrol eder.', guide: AED },
  // --- Bebek ve çocuk ---
  { q: '1 yaşından küçük bebekte kalp masajı nasıl yapılır?', options: ['Göğsü çevreleyip iki başparmakla, yaklaşık 4 cm derinlikte', 'İki elle, 6 cm derinlikte', 'Bebeği hafifçe sallayarak', 'Sırtına vurarak'], answer: 0, why: 'Bebekte göğüs iki elle çevrelenir, iki başparmak göğüs kemiğinin alt yarısına konur ve göğüs derinliğinin üçte biri (~4 cm) bastırılır. Çevreleyemiyorsan tek elinin topuğunu kullan.', guide: KID },
  { q: 'Bebek ve çocukta kalp masajına başlamadan önce ne yapılması önerilir?', options: ['5 kurtarıcı nefes vermek', 'Bebeği ayaklarından tutup sallamak', 'Yüzüne soğuk su dökmek', 'Hiçbir şey; hemen OED aramak'], answer: 0, why: 'Çocuklarda kalp durması çoğunlukla nefes sorunundan kaynaklanır; bu yüzden önce 5 kurtarıcı nefes verilir.', guide: KID },
  { q: 'Eğitimli biri çocukta kalp masajını hangi oranda yapar?', options: ['15 bası, 2 nefes', '30 bası, 1 nefes', '5 bası, 1 nefes', 'Sadece nefes'], answer: 0, why: 'Çocuk ve bebekte eğitimli kurtarıcı için 15 bası ve 2 nefes önerilir.', guide: KID },
  // --- Boğulma ---
  { q: 'Lokması boğazına kaçan kişi güçlü öksürüyor ve konuşabiliyor. Ne yaparsın?', options: ['Öksürmeye devam etmesini söyler, yanında kalırım', 'Hemen karın basısı (Heimlich) yaparım', 'Su içmesini isterim', 'Parmağımla çıkarmaya çalışırım'], answer: 0, why: 'Öksürebiliyorsa tıkanma kısmidir; en etkili yöntem öksürmektir. Konuşamaz hale gelirse sırt vuruşu ve karın basısına geç.', guide: CHOKE },
  { q: 'Boğulan yetişkin konuşamıyor, öksüremiyor. Önce ne yaparsın?', options: ['Öne eğip kürek kemiklerinin arasına 5 sert vuruş', 'Sırtüstü yatırıp beklerim', 'Su içiririm', 'Ağzına parmak sokarım'], answer: 0, why: 'Önce 5 sırt vuruşu, cisim çıkmazsa 5 karın basısı uygulanır ve bu dönüşümlü tekrarlanır.', guide: CHOKE },
  { q: 'Heimlich manevrasında yumruğunu nereye koyarsın?', options: ['Göbeğin biraz üstüne, göğüs kemiğinin altına', 'Göğsün ortasına', 'Göbeğin altına', 'Boynun önüne'], answer: 0, why: 'Yumruk göbek ile göğüs kemiği arasına konur ve içeri-yukarı doğru sert çekilir.', guide: CHOKE },
  { q: 'Bebek boğuluyor, ağlayamıyor ve öksüremiyor. Ne yaparsın?', options: ['Sırtına 5 vuruş, ardından 5 göğüs basısı', 'Yetişkin gibi karın basısı (Heimlich)', 'Ayaklarından tutup sallarım', 'Su veririm'], answer: 0, why: 'Bebekte yüzüstü 5 sırt vuruşu ve sırtüstü 5 göğüs basısı dönüşümlü yapılır. Bebekte karın basısı yapılmaz.', guide: CHOKE },
  { q: 'Boğulan kişi bilincini kaybetti. Ne yaparsın?', options: ["Yere yatırır, 112'yi arar, kalp masajına başlarım", 'Ayağa kaldırıp Heimlich yapmaya devam ederim', 'Ağzına su dökerim', 'Kendine gelmesini beklerim'], answer: 0, why: 'Bilinci kapanan kişide kalp masajı hem dolaşımı sağlar hem de cismi yerinden oynatabilir.', guide: CHOKE },
  // --- Kanama, yanık, diğer ---
  { q: 'Kolundan çok kanayan birine ilk ne yaparsın?', options: ['Temiz bir bezle yaranın üstüne güçlü ve sürekli bastırırım', 'Yarayı açık bırakıp kurumasını beklerim', 'Üstüne toz kahve dökerim', 'Yarayı suyla uzun uzun yıkarım'], answer: 0, why: 'Dış kanamada ilk ve en etkili yöntem yaraya doğrudan, kesintisiz basıdır.' },
  { q: 'Yaraya bastırdığın bez kanla ıslandı. Ne yaparsın?', options: ['Bezi çıkarmadan üstüne yenisini koyup bastırmaya devam ederim', 'Bezi çıkarıp yarayı kontrol ederim', 'Bastırmayı bırakırım', 'Bezi suyla ıslatırım'], answer: 0, why: 'Islanan bezi çıkarmak oluşan pıhtıyı bozar. Üstüne yeni bez ekleyip basıya devam et.' },
  { q: 'Burnu kanayan kişiye ne yaparsın?', options: ['Başını hafif öne eğdirip burnun yumuşak kısmını 10–15 dakika sıkarım', 'Başını geriye yatırırım', 'Burnuna pamuk tıkayıp yatırırım', 'Sırt üstü yatırırım'], answer: 0, why: 'Baş geriye yatırılırsa kan boğaza akar. Öne eğilip burnun yumuşak kısmına sürekli bası yapılır.' },
  { q: 'Eline kaynar su dökülen kişiye ilk ne yaparsın?', options: ['Yanığı 20 dakika serin akan suyla soğuturum', 'Üstüne buz koyarım', 'Diş macunu ya da yoğurt sürerim', 'Hemen yağlı bir kremle kapatırım'], answer: 0, why: 'Yanık en az 20 dakika serin (buz gibi değil) akan suyla soğutulur. Buz, diş macunu, yoğurt dokuya zarar verir.' },
  { q: 'Yanık bölgesinde su toplayan kabarcıklar oluştu. Ne yaparsın?', options: ['Patlatmam, temiz bir örtüyle gevşekçe kapatırım', 'İğneyle patlatırım', 'Üstündeki deriyi soyarım', 'Tuz sürerim'], answer: 0, why: 'Kabarcıklar enfeksiyona karşı koruma sağlar; patlatılmaz.' },
  { q: 'Bilinci kapalı ama normal nefes alan birine ne yaparsın?', options: ["Yan yatırıp (derlenme pozisyonu) nefesini izler, 112'yi ararım", 'Sırt üstü bırakıp başından ayrılırım', 'Oturtmaya çalışırım', 'Su içirmeye çalışırım'], answer: 0, why: 'Yan yatış pozisyonu dilin geriye kaçmasını ve kusmukla boğulmayı önler. Nefesi durursa kalp masajına başla.' },
  { q: 'Nöbet (sara krizi) geçiren kişiye ne yaparsın?', options: ['Etrafındaki tehlikeli eşyaları uzaklaştırır, başını korur, ağzına bir şey koymam', 'Dilini tutar, ağzına kaşık koyarım', 'Kollarını bacaklarını sıkıca tutarım', 'Yüzüne su serperim'], answer: 0, why: "Nöbet sırasında kişi tutulmaz ve ağzına bir şey konmaz. Nöbet 5 dakikadan uzun sürerse ya da tekrarlarsa 112'yi ara." },
  { q: 'Bir yakınının yüzünün bir tarafı aniden kaydı, kolu güçsüzleşti ve konuşması bozuldu. Ne yaparsın?', options: ["Hemen 112'yi arar, belirtilerin başladığı saati not ederim", 'Dinlenip geçmesini beklerim', 'Yemek yedirip tansiyon ilacı veririm', 'Uyumasını sağlarım'], answer: 0, why: 'Bunlar inme belirtileridir. Tedavi ne kadar erken başlarsa beyin o kadar korunur; başlama saati hekim için çok önemlidir.' },
  { q: 'Göğsünde sol koluna ve çenesine yayılan ağrı, soğuk terleme olan kişiye ne yaparsın?', options: ["112'yi arar, kişiyi oturtup dinlendiririm", 'Merdiven çıkıp yürümesini isterim', 'Kendi aracıyla hastaneye gitmesini söylerim', 'Ağrı kesici verip uyutururum'], answer: 0, why: "Bunlar kalp krizi belirtisi olabilir. Kişiyi yormadan 112'yi ara; kalbi durursa hemen kalp masajına başla." },
  { q: 'Çocuk çamaşır suyu içti. Ne yaparsın?', options: ['Kusturmaya çalışmam; 114 Ulusal Zehir Danışma Merkezi ya da 112\'yi ararım', 'Parmağımla kusturmaya çalışırım', 'Bol süt ya da yoğurt içiririm', 'Tuzlu su içiririm'], answer: 0, why: 'Yakıcı maddeler kusturulursa yemek borusunu ikinci kez yakar. 114 zehir danışma hattı ne yapacağını söyler.' },
  { q: 'Gözüne temizlik ilacı sıçrayan kişiye ne yaparsın?', options: ['Gözünü bol akan suyla en az 15 dakika yıkarım', 'Gözünü ovmasını söylerim', 'Göz damlası damlatıp beklerim', 'Gözünü kapatıp bandajlarım'], answer: 0, why: 'Kimyasalı seyreltmek ve uzaklaştırmak için gözü açık tutarak uzun süre bol suyla yıkamak gerekir.' },
  { q: 'Elektrik çarpan ve hâlâ kabloya temas eden birini gördün. İlk ne yaparsın?', options: ['Önce elektriği keserim, kişiye çıplak elle dokunmam', 'Hemen kolundan tutup çekerim', 'Üstüne su dökerim', 'Kabloyu elimle çekerim'], answer: 0, why: 'Akım kesilmeden dokunursan elektrik sana da geçer. Önce sigortayı kapat; sonra gerekiyorsa kalp masajına başla.' },
  { q: 'Arı sokan kişide nefes darlığı, yüzde ve dudaklarda şişlik başladı. Ne yaparsın?', options: ["112'yi ararım; varsa kişinin adrenalin kalemini uyluğuna uygularım", 'Sokulan yere soğuk kompres koyup beklerim', 'Su içirip yatırırım', 'Sadece arı iğnesini çıkarırım'], answer: 0, why: 'Bu ağır alerjik reaksiyondur (anafilaksi) ve dakikalar içinde hayatı tehdit edebilir.' },
  { q: 'Şeker hastası olduğunu bildiğin kişi terliyor, titriyor, bilinci açık ama bulanık. Ne yaparsın?', options: ['Meyve suyu, şekerli içecek ya da şeker veririm', 'İnsülin iğnesi yaparım', 'Hiçbir şey vermem, uyumasını beklerim', 'Bol su içiririm'], answer: 0, why: "Bunlar kan şekeri düşmesi belirtileridir; bilinci açıksa şeker verilir. Bilinci kapalıysa ağızdan hiçbir şey verilmez, 112 aranır." },
  { q: 'Kızgın güneş altında bilinci bulanıklaşan, cildi sıcak ve kuru olan kişiye ne yaparsın?', options: ["112'yi arar, gölgeye alır ve vücudunu hızla soğuturum", 'Sıcak çay içiririm', 'Battaniyeyle örterim', 'Güneşte biraz dinlenmesini beklerim'], answer: 0, why: 'Bu sıcak çarpması olabilir ve acil bir durumdur. Islak bez, serin su ve havalandırmayla vücut sıcaklığı düşürülür.' },
  { q: 'Kaza yerinde bir yaralıya yardım etmeden önce ilk ne yaparsın?', options: ['Kendi güvenliğimi ve olay yerinin güvenliğini sağlarım', 'Hemen yaralıyı araçtan çıkarırım', 'Fotoğraf çekerim', 'Yaralıya su veririm'], answer: 0, why: 'Önce trafik, yangın, elektrik gibi tehlikeleri kontrol et. Sen de yaralanırsan kimseye yardım edemezsin.' },
  { q: 'Bacağının kırık olduğundan şüphelendiğin birine ne yaparsın?', options: ['Hareket ettirmeden olduğu pozisyonda desteklerim', 'Kemiği yerine oturtmaya çalışırım', 'Yürümesini isterim', 'Bacağını ovarım'], answer: 0, why: 'Kırığı düzeltmeye çalışmak damar ve sinirlere zarar verebilir. Bölgeyi hareketsiz bırak ve yardım çağır.' },
  { q: 'Karnına bıçak saplanmış birini gördün. Ne yaparsın?', options: ["Bıçağı çıkarmam, etrafını destekleyip sabitler, 112'yi ararım", 'Hemen bıçağı çekip çıkarırım', 'Bıçağı biraz oynatıp kanamayı kontrol ederim', 'Yaralıyı ayağa kaldırırım'], answer: 0, why: 'Saplanan cisim kanamayı tamponlar; çıkarılırsa ağır kanama başlayabilir.' },
  { q: 'Köpek ısıran kişinin yarasına ilk ne yaparsın?', options: ['Yarayı sabun ve bol suyla dakikalarca yıkar, sağlık kuruluşuna yönlendiririm', 'Yarayı yakarım', 'Üstüne kolonya döküp kapatırım', 'Hiçbir şey yapmam, kendiliğinden geçer'], answer: 0, why: 'Bol su ve sabunla yıkamak kuduz ve enfeksiyon riskini azaltır. Kuduz aşısı için mutlaka sağlık kuruluşuna gidilmelidir.' },
];

/** Diziyi karıştırır (Fisher–Yates) */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Havuzdan rastgele n soru seçer ve şıklarını karıştırır.
 * Son çözülen setteki sorular mümkünse tekrar gelmez.
 */
export function pickQuiz(n = 10, avoid: string[] = []): QuizQuestion[] {
  const fresh = QUESTION_BANK.filter((x) => !avoid.includes(x.q));
  const pool = fresh.length >= n ? fresh : QUESTION_BANK;
  return shuffle(pool)
    .slice(0, n)
    .map((x) => {
      const order = shuffle(x.options.map((_, i) => i));
      return { ...x, options: order.map((i) => x.options[i]), answer: order.indexOf(x.answer) };
    });
}
