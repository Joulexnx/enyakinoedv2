// İlk yardım rehberleri: /rehber/:slug sayfaları ve derlemede (scripts/prerender.mjs) üretilen HTML aynı içeriği kullanır.
// İçerik ERC 2025 ve AHA 2025 temel yaşam desteği kılavuzlarına (2026–2027'de geçerli) göre sadeleştirilmiştir.

export type GuideArt =
  | 'check'
  | 'call'
  | 'hands'
  | 'push'
  | 'breath'
  | 'aed-open'
  | 'pads'
  | 'clear'
  | 'shock'
  | 'continue'
  | 'infant-check'
  | 'infant-breath'
  | 'infant-fingers'
  | 'child-hand'
  | 'cough'
  | 'back-blows'
  | 'thrust'
  | 'infant-back'
  | 'collapse';

export interface GuideStep {
  title: string;
  text: string;
  art: GuideArt;
}

export interface Guide {
  slug: string;
  title: string;
  /** Arama sonucu başlığı (en fazla ~45 karakter; sonuna " | En Yakın OED" eklenir) */
  seoTitle: string;
  description: string;
  intro: string;
  steps: GuideStep[];
  tips: string[];
  minutes: number;
}

export const GUIDES: Guide[] = [
  {
    slug: 'kalp-masaji-nasil-yapilir',
    title: 'Kalp masajı nasıl yapılır?',
    seoTitle: 'Kalp Masajı Nasıl Yapılır? Adım Adım',
    description: "Yetişkinde kalp masajı adım adım: 112'yi arama, el pozisyonu, 5–6 cm derinlik, dakikada 100–120 bası ve OED kullanımı. Resimli rehber.",
    intro:
      'Ani kalp durmasında ilk dakikalar hayatidir. Kalp masajı, kalp yeniden çalışana ya da yardım gelene kadar beyne kan gitmesini sağlar. Eğitimin olmasa da yapabilirsin: hiçbir şey yapmamak en büyük hatadır.',
    minutes: 2,
    steps: [
      { title: 'Güvenliği sağla, yanıtı kontrol et', text: 'Ortam güvenliyse kişinin omuzlarına hafifçe dokun ve yüksek sesle "İyi misiniz?" diye seslen. Yanıt yoksa ağzının içine bak, görünen bir cisim varsa çıkar; sonra baş-çene pozisyonu ver (başı geriye, çeneyi yukarı) ve en fazla 10 saniye normal nefes alıp almadığına bak. Normal nefes almıyorsa (ya da yalnızca ara ara hırıltılı soluyorsa) kalbi durmuş olabilir. İlk dakikalarda, özellikle sporcularda, nefes normale yakın ya da hızlı görünebilir: emin değilsen kalbi durmuş gibi davran.', art: 'check' },
      { title: "112'yi ara, OED iste", text: "Nefesinden emin olmasan da beklemeden telefonu hoparlöre al ve 112'yi ara. Yalnızsan ve telefonun yoksa yüksek sesle yardım çağırıp basılara başla; kimse gelmezse ara verip 112'yi ara. Yanında biri varsa en yakın OED'yi getirmesini söyle. Operatörün talimatlarını dinle; telefonu kapatma.", art: 'call' },
      { title: 'Ellerini göğsün ortasına koy', text: 'Kişiyi sert bir zemine sırt üstü yatır. Bir elinin topuğunu göğüs kemiğinin alt yarısına, göğsün tam ortasına koy; diğer elini üstüne koyup parmaklarını kenetle. Kollarını dirseklerden bükmeden dik tut.', art: 'hands' },
      { title: 'Sert ve hızlı bas: 5–6 cm, dakikada 100–120', text: 'Omuzların ellerinin tam üstünde olacak şekilde vücut ağırlığınla göğsü 5–6 cm aşağı it. Her basıdan sonra göğsün tamamen geri gelmesine izin ver. Ritim için En Yakın OED\'deki sesli kalp masajı rehberini aç.', art: 'push' },
      { title: 'Eğitimliysen 30 bası, 2 nefes', text: 'İlk yardım eğitimin varsa 30 basıdan sonra önce ağzın içini kontrol et; görünen bir cisim varsa çıkar (körlemesine parmak sokma). Sonra baş-çene pozisyonu ver: başı geriye eğip çeneyi kaldır ve 2 kurtarıcı nefes ver. Emin değilsen nefes verme; basılara ara vermeden devam et.', art: 'breath' },
      { title: 'OED gelince hemen kullan', text: 'OED gelir gelmez aç ve sesli talimatlarına uy. Cihaz analiz ederken ve şok verirken kimse kişiye dokunmasın. Şoktan hemen sonra basılara devam et.', art: 'aed-open' },
      { title: 'Yardım gelene kadar durma', text: 'Sağlık ekibi gelene, kişi uyanıp normal nefes almaya başlayana ya da yorulup devam edemeyecek hale gelene kadar sürdür. Yanında biri varsa her 2 dakikada bir yer değiştirin.', art: 'continue' },
    ],
    tips: [
      'Kaburga kırılabilir; bu normaldir ve hayat kurtarmak için kabul edilebilir bir risktir. Korkup durma.',
      'Kalbi durmamış birine kalp masajı yapmanın ciddi zarar riski çok düşüktür; tereddüt ediyorsan başla.',
      'Nefes verme konusunda emin değilsen sadece göğüs basısı yapmak da hayat kurtarır.',
      "112 operatörü telefonda kalp masajını adım adım anlatabilir; hoparlörü açık tut ve talimatları uygula.",
      'Böyle bir olaydan sonra üzüntü, suçluluk ya da uykusuzluk yaşamak normaldir; bunları biriyle konuşmaktan ve destek almaktan çekinme.',
    ],
  },
  {
    slug: 'oed-nasil-kullanilir',
    title: 'OED (otomatik eksternal defibrilatör) nasıl kullanılır?',
    seoTitle: 'OED Nasıl Kullanılır? Adım Adım Rehber',
    description: 'OED (AED, şok cihazı) nasıl kullanılır: cihazı açma, pedleri doğru yere yapıştırma, analiz ve şok, ardından kalp masajı. Resimli, adım adım.',
    intro:
      'OED, kalbin düzensiz ritmini algılayıp gerekiyorsa elektrik şoku veren taşınabilir bir cihazdır. Eğitimi olmayan kişiler için tasarlanmıştır: ne yapacağını sesli olarak söyler ve yalnızca gerekiyorsa şok verir. Yanlışlıkla zarar vermek neredeyse imkânsızdır.',
    minutes: 2,
    steps: [
      { title: 'Cihazı aç', text: 'Kapağı aç ya da açma düğmesine bas. Cihaz konuşmaya başlar; ekrandaki ve sesteki talimatları adım adım izle. Bu sırada biri kalp masajına devam etsin.', art: 'aed-open' },
      { title: 'Göğsü aç ve kurula', text: 'Kişinin göğsünü tamamen aç. Göğüs ıslaksa sil; çok kıllıysa ve cihazın içinde jilet varsa ped bölgelerini hızlıca tıraş et. Kolye, metal sutyen teli gibi şeyleri pedlerin yolundan çek.', art: 'pads' },
      { title: 'Pedleri resimdeki yerlere yapıştır', text: 'Bir ped sağ köprücük kemiğinin hemen altına, göğüs kemiğinin sağına; diğeri sol koltuk altının birkaç parmak altına, göğsün yan tarafına. Pedlerin üzerindeki çizim de yerlerini gösterir. İki kişiyseniz biri pedleri yapıştırırken diğeri basılara ara vermesin.', art: 'pads' },
      { title: 'Analiz sırasında kimse dokunmasın', text: 'Cihaz kalp ritmini analiz ederken "Herkes çekilsin!" de ve kimsenin kişiye dokunmadığından emin ol. Kalp masajına bu birkaç saniye ara ver.', art: 'clear' },
      { title: 'Şok önerilirse düğmeye bas', text: 'Cihaz şok önerirse herkesin çekildiğini tekrar kontrol et ve yanıp sönen şok düğmesine bas. Tam otomatik cihazlar şoku kendileri verir. Şok gerekmezse cihaz bunu söyler.', art: 'shock' },
      { title: 'Hemen kalp masajına dön', text: 'Şoktan hemen sonra, cihaz söyleyene kadar beklemeden kalp masajına devam et. Pedleri çıkarma, cihazı kapatma: OED her 2 dakikada bir yeniden analiz edip ne yapacağını söyler.', art: 'continue' },
    ],
    tips: [
      '1–8 yaş arası çocuklarda varsa çocuk pedini ya da cihazın çocuk modunu kullan; yoksa yetişkin pedleriyle devam et (biri göğsün önüne, diğeri sırta).',
      'OED şok vermediyse bu cihazın bozuk olduğu anlamına gelmez; kalp masajına devam et.',
      'OED kullanmak için eğitim şart değildir; cihazın sesli komutları yeterlidir.',
      'Yağmurda ya da ıslak zeminde de kullanılabilir; sadece göğsü kurula ve şok anında kimse kişiye dokunmasın.',
    ],
  },
  {
    slug: 'bebek-ve-cocukta-kalp-masaji',
    title: 'Bebek ve çocukta kalp masajı nasıl yapılır?',
    seoTitle: 'Bebek ve Çocukta Kalp Masajı',
    description: 'Bebekte (1 yaş altı) ve çocukta kalp masajı: 5 kurtarıcı nefes, iki başparmakla ya da tek elle bası, 15 bası 2 nefes. Resimli, adım adım rehber.',
    intro:
      'Çocuklarda kalp durması genellikle nefes yolu sorunlarından kaynaklanır; bu yüzden kurtarıcı nefes yetişkinlere göre daha önemlidir. Yine de emin değilsen hiç durmadan göğüs basısı yapmak, hiçbir şey yapmamaktan çok daha iyidir.',
    minutes: 3,
    steps: [
      { title: 'Yanıtı ve nefesi kontrol et', text: 'Bebekte ayak tabanına hafifçe dokun, çocukta omzuna dokun ve adıyla seslen. Sarsma. Yanıt yoksa önce ağzının içini kontrol et, görünen bir cisim varsa çıkar; sonra başını hafifçe geriye alıp çenesini kaldır ve 10 saniye boyunca normal nefes alıp almadığına bak.', art: 'infant-check' },
      { title: "112'yi hoparlörde ara", text: "Telefonu hoparlöre alıp 112'yi ara ve müdahaleye başla. Yalnızsan ve telefonu açık tutamıyorsan önce 1 dakika boyunca nefes ve bası uygula, sonra ara.", art: 'call' },
      { title: '5 kurtarıcı nefes ver', text: 'Bebekte başı düz (nötr) tut, ağzını ve burnunu birlikte ağzınla kapatıp göğsün kalktığını görecek kadar üfle. Çocukta başı hafif geriye al, burnunu kapatıp ağzından üfle. Her nefes yaklaşık 1 saniye sürsün.', art: 'infant-breath' },
      { title: 'Bebekte iki başparmakla bas', text: '1 yaşından küçük bebekte göğsü iki elinle çevrele ve iki başparmağını yan yana göğüs kemiğinin alt yarısına koy. Göğsü derinliğinin üçte biri kadar, yaklaşık 4 cm, dakikada 100–120 hızla bastır. Ellerin göğsü çevreleyemiyorsa tek elinin topuğuyla bas.', art: 'infant-fingers' },
      { title: 'Çocukta tek ya da iki elle bas', text: '1 yaşından büyük çocukta bir elinin topuğunu göğsün ortasına koy; gerekirse iki el kullan. Göğsü yaklaşık 5 cm (derinliğin üçte biri) aşağı it ve tamamen geri gelmesine izin ver.', art: 'child-hand' },
      { title: '15 bası, 2 nefes', text: '15 bası ve 2 nefes şeklinde devam et. Nefes vermeyi bilmiyorsan ya da yapamıyorsan basılara ara vermeden devam et. OED gelirse hemen aç; varsa çocuk pedini kullan.', art: 'continue' },
    ],
    tips: [
      'Bebeği sallamak ya da baş aşağı tutmak kalbi çalıştırmaz; zarar verebilir.',
      'OED bebeklerde de kullanılabilir; çocuk pedi yoksa yetişkin pedlerini biri göğsün önüne, biri sırta gelecek şekilde yapıştır.',
      'Bir çocukta kalp masajı yapmaktan korkma: en büyük risk hiçbir şey yapmamaktır.',
    ],
  },
  {
    slug: 'heimlich-manevrasi',
    title: 'Boğulmada Heimlich manevrası nasıl yapılır?',
    seoTitle: 'Heimlich Manevrası Nasıl Yapılır?',
    description: 'Yiyecek kaçması ve boğulmada ne yapılır: sırta 5 vuruş, 5 karın basısı (Heimlich), bebekte göğüs basısı. Yetişkin, çocuk ve bebek için resimli rehber.',
    intro:
      'Yiyecek ya da bir cisim soluk borusunu tıkadığında kişi konuşamaz, öksüremez ve nefes alamaz; genellikle eliyle boğazını tutar. Dakikalar içinde bilincini kaybedebileceği için hızlı davranmak gerekir.',
    minutes: 2,
    steps: [
      { title: 'Öksürebiliyorsa öksürmesini iste', text: '"Boğuluyor musun?" diye sor. Konuşabiliyor ve güçlü öksürebiliyorsa tıkanma kısmidir: öksürmeye devam etmesini söyle, sırtına vurma, yanından ayrılma.', art: 'cough' },
      { title: 'Sırtına 5 sert vuruş', text: 'Konuşamıyor ya da nefes alamıyorsa yanına geç, bir elinle göğsünü destekleyip öne eğ. Diğer elinin topuğuyla iki kürek kemiğinin arasına 5 kez sert vur. Her vuruştan sonra cismin çıkıp çıkmadığına bak.', art: 'back-blows' },
      { title: '5 karın basısı (Heimlich)', text: 'Çıkmadıysa arkasına geç, kollarını beline dola. Bir elini yumruk yapıp göbeğin biraz üstüne, göğüs kemiğinin altına koy; diğer elinle yumruğunu kavra. Sert bir hareketle içeri ve yukarı doğru 5 kez çek.', art: 'thrust' },
      { title: 'Çıkana kadar dönüşümlü tekrarla', text: '5 sırt vuruşu ve 5 karın basısını cisim çıkana ya da kişi bilincini kaybedene kadar sırayla tekrarla. Karın basısı yapılan herkes sonradan mutlaka doktora görünmelidir.', art: 'thrust' },
      { title: 'Bebekte: sırt vuruşu ve göğüs basısı', text: '1 yaş altı bebeği yüzüstü, başı gövdesinden aşağıda olacak şekilde kolunun üstüne yatır ve kürek kemiklerinin arasına 5 kez vur. Sonra sırt üstü çevirip göğüs kemiğinin alt yarısına, kalp masajındaki gibi 5 kez bastır. Bebekte karın basısı yapma.', art: 'infant-back' },
      { title: "Bilincini kaybederse 112 ve kalp masajı", text: "Kişi bayılırsa dikkatlice yere yatır, 112'yi ara ve hemen kalp masajına başla. Her nefes vermeden önce ağzına bak; görünen bir cisim varsa çıkar, körlemesine parmak sokma.", art: 'collapse' },
    ],
    tips: [
      'Hamile ya da karın çevresi çok geniş kişilerde karın yerine göğüs kemiğinin alt yarısına geriye doğru bası uygula.',
      'Yalnızsan bir sandalye sırtına ya da masa kenarına karnını sertçe bastırarak kendine karın basısı uygulayabilirsin.',
      'Çocuklar için oyuncak parçaları, fındık, üzüm ve sert şekerler en sık boğulma nedenleridir.',
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
