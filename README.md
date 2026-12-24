# Demir Cephe

Telefonda oynanabilen, 2. Dünya Savaşı temalı küçük bir gerçek zamanlı taktik oyunu. Üs kurma yok: birliklerini seç, yürüt, saldır; cephesine göre hedefi ele geçir ya da savun.

- **5 ordu:** Kızıl Ordu, ABD Ordusu, Britanya Ordusu, Wehrmacht, Japon Ordusu. Her birinin kendine özgü birlikleri, özellikleri ve özel yeteneği var. Kuzey Afrika'da Almanların yanında birkaç İtalyan birliği de savaşır.
- **53 tarihi savaş:** Kızıl Ordu ve Wehrmacht 12'şer, Japonya 11, ABD 10, Britanya 8 cephede oynanır; Moskova'dan Omaha'ya, Tobruk'tan Guadalcanal'a.
- **Hava kuvvetleri:** 35 tarihi uçak, dört görev (pike, alçak taarruz, bombardıman, av). Her cephede sorti sayısı ve uçaklar tarihe göre belirlenir; av uçağı saldırıyı önler, uçaksavar zayıflatır.
- **6 görev türü:** taarruz, savunma, çifte hedef, süreli taarruz, konvoy ve kuşatmadan çıkış. Hangi cephede hangisinin oynanacağını tarih belirler.
- **Dokunmatik kontroller:** dokun, grup düğmesine bas, çift dokunup aynı modeli ya da basılı tutup sürükleyerek alanı seç; sürükleyerek kaydır, iki parmakla yakınlaştır.
- **Bağımlılık yok:** düz HTML, CSS ve ES modülleri. Derleme adımı yok.

## Çalıştırma

ES modülleri `file://` üzerinden yüklenmez, bu yüzden dosyayı çift tıklayarak açma. Yerel bir sunucu kullan:

```bash
python tools/serve.py
```

Sonra tarayıcıda `http://localhost:8000` adresini aç. GitHub Pages'te ek bir ayar gerekmeden çalışır.

## Dosya yapısı

```
index.html        sayfa iskeleti
css/style.css     tüm stiller
sw.js             yeni sürümün önbelleğe takılmadan açılması
js/main.js        giriş noktası, oyun döngüsü
js/state.js       modüller arası paylaşılan durum (S) ve toast()
js/units.js       türlerin temel değerleri (T), hasar tablosu (M), savunma bonusu (DEF)
js/factions.js    ordular: renkler, birlik adları, her modelin değerleri (k), özel yetenekler
js/air.js         uçaklar (PLANES), görevleri (ROLE) ve cephelerin sorti tablosu (AIR)
js/looks.js       her modelin kuşbakışı görünüşü (gövde, taret, namlu) ve uçaklar (WING)
js/maps.js        haritalar: arazi, birlik dizilişleri, takviyeler
js/pedia.js       ansiklopedi: birliklerin ve uçakların tarihi bilgileri
js/terrain.js     arazi sorguları (orman, nehir, mayın…) ve zemin çizimi
js/game.js        oyun mantığı: yapay zekâ, atış, yetenekler, ele geçirme
js/render.js      kamera, birlik sprite'ları, efektler, uçaklar
js/sound.js       ses efektleri (Web Audio ile üretilir, dosya yok)
js/music.js       menü müziği: orduların marşları, notadan çalınır
js/ui.js          menüler, üst bilgi, butonlar, dokunma girişi
tools/            yerel sunucu, denge ölçümü (sim), içerik denetimi (check), birlik çizimleri (units) ve ses deneme sayfaları
```

Bağımlılık yönü: `main → ui → game → terrain → state`. `game.js` DOM'a dokunmaz; oyun bittiğinde `S.G.st = 'end'` olur ve sonuç ekranını `ui.js` gösterir.

## Sık yapılan değişiklikler

**Denge ayarı:** `js/units.js` içindeki `T` (temel değerler), `M` (kim kime ne kadar hasar verir) ve `DEF` (savunan tarafın bonusu). Cephenin zorluğu `maps.js` içindeki `z`, `xs` ve `xd` ile ayarlanır; `node tools/sim.mjs 30` dört ayrı botla ölçer. Savunma ve diğer görevlerde aynı iş `A`, `D` ve `waves` ile yapılır.

**Tek bir modelin değerleri:** `js/factions.js` içinde ilgili ordunun `k` listesi. Örneğin `'Panther': { hp: 195, spd: 31 }`; yazılmayan değer `T`'den gelir. Anahtar, birliğin oyundaki adıdır.

