# Demir Cephe: Claude Code notları

Telefonda oynanan, 2. Dünya Savaşı temalı küçük bir gerçek zamanlı taktik oyunu. Düz HTML, CSS ve ES modülleri; **derleme adımı, paket yöneticisi ve bağımlılık yok** (bunları ekleme). Dosya yapısı ve harita ekleme rehberi için `README.md`'ye bak.

## Çalıştırma ve doğrulama

- `index.html` çift tıklayarak açılmaz (ES modülleri). Depo kökünde `python3 -m http.server 8000` çalıştır, `http://localhost:8000` aç. Windows'ta Python `.js` dosyalarını `text/plain` gönderebilir ve modüller yüklenmez (sim "çalışıyor…"da kalır); o zaman `SimpleHTTPRequestHandler.extensions_map`'e `.js: text/javascript` ekleyerek sun.
- Her değişiklikten sonra `node --check js/*.js` ile sözdizimini kontrol et.
- Oyun mantığı ya da denge değiştirdiysen `tools/sim.html` ile botu çalıştır: bütün cepheleri oynanabilir her taraf için baştan sona oynar ve sonucu yazar. Headless örnek: `google-chrome --headless=new --no-sandbox --virtual-time-budget=60000 --dump-dom http://localhost:8000/tools/sim.html`. Önce/sonra çıktıyı karşılaştır, bir tarafın ya da haritanın tek hamlede kazanılır ya da kazanılamaz hâle gelmediğini doğrula.
- Görsel değişiklikte telefon boyutunda (≈420 × 900) ekran görüntüsü al ve bak.

## Mimari kuralları

- Bağımlılık yönü: `main → ui → game → terrain → state`. `game.js` **DOM'a dokunmaz**; oyun bitince `S.G.st = 'end'` olur, ekranı `ui.js` gösterir.
- Paylaşılan durum `js/state.js` içindeki `S` nesnesinde. `S.G` düz JSON kalmalı (Claude artifact önizlemesi `snapshot` ile saklıyor); içine fonksiyon, Set ya da döngüsel referans koyma.
- Sesler `js/sound.js` içinde Web Audio ile üretilir; ses dosyası ekleme. Oyun olayından `snd('ad', x, y)` çağır. Ses değiştirince `tools/sound.html` ile dinle; orada her satır `TAMAM` olmalı. Sesler 2. Dünya Savaşı'na uygun ve gerçekçi olmalı: bip, melodi gibi arcade sesleri kullanma; telefon hoparlörü için gövdeyi 300 Hz üstünde tut.
- Menü müziği `js/music.js` içinde: her ordunun tarihi marşı, çalgısal ve kodla çalınır. Notayı hafızadan değil basılı kaynaktan yaz; `node tools/check.mjs` ölçüleri denetler.
- Veri koddan ayrı: birlik değerleri `units.js`, ordular `factions.js`, haritalar `maps.js`. Yeni içerik çoğunlukla bu üç dosyaya veri eklemektir.
- Birlik adı ekler ya da değiştirirsen `js/pedia.js`'e tarihi bilgisini de yaz ve `node tools/check.mjs` çalıştır. Yalnızca emin olduğun tarihi bilgiyi yaz.
- Koordinat sistemi 600 × 900. Oyuncu güneyden (aşağıdan) kuzeye saldırır, düşman savunur.
- Arazi her harita yüklendiğinde bir kez `terrain.js` içinde çizilir (`bake`); kalıcı izler (krater, palet) ayrı bir katmanda. Her karede sadece bu hazır katman çizilir, bunu bozma.

## Oyun ve içerik kuralları

- **Oyun özgündür.** Blitzkrieg'den ilham aldı ama onun adını, görsellerini, birimlerini ya da haritalarını kopyalama. Yeni ad, çizim ve içerik özgün olmalı. Tarihi olaylar, yer adları ve gerçek silah adları serbest.
- **Tüm oyun içi metinler Türkçe** ve doğal olmalı. Çeviri kokan ya da bozuk cümle bırakma (ör. "obüs" doğru, "köyü al bayrağı tut" gibi askerî telsiz dili değil). Yeni metni yazdıktan sonra yüksek sesle oku: bir Türk doğal söyler miydi?
- Kullanıcıya görünen her metin `esc()` ile HTML'e kaçırılarak basılır (`ui.js`); `innerHTML`'e ham metin koyma.
- Mobil öncelikli: 44 px'den küçük dokunma hedefi olmasın, ekran dönüşünde bozulma olmasın. Sayfa hiç kaymasın; menüler 360 × 740 ve 390 × 664 ekrana kaydırmadan sığsın, oyun sırasında harita kalan bütün alanı doldursun.
- Harita dokunuşu `pointerup` ile emir verir; 12 pikselden uzun sürükleme kamerayı kaydırır, iki parmak yakınlaştırır. Ekran ↔ harita dönüşümü için `render.js` içindeki `toMap` kullan.

## Denge notları

- Savunan tarafın (yapay zekâ) mevzi bonusu `DEF` içinde (%35 can, %20 hasar). Bunu değiştirmek tüm haritaları etkiler; önce `tools/sim.html` çalıştır.
- Denge ölçümü: `node tools/sim.mjs 30 [harita]` botu her taraf için 30 kez oynatır. Tek oyun şansa bağlıdır, karar verme. `A` ve `D` iki ordu için ortaktır; birine ekleme yapınca öbür tarafı da ölç.
- Kızıl Ordu'nun gücü sayısındadır (`factions.js` içindeki `ex`): fazladan birlik ve 40. saniyede gelen ikinci kademe. Cephe sayıları dengeli kalsın: Britanya dışındakiler eşit.
- Bot gerçek oyuncudan zayıf, sayılara temkinli bak.

## Sonraki fikirler (öncelik sırasız)

- Sis (fog of war), birlik seviyesi/deneyim, mühimmat ve ikmal.
- Haritaya özel tarihi senaryolar ve birden fazla hedef.
- Yeni ordular (Japonya, İtalya, Fransa) ve haritalar (Midway, Leningrad, Kasserine).

## Önizleme

Claude'daki artifact sürümü bu deponun eski bir önizlemesi olabilir; gerçek kaynak bu depodur.
