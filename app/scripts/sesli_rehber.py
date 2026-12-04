# Sesli kalp masajı rehberi kayıtlarını üretir: public/ses/<dil>/<kimlik>.mp3
# Kullanım: python scripts/sesli_rehber.py   (gerekli: pip install edge-tts)
# Kimlikler src/components/EmergencyMode.tsx içindeki voiceLine() ile aynı olmalı.
import asyncio, os
import edge_tts

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'ses')

SESLER = {'tr': 'tr-TR-AhmetNeural', 'en': 'en-US-BrianNeural', 'ar': 'ar-SA-HamedNeural'}

METIN = {
    'baslangic': {
        'tr': "Kalp masajına başla. Bir elinin topuğunu göğsün ortasına koy, diğer elini üstüne kenetle. Kollarını dik tut, göğsü beş altı santim it ve tamamen geri gelmesine izin ver. Her bip sesinde bas.",
        'en': "Start chest compressions. Heel of one hand on the centre of the chest, other hand on top. Arms straight, push five to six centimetres and let the chest come back up. Push on every beep.",
        'ar': "ابدأ الضغط على الصدر. ضع راحة يدك في منتصف الصدر واليد الأخرى فوقها. ذراعان مستقيمتان، اضغط خمسة سنتيمترات واترك الصدر يرتفع. اضغط مع كل صفارة.",
    },
    'otuz_ilk': {
        'tr': "Otuz. İlk yardım eğitimin varsa ağzının içine bak, baş-çene pozisyonu ver ve iki kurtarıcı nefes ver. Eğitimin yoksa ara vermeden basmaya devam et.",
        'en': "Thirty. If you are trained, check the mouth, tilt the head back, lift the chin and give two rescue breaths. If not, keep pushing without stopping.",
        'ar': "ثلاثون. إذا كنت مدرّباً فافحص الفم، وأمِل الرأس للخلف وارفع الذقن، وأعطِ نفَسين. وإلا فواصل الضغط دون توقف.",
    },
    'altmis': {
        'tr': "Güçlü ve hızlı basmaya devam et. Göğsün her seferinde tamamen geri gelsin.",
        'en': "Keep pushing hard and fast. Let the chest come all the way back up each time.",
        'ar': "واصل الضغط بقوة وسرعة. اترك الصدر يرتفع بالكامل في كل مرة.",
    },
    'doksan': {
        'tr': "Yüz on iki aranmadıysa şimdi hoparlörden ara ya da yanındakine arat. Basmayı bırakma.",
        'en': "If no one has called the emergency number yet, call now on speaker or ask someone to call. Don't stop pushing.",
        'ar': "إذا لم يتصل أحد بالإسعاف بعد، فاتصل الآن عبر مكبر الصوت أو اطلب من أحد أن يتصل. لا تتوقف عن الضغط.",
    },
    'bir_dakika': {
        'tr': "Bir dakika oldu. Şok cihazı geldiyse kalp masajını bırak, cihazı aç ve pedleri çıplak göğse yapıştır. Cihazın sesli talimatlarını izle, analiz sırasında kimse dokunmasın.",
        'en': "One minute. If the defibrillator has arrived, stop compressions, turn it on and attach the pads to the bare chest. Follow its voice prompts and don't touch the person during analysis.",
        'ar': "مرّت دقيقة. إذا وصل جهاز الصدمات فأوقف الضغط، وشغّل الجهاز وألصق الوسادتين على الصدر العاري. اتبع تعليماته الصوتية ولا تلمس الشخص أثناء التحليل.",
    },
    'otuz': {
        'tr': "Otuz. Devam et.",
        'en': "Thirty. Keep going.",
        'ar': "ثلاثون. واصل.",
    },
    'iki_dakika': {
        'tr': "İki dakika oldu. Yorulduysan yanındakiyle hemen yer değiştir, ara vermeden devam edin. Kişi uyanıp normal nefes alana ya da sağlık ekibi gelene kadar durma.",
        'en': "Two minutes. If you are tired, swap with someone right away and keep going without a break. Don't stop until the person wakes up and breathes normally, or help arrives.",
        'ar': "مرّت دقيقتان. إذا تعبت فبدّل فوراً مع شخص آخر وواصلوا دون توقف. لا تتوقف حتى يستيقظ الشخص ويتنفس طبيعياً أو يصل المسعفون.",
    },
}


async def main():
    for dil, ses in SESLER.items():
        os.makedirs(os.path.join(KOK, dil), exist_ok=True)
        for kimlik, m in METIN.items():
            yol = os.path.join(KOK, dil, kimlik + '.mp3')
            await edge_tts.Communicate(m[dil], ses, rate='+5%' if dil == 'tr' else '+0%').save(yol)
            print(yol)


asyncio.run(main())