**Yeni model** (ör. haritaya özel bir tank): `js/maps.js` içinde `nm` ile adını ver, `factions.js` (`k`), `looks.js` ve `pedia.js`'e aynı adla ekle. `node tools/check.mjs` eksikleri bulur, `tools/units.html` bütün çizimleri yan yana gösterir.

**Yeni uçak:** `js/air.js` içinde `PLANES`'e değerlerini, `AIR`'de en az bir cepheye adını yaz; `looks.js` (`WING`) ve `pedia.js` (`AIRPEDIA`) içine aynı adla ekle. Av uçağı ancak karşı tarafın saldırı uçağı olan cepheye yazılır.

**Uçaksavar:** `factions.js` içinde birliğin `aa: [düşürme olasılığı, menzil]` değeri yeter. Dizilişe model adıyla yazılır: `['mg', 215, 180, '2 cm Flakvierling']`; bir tarafta en çok bir hafif uçaksavar olur. Hafif olanlar yavaşça yer değiştirebilir, 88 mm Flak ve Tip 88 yerinde kalır.

**Müttefik birlik:** ordunun `al` alanı müttefikini gösterir (Wehrmacht için `it`). Dizilişte o müttefikin modelinin adını yazman yeter: `['tank', 390, 350, 'M13/40']`. `ally: 1` olan ordu oynanmaz, yalnızca ansiklopedide görünür.

**Yeni harita:** `js/maps.js` içindeki `MAPS` nesnesine yeni bir anahtar ekle. En kısa yol, var olan bir haritayı kopyalayıp değiştirmek. Zorunlu alanlar:

| Alan | Anlamı |
|---|---|
| `n`, `y`, `b`, `obj` | ad, tarih, kısa açıklama, hedefin adı |
| `s` | iki ordu, ör. `['uk', 'de']` |
| `g`, `fc`, `rot` | zemin rengi, tarla renkleri, tarla eğimi |
| `roads`, `forests`, `houses`, `hedges` | arazi (boş dizi olabilir) |
| `river`, `hill` | `null` olabilir |
| `flag` | hedef bayrağı konumu |
| `A`, `D` | saldıran ve savunan birlikler: `[tür, x, y]`; aynı türün ikinci modeli için sona adı yazılır: `['tank', 300, 785, 'M4A1(76) Sherman']` |
| `z` | oyuncunun ordusuna göre zorluk, ör. `{ su: 3, de: 2 }` (1 kolay, 4 çok zor); takviye sayısını da belirler |
| `wave`, `wt` | takviye birlikleri ve ilkinin en geç geliş saniyesi (oyuncu bayrağa yaklaşırsa hemen gelir) |
| `hold` | savunma görevi: bayrağı bu kadar saniye koru. Düşman (`D`) kuzeyden saldırır, mevzi bonusu oyuncunundur |
| `lim` | süreli taarruz: bayrağı bu kadar saniyede al |
| `flag2` | çifte hedef: `{ x, y, n }` ikinci bayrak, ikisi de alınır |
| `exit` | `{ n }`: en az n birlik `flag` noktasından çıkar; `{ n, trk: 1 }`: en az n konvoy kamyonu (`trk`) oraya ulaşır |
| `palm`, `pine`, `hs`, `strip` | isteğe bağlı görünüş: palmiyeli ya da çam ormanı, ev biçimi, pist ya da kort `[x, y, w, h, renk]`; donmuş nehir için `river` içinde `ice: 1` |
| `waves`, `wi` | `wave` yerine sırayla gelen ayrı dalgalar ve aralarındaki saniye; birlik `[tür, x, y, model]`, `y` yazılırsa yandan ya da arkadan gelebilir |
| `only` | isteğe bağlı: cepheyi yalnızca bu ordu oynar |
| `xs`, `xd` | isteğe bağlı: oyuncu belli bir orduysa saldırana (`xs`) ya da savunana (`xd`) eklenen birlikler |

Koordinat sistemi 600 × 900; oyuncu hep güneydedir (aşağıda). Var olan bir arazide yeni görev için `maps.js` sonundaki örnekler gibi haritayı yay (`...bas`), savunmada `turn()` ile 180° döndür.

**Yeni birlik türü:** `units.js` içinde `T` ve `M`'ye ekle, `factions.js` içinde orduların `u` listesine adını yaz, `render.js` içindeki `unit()` fonksiyonuna çizimini ekle.
