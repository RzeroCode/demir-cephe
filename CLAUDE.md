# Demir Cephe: Claude Code notları

Telefonda oynanan, 2. Dünya Savaşı temalı küçük bir gerçek zamanlı taktik oyunu. Düz HTML, CSS ve ES modülleri; **derleme adımı, paket yöneticisi ve bağımlılık yok** (bunları ekleme). Dosya yapısı ve harita ekleme rehberi için `README.md`'ye bak.

## Şu anki durum (24 Aralık 2026)

Yayında: https://rzerocode.github.io/demir-cephe/ (GitHub Pages, `main` dalının kökü; `main`'e her push yayına çıkar).

- 5 ordu, 53 savaş: Kızıl Ordu ve Wehrmacht 12'şer, Japonya 11, ABD 10, Britanya 8. `only` alanı olan cepheyi tek ordu oynar.
- İtalya oynanmaz (kullanıcının kararı): yalnızca Kuzey Afrika'da Almanların yanında en çok üç birliği olur ve ansiklopedide sayfası vardır. `tools/check.mjs` denetler.
- Her cephenin görevi tarihe göre seçildi (`maps.js` içindeki `task()` adını verir): taarruz; savunma (`hold`: Stalingrad, Volokolamsk ve Ponıri, Bastogne, Arnhem ve Alam Halfa, Almanya'da El Alamein, Monte Cassino ve Sinyavino, Guadalcanal, Iwo Jima, Singapur ve Kohima'da savunan taraf, Okinava ve Peleliu); çifte hedef (`flag2`: Bagration, Tobruk, Leningrad, Slim Nehri); süreli taarruz (`lim`: Remagen, Singapur, Sittang); konvoy (`exit.trk`: Bastogne Koridoru); kuşatmadan çıkış (`exit`: Almanya'da Berlin ve Korsun, Japonya'da Mançurya).
- Japonya'nın 14 modeli var; yedisi 20 Aralık'ta belgeli oldukları cephelere eklendi: Tip 89 I-Go ve Tip 98 havanı Bataan'da (havan Iwo Jima'da da), Tip 88 uçaksavar topu Iwo Jima ve Okinava'da, Tip 4 Ho-Ro Okinava'da, Tip 94 dağ topu Kohima'da, Tip 92 tabur topu Guadalcanal'da, Rikusentai Saipan'da. Ho-Ni yalnızca Luzon'da savaştı; Luzon cephesi yapılırsa eklenebilir.
- Her ordunun kundağı motorlu obüsü var ve topçu sınıfındadır (`art`, Topçu düğmesiyle seçilir): SU-122 ve Wespe Prohorovka'da, ISU-152 Königsberg'de, M7 Priest Anzio ve Bastogne Koridoru'nda, Sexton Caen'de, Tip 4 Ho-Ro Okinava'da. Seyrek kalsınlar (kullanıcının isteği): yeni cepheye ancak belgeliyse ve çekili bir topun yerine koy. Daha hızlı ve dayanıklıdırlar, bu yüzden çekili toptan yavaş atarlar.
- Hava kuvvetleri (20 Aralık, kullanıcının isteği): özel güçten ayrı, sayılı sorti. `air.js` içindeki `AIR` her cephede iki tarafın sorti sayısını ve uçaklarını tarihe göre verir; yazılmayan taraf uçamaz (Berlin'de Almanlar, Hürtgen ve Remagen'de kapalı hava gibi). Saldırı 4 saniye önceden işaretlenir. Av uçağı saldırıyı tümüyle önler, uçaksavar (`aa`) yalnızca yarıya indirir: kullanıcı uçakların sıkıcı ve işe yaramaz olmamasını istedi, bunu bozma.
- Özel güçler: Kızıl Ordu Urra!, Britanya sis, ABD eş zamanlı atış (siper korumaz), Almanya karşı taarruz, Japonya bomba atar yaylımı (Sızma'nın yerine geldi).
- Beş hafif uçaksavar (`mg` türünde, obüs kadar yavaş yürür, yürürken ateş etmez; Topçu düğmesiyle seçilir, düşmanınki yerinden ayrılmaz): 37 mm 61-K, M45 dörtlü montaj, 40 mm Bofors, 2 cm Flakvierling, 20 mm Tip 98. Bir cephede her tarafta en çok bir tane (`check.mjs` denetler).
- Telefon arayüzü: tam ekran harita, kaydırma ve yakınlaştırma, birlik sayısını da gösteren grup düğmeleri, duraklatma ekranı, "Nasıl oynanır?", ansiklopedi.
- 24 Aralık'ta grafikler, arayüz ve dokunma kontrolleri yenilendi; kural ve içerik değişmedi. Yeni dokunma hareketleri: birliğe çift dokununca aynı modelin hepsi, basılı tutup sürükleyince alandaki birlikler seçilir; sol alttaki düğme seçimi bırakır.
- Kodla üretilen savaş sesleri ve menüde ordunun marşı.
- `sw.js` yeni sürümün tarayıcı önbelleğine takılmasını önler; kaldırma.

Açık konular:

- Kullanıcı Android telefonda, Chrome'da oynuyor (1080 × 2340, 411 × 891 CSS pikseli). 24 Aralık'ta birliklerin görünmediğini (düzeldi, ekran görüntüsüyle doğrulandı), haritanın yanlışlıkla kaydığını ve alttaki düğmelerin ekran dışında kaldığını bildirdi; son ikisi düzeltildi, telefonda yeniden denenmesi bekleniyor. iPhone'da hiç denenmedi (ses, çentik boşlukları); kalabalık Sovyet savaşlarında akıcılık doğrulanmadı.
- Zorluk cepheden cepheye tarihe göre değişir (`maps.js` içindeki `z`, 1-4; cephe seçerken yazar). En iyi botun kazanma oranı (100 oyun): kolay %88-99, orta %60-83, zor %38-62, çok zor %26-44 (20 Aralık, hava kuvvetleri ve yeni özel güçlerle). Kullanıcı 19 Aralık'ta bütün cepheleri kazandığını ve oyunun tekrar ettiğini söyledi; görev çeşitleri, Japonya ve yeni haritalar bunun için eklendi, onları henüz denemedi. Aynı gün isteği üzerine on cephe daha eklendi ve her zaman kazanılan kolay cepheler ile Stalingrad yeniden ayarlandı.
- 19 Aralık'ta eklenen cephe (son on tanesi dahil), Japon ve İtalyan birliği metinleri Wikipedia'dan kontrol edildi; daha eski metinler tek tek doğrulanmadı.
- Erika ve Kutsal Savaş'ın ABD'de telifi sürüyor olabilir; mağaza ya da gelir söz konusuysa önce kontrol edilmeli.

## Çalıştırma ve doğrulama

- `index.html` çift tıklayarak açılmaz (ES modülleri). `python tools/serve.py` çalıştır, `http://localhost:8000` aç. Windows'ta düz `http.server` `.js` türünü yanlış gönderir, modüller yüklenmez.
- Her değişiklikten sonra: `for f in js/*.js sw.js; do node --check $f; done` ve `node tools/check.mjs` (ansiklopedi ile marşlar; `TAMAM` yazmalı).
- Oyun mantığı ya da denge değiştirdiysen önce ve sonra `node tools/sim.mjs 30` çalıştır (tek cephe: `node tools/sim.mjs 30 pro`; cepheler ayrı süreçlerde paralel koşabilir). `tools/sim.html` yalnızca şerit botunu tarayıcıda çizimle birlikte bir kez oynatır.
- Görsel değişiklikte 360 × 740 ve 390 × 664 boyutunda ekran görüntüsü al ve bak (bu bilgisayarda Chrome yok; Playwright eklentisi ya da Edge var).
- Yayını doğrularken GitHub'ın derleme kaydına güvenme, commit numarasını geriden gösterebiliyor; yayındaki dosyayı depodakiyle karşılaştır.

## Mimari kuralları

- Bağımlılık yönü: `main → ui → game → terrain → state`; `sound.js` yalnızca `state`'e bağlıdır, `music.js` de `sound.js`'e. `game.js` **DOM'a dokunmaz**; oyun bitince `S.G.st = 'end'` olur, ekranı `ui.js` gösterir.
- Paylaşılan durum `js/state.js` içindeki `S` nesnesinde. `S.G` düz JSON kalmalı (Claude artifact önizlemesi `snapshot` ile saklıyor); içine fonksiyon, Set ya da döngüsel referans koyma.
- Sesler `js/sound.js` içinde Web Audio ile üretilir; ses dosyası ekleme. Oyun olayından `snd('ad', x, y)` çağır. Ses değiştirince `tools/sound.html` ile dinle; orada her satır `TAMAM` olmalı. Sesler 2. Dünya Savaşı'na uygun ve gerçekçi olmalı: bip, melodi gibi arcade sesleri kullanma; telefon hoparlörü için gövdeyi 300 Hz üstünde tut.
- Menü müziği `js/music.js` içinde: her ordunun tarihi marşı, çalgısal ve kodla çalınır. Notayı hafızadan değil basılı kaynaktan yaz; `node tools/check.mjs` ölçüleri denetler. Japonya'nın marşı Battotai'dir (kullanıcının seçimi; Yuki no Şingun'un ezgisi anlaşılmıyordu). `solo` ezgiyi öne çıkarır.
- Müttefik birlik: ordunun `al` alanı (ör. Wehrmacht'ta `it`) ve dizilişteki model adı yeter; birliği `game.js` içindeki `mk` kurar. `ally: 1` olan ordu menüde görünmez.
- Yetenek kullanılamıyorsa `useAb` `false` döner, bekleme süresi başlamaz (bomba atar yaylımı yakında piyade mangası yoksa kullanılamaz). `callAir` de sorti ya da süre yoksa `false` döner.
- `S.aim`: `true` özel güç, uçak adı hava saldırısı hedef bekliyor demektir.
- Veri koddan ayrı: tür değerleri `units.js`, ordular ve her modelin değerleri `factions.js` (`k`), görünüşler `looks.js`, haritalar `maps.js`, uçaklar ve sortiler `air.js`. Yeni içerik çoğunlukla bu dosyalara veri eklemektir.
- Birliğin kimliği adıdır (`u.n`, ör. `Panther`): değer, çizim ve ansiklopedi bu adla bulunur. Değeri `ST(u.f, u.t, u.n)` ile oku. İki araç aynı değerde ya da görünüşte olamaz; `tools/check.mjs` denetler. Çizim değiştirince `tools/units.html`'e bak.
- Birlik adı ekler ya da değiştirirsen `js/pedia.js`'e tarihi bilgisini de yaz ve `node tools/check.mjs` çalıştır. Yalnızca emin olduğun tarihi bilgiyi yaz.
- Koordinat sistemi 600 × 900. Oyuncu hep güneydedir (aşağıda). Taarruzda kuzeye saldırır; savunmada (`hold`) düşman kuzeyden gelir, dizilişteki `A` yine oyuncu, `D` yine düşmandır.
- Aynı arazide başka görev için haritayı kopyalama: `maps.js` sonundaki gibi `...MAPS.x` ile yay, savunmada `turn()` ile döndür.
- Birlik çizimi `render.js` içindeki `paint`'tedir; `prepare` onu tek bir ortak tuvale (`sheet`) bir kez çizer, karede yalnızca döndürülüp basılır (gölge `s`, enkaz `w`). Model başına ayrı tuval açma: telefonda ilkinden sonrakiler boş kalıyor, birlikler görünmüyordu. Ayrıntıyı `paint`'e ekle, `draw`'a değil. Uzaktan bakınca birlikler en çok 1,25 kat büyük çizilir; çarpışma ve menzil değişmez.
- Simgeler `index.html` başındaki `<symbol>`'lerdir; yenisini oraya ekle, `ui.js` içinde `ico('ad')` ile bas.
- Arazi her harita yüklendiğinde bir kez `terrain.js` içinde çizilir (`bake`); kalıcı izler (krater, palet) ayrı bir katmanda. Her karede sadece bu hazır katman çizilir, bunu bozma.

## Oyun ve içerik kuralları

- **Oyun özgündür.** Blitzkrieg'den ilham aldı ama onun adını, görsellerini, birimlerini ya da haritalarını kopyalama. Yeni ad, çizim ve içerik özgün olmalı. Tarihi olaylar, yer adları ve gerçek silah adları serbest.
- **Tüm oyun içi metinler Türkçe** ve doğal olmalı. Çeviri kokan ya da bozuk cümle bırakma (ör. "obüs" doğru, "köyü al bayrağı tut" gibi askerî telsiz dili değil). Yeni metni yazdıktan sonra yüksek sesle oku: bir Türk doğal söyler miydi?
- Kullanıcıya görünen her metin `esc()` ile HTML'e kaçırılarak basılır (`ui.js`); `innerHTML`'e ham metin koyma.
- Mobil öncelikli: 44 px'den küçük dokunma hedefi olmasın, ekran dönüşünde bozulma olmasın. Sayfa hiç kaymasın; yüksekliği `ui.js` içindeki `fit` ekranla sınırlar (Android Chrome tam ekranda `100dvh`'yi 56 piksel fazla verebiliyor), bu yüzden katmanlar `fixed` değil `body`'ye göre `absolute` olmalı; menüler 360 × 740 ve 390 × 664 ekrana kaydırmadan sığsın, oyun sırasında harita kalan bütün alanı doldursun.
- Harita dokunuşu `pointerup` ile emir verir; 24 pikselden uzun sürükleme kamerayı kaydırır, 0,25 saniye basılı tutup sürüklemek alan seçer (`S.box`), iki parmak yakınlaştırır. Kamera güneyde `PAD` kadar boşluğa kayabilir ki alttaki düğmelerin örttüğü birliklere dokunulabilsin. Ekran ↔ harita dönüşümü için `render.js` içindeki `toMap` kullan.

## Denge notları

- Düşman yapay zekâsı `game.js` içindeki `think()`: oyuncu gibi `tg`, `tx`, `ty` verir. Komşusunu uyarır, ateşi toplar, kendisini döven topçuya yürür, bayrağa girene yüklenir, takviyeler bitince genel taarruza geçer. Oyuncu savunuyorsa baştan taarruzdadır: yarısı bayrağa, yarısı yakınındaki birliğe yürür. Pasif kalmasın; `tools/check.mjs` denetler.
- Tip 98 havanı bilerek isabetsizdir (`spr` 90): 46 iken Iwo Jima'da ABD hiç kazanamıyordu. Patlama yarıçapı `bl` ile yazılır (varsayılan 30).
- Takviye sayısı `z` kadardır (en çok 3); ilki oyuncu bayrağa yaklaşınca hemen gelir. `waves` yazılan cephede dalgalar tek tek bellidir. Bayrak 20 saniyede alınır.
- Seçimi 30-60 oyunluk taramayla yapma: çok sayıda seçenek arasından şanslı çıkanı seçersin. Adayı 150 oyunla yeniden ölç.
- `sim.mjs` taarruzda dört, savunmada üç bot oynatır; savunmada `hücum` hiç emir vermez ve hiçbir cephede kazanmamalı. Kolay cepheyi `odak`la (acemi oyuncu), diğerlerini `usta`, `odak` ve `şerit`in en iyisiyle ayarla. Hedefler: kolay ≥ %85, orta ~%72, zor ~%48, çok zor ~%27. Her ordunun en az bir kolay cephesi olsun.
- Savunan tarafın mevzi bonusu `DEF` içinde (%35 can, %20 hasar); savunma görevinde oyuncunundur. Bunu değiştirmek tüm haritaları etkiler; önce `node tools/sim.mjs 30` çalıştır.
- Cephe zorluğunu birlik değeriyle değil, o cephenin `A`, `D`, `xs` ve `xd` dizilişiyle ayarla. Sonuç çok duyarlı: tek birlik, hatta listedeki sırası (bot şeridi `id`'ye göre seçer) oranı onlarca puan oynatabilir; her adımı ölç.
- Yalnızca `şerit` kazanıyorsa cephe hedefte görünse de oyuncuya haksız zordur: `usta` ya da `odak` da kazanabilmeli. `şerit`i sabit savunma değil, güçlü takviye (`wave`) durdurur (Seelow).
- Küçük eklemede yalnızca değişen cepheyi ölç; bütün cepheleri ancak genel bir kural değişince ölç.
- Sorti sayısı (`air.js`) da ayar aracıdır: tek sorti oranı 20-30 puan oynatabilir.
- Tek oyun şansa bağlıdır, ona bakıp karar verme. `A` ve `D` iki ordu için ortaktır, tek tarafı ayarlamak için `xs` ya da `xd` kullan.
- Kızıl Ordu'nun gücü sayısındadır (`factions.js` içindeki `ex`): fazladan birlik ve 40. saniyede gelen ikinci kademe. Cephe sayıları dengeli kalsın: Kızıl Ordu ve Wehrmacht eşit, hiçbir ordu 8'in altında değil (`tools/check.mjs` denetler).
- Savunma cephesinde düşman topçusunun geliş zamanı belirleyicidir: baştan varsa bot hiç kazanamaz, hiç yoksa bekleyen oyuncu kazanır. Topçuyu ikinci dalgaya koyup sonra birlik sayısıyla ayarla (Singapur savunması 20 Aralık'ta böyle düzeldi).
- Oyuncunun birliğini bayrağın ya da çıkışın 170 birim yakınında başlatma: düşman onu bayrağa girmiş sayar, hepsi baştan hücuma geçer (Korsun'daki Panther bu yüzden uzakta bekler; bot onu ilk birlik çıkana kadar oynatmaz).
- Bot gerçek oyuncudan zayıf, sayılara temkinli bak.

## Sonraki fikirler (öncelik sırasız)

- Sefer: cepheler tarih sırasıyla bağlanır, sağ kalan birlik tecrübe kazanıp sonrakine geçer (kullanıcı sıraya koydu).
- Mühimmat ve ikmal.
- Kullanıcı istemedi, önerme: yıldız ve kayıt, kuvvet seçimi, sis ve gece.

## Önizleme

Claude'daki artifact sürümü bu deponun eski bir önizlemesi olabilir; gerçek kaynak bu depodur.
