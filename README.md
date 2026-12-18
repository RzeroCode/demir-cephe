# Demir Cephe

Telefonda oynanabilen, 2. Dünya Savaşı temalı küçük bir gerçek zamanlı taktik oyunu. Üs kurma yok: birliklerini seç, yürüt, saldır ve kuzeydeki hedefi ele geçir.

- **4 ordu:** Kızıl Ordu, ABD Ordusu, Britanya Ordusu, Wehrmacht. Her birinin kendine özgü birlikleri, özellikleri ve özel yeteneği var.
- **19 tarihi cephe:** Kızıl Ordu, ABD ve Wehrmacht 7'şer, Britanya 5 cephede oynanır; Moskova'dan Omaha'ya, Tobruk'tan Berlin'e.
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
js/looks.js       her modelin kuşbakışı görünüşü (gövde, taret, namlu)
js/maps.js        haritalar: arazi, birlik dizilişleri, takviyeler
js/pedia.js       ansiklopedi: birliklerin tarihi bilgileri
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

**Denge ayarı:** `js/units.js` içindeki `T` (temel değerler), `M` (kim kime ne kadar hasar verir) ve `DEF` (savunan tarafın bonusu). Cephenin zorluğu `maps.js` içindeki `z`, `xs` ve `xd` ile ayarlanır; `node tools/sim.mjs 30` dört ayrı botla ölçer.

**Tek bir modelin değerleri:** `js/factions.js` içinde ilgili ordunun `k` listesi. Örneğin `'Panther': { hp: 195, spd: 31 }`; yazılmayan değer `T`'den gelir. Anahtar, birliğin oyundaki adıdır.

**Yeni model** (ör. haritaya özel bir tank): `js/maps.js` içinde `nm` ile adını ver, `factions.js` (`k`), `looks.js` ve `pedia.js`'e aynı adla ekle. `node tools/check.mjs` eksikleri bulur, `tools/units.html` bütün çizimleri yan yana gösterir.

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
| `only` | isteğe bağlı: cepheyi yalnızca bu ordu oynar |
| `xs`, `xd` | isteğe bağlı: oyuncu belli bir orduysa saldırana (`xs`) ya da savunana (`xd`) eklenen birlikler |

Koordinat sistemi 600 × 900; oyuncu güneyden (aşağıdan) kuzeye saldırır.

**Yeni birlik türü:** `units.js` içinde `T` ve `M`'ye ekle, `factions.js` içinde orduların `u` listesine adını yaz, `render.js` içindeki `unit()` fonksiyonuna çizimini ekle.
