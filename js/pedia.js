// Ansiklopedi: birliklerin tarihi bilgileri. Anahtar, birliğin factions.js (u) ya da maps.js (nm) içindeki adıdır.
// y: dönem, s: teknik bilgiler, d: açıklama. Yeni birlik adı ekleyince buraya da yaz; tools/check.mjs eksikleri bulur.
import { F } from './factions.js';
import { MAPS } from './maps.js';

export const PEDIA = {
  su: {
    'Piyade mangası': { y: '1941–1945', s: 'Mosin-Nagant tüfeği, PPŞ-41, DP-27', d: 'Manganın temel silahı Mosin-Nagant tüfeği, ateş desteği DP-27 hafif makineli tüfeğiydi. Savaş ilerledikçe PPŞ-41 makineli tabancaları çoğaldı ve Stalingrad’ın sokak çatışmalarında büyük üstünlük sağladı.' },
    'Maxim takımı': { y: '1910 modeli', s: '7,62 mm · su soğutmalı · dakikada yaklaşık 600 atış', d: 'Çarlık döneminden kalan bu ağır makineli tüfek, tekerlekli kundağıyla birlikte 60 kilodan ağırdı. Taşıması zordu ama su soğutması sayesinde uzun süre aralıksız ateş edebiliyordu.' },
    'T-34/76': { y: '1940', s: '76,2 mm top · 4 kişi · yaklaşık 53 km/sa', d: 'Eğimli zırhı, güçlü topu ve geniş paletleriyle 1941’de Alman birliklerini şaşırttı. Çamurda ve karda rahat ilerliyordu; basit yapısı sayesinde çok büyük sayılarda üretildi.' },
    'KV-1': { y: '1939', s: '76,2 mm top · 5 kişi · yaklaşık 45 ton', d: 'Savaşın ilk aylarında çoğu Alman tanksavar topu zırhını delemedi. Haziran 1941’de Raseiniai yakınlarında tek bir KV tankı, Alman ilerleyişini yaklaşık bir gün oyaladı. Ağırlığı yüzünden yavaştı ve sık arızalanıyordu.' },
    'SU-122': { y: '1943', s: '122 mm obüs · T-34 gövdesi', d: 'Piyadeye yakından destek vermek için T-34’ün gövdesine ağır bir obüs yerleştirildi. 638 tane yapıldı. Prohorovka’da 1446. Alay’ın elinde 12 tane vardı; bunların sekizi savaşın ilk günü yok edildi.' },
    'ISU-152': { y: '1943', s: '152 mm obüs-top · IS tankının gövdesi', d: 'Beton sığınakları ve binaları yıkmakta çok işe yarıyordu. Budapeşte, Königsberg ve Berlin sokaklarında piyadeyle birlikte ilerledi; piyade onu Panzerfaust’lu askerlerden koruyordu.' },
    'Katyuşa': { y: '1941', s: 'BM-13 · 16 adet 132 mm roket · menzil yaklaşık 8,5 km', d: 'Kamyon üzerine kurulu roketatar ilk kez Temmuz 1941’de Orşa’da ateşlendi. Saniyeler içinde geniş bir alanı vurup yer değiştirebiliyordu. Uğultusu yüzünden Alman askerleri ona “Stalin’in orgu” dedi.' },
    'ZiS-3 topu': { y: '1942', s: '76,2 mm · menzil yaklaşık 13 km · 1,2 ton', d: 'Hem sahra topu hem tanksavar olarak kullanılan hafif ve güvenilir bir toptu. 100 binden fazla üretildi ve savaşın en çok üretilen toplarından biri oldu.' },
    'T-34/85': { y: '1944', s: '85 mm top · 5 kişi · 32 ton', d: 'Tiger ve Panther tanklarına karşı T-34’e daha büyük bir taret ve 85 mm’lik top takıldı. Beşinci mürettebat sayesinde komutan artık topla uğraşmıyor, savaşı yönetebiliyordu.' },
    'SU-85': { y: '1943–1945', s: '85 mm top · 4 kişi · T-34 gövdesi', d: 'T-34 gövdesine kurulan taretsiz tank avcısı. Topu, 85 mm’lik uçaksavardan türetildi. 1943 sonbaharında cepheye çıktı ve Kiev çevresindeki savaşlarda yaygın olarak kullanıldı. T-34/85 aynı güçte bir topla gelince üretimde yerini SU-100’e bıraktı.' },
    'IS-2': { y: '1944', s: '122 mm top · 4 kişi · 46 ton', d: 'Tahkimatları yarmak için tasarlanan ağır tank. 122 mm’lik mermisi binaları yıkacak güçteydi, ancak iki parçalı mühimmatı yüzünden yavaş dolduruluyordu ve yalnızca 28 mermi taşıyordu.' }
  },
  us: {
    'Piyade mangası': { y: '1941–1945', s: '12 kişi · M1 Garand, BAR', d: 'ABD, yarı otomatik tüfeği piyadesinin standart silahı yapan tek büyük orduydu. Sekiz mermilik M1 Garand, sürgülü tüfek kullanan rakiplerine karşı belirgin bir atış hızı üstünlüğü sağladı.' },
    'Browning takımı': { y: '1919 modeli', s: 'M1919A4 · 7,62 mm · hava soğutmalı', d: 'Su soğutmalı modellerden çok daha hafif olduğu için ilerleyen piyadeye ayak uydurabiliyordu. Sehpa üzerinde piyadeyi destekledi, tanklara ve araçlara da takıldı.' },
    'M4 Sherman': { y: '1942', s: '75 mm top · 5 kişi · yaklaşık 30 ton', d: 'Yaklaşık 49 bin adet üretilen Sherman, Batılı Müttefiklerin ana tankıydı. Tiger’a karşı zayıftı ama güvenilirdi, kolay onarılıyordu ve her cepheye yetecek kadar çoktu.' },
    'M4A1(76) Sherman': { y: '1944', s: '76 mm uzun top · 5 kişi · M4A1(76)W', d: 'Sherman’a daha büyük bir taret ve zırhı daha iyi delen uzun namlulu bir top takıldı. İlk kez Temmuz 1944’te, Saint-Lô yakınındaki Kobra Harekâtı’nda savaştı. Aynı topu taşıyan M4A3(76)W de Ardenler’de kullanıldı.' },
    'M10 tank avcısı': { y: '1942', s: '76,2 mm top · 5 kişi · yaklaşık 30 ton', d: 'Sherman gövdesine üstü açık bir taret ve güçlü bir tanksavar topu yerleştirilerek yapıldı. Görüşü iyiydi, fakat mürettebat havan ve keskin nişancı ateşine açıktı.' },
    'M7 Priest': { y: '1942', s: '105 mm obüs · M3 orta tankının gövdesi · üstü açık', d: 'Tanklarla birlikte ilerleyebilen topçuydu; her ABD zırhlı tümeninde üç taburu vardı. Makineli tüfek yuvası kilise kürsüsüne benzediği için İngilizler ona “Priest” (rahip) dedi.' },
    '105 mm obüs': { y: '1941', s: 'M2A1 · menzil yaklaşık 11 km · 2,3 ton', d: 'ABD tümenlerinin ana topçu silahı. Gelişmiş telsiz ağı ve hesap yöntemleri sayesinde ayrı bataryaların mermileri aynı hedefe aynı anda düşürülebiliyordu.' },
    '57 mm tanksavar': { y: '1942', s: 'M1 · 57 mm · yaklaşık 1,2 ton', d: 'İngiliz 6 librelik topunun ABD’de üretilen türü. Normandiya’da orta tanklara karşı iş gördü, fakat Tiger ve Panther’in ön zırhına karşı çoğu zaman yetersiz kaldı.' },
    'Ranger mangası': { y: '6 Haziran 1944', s: 'M1 Garand, BAR, bangalor torpidosu', d: 'Özel eğitimli hücum birlikleri. Omaha Sahili’nde tıkanan ilerleyişi yeniden başlatanlar arasındaydılar; bir bölümü de Pointe du Hoc’un dik kayalıklarına halat ve merdivenlerle tırmandı.' },
    'M3 Stuart': { y: '1941', s: '37 mm top · 4 kişi · yaklaşık 58 km/sa', d: 'Küçük toplu ama hızlı ve güvenilir bir hafif tanktı. Kuzey Afrika’da İngiliz mürettebat ona “Honey” adını taktı. Aralık 1941’de Filipinler’de Japon tanklarıyla çarpışan ilk Amerikan tankı oldu.' },
    'Deniz piyadesi mangası': { y: '1942–1945', s: 'Springfield ve M1 Garand tüfekleri, BAR', d: '1. Deniz Piyade Tümeni Ağustos 1942’de Guadalcanal’a çıktı ve havaalanını aylarca savundu. Deniz piyadeleri Pasifik’te adadan adaya ilerledi; Şubat 1945’te Iwo Jima’ya çıktılar.' },
    'GMC kamyonu': { y: '1941–1945', s: 'CCKW · 2,5 ton · 6 tekerlekten çekiş', d: 'ABD ordusunun temel yük kamyonuydu; yarım milyondan fazla üretildi. Cepheye yakıt, cephane ve yiyecek taşıdı, 1944 yazında Fransa’daki “Red Ball Express” ikmal hattının belkemiği oldu.' },
    'M18 Hellcat': { y: '1944', s: '76 mm top · 5 kişi · 80 km/sa’in üzerinde', d: 'Savaşın en hızlı paletli zırhlı aracı. Zırhı çok inceydi; vurup yer değiştirerek hayatta kalıyordu. 705. Tank Avcısı Taburu’nun Hellcat’leri Bastogne savunmasında savaştı.' }
  },
  uk: {
    'Piyade mangası': { y: '1939–1945', s: '10 kişi · Lee-Enfield, Bren', d: 'On mermilik Lee-Enfield, sürgülü tüfekler arasında en seri atanlardandı. Manga, isabetiyle tanınan Bren hafif makineli tüfeğinin çevresinde savaşırdı.' },
    'Vickers takımı': { y: '1912', s: '7,7 mm · su soğutmalı · dakikada yaklaşık 500 atış', d: 'Dayanıklılığıyla ünlü bu makineli tüfek iki dünya savaşında da kullanıldı. Su soğutması sayesinde saatlerce ateş edebiliyor, topçu gibi görünmeyen hedefleri de baskı altına alabiliyordu.' },
    'Cromwell': { y: '1944', s: '75 mm top · 5 kişi · yaklaşık 60 km/sa', d: 'Rolls-Royce Meteor motoru, Spitfire uçağının Merlin motorundan türetilmişti. Savaşın en hızlı tankları arasındaydı ve Normandiya’da 7. Zırhlı Tümen’in ana tankı oldu.' },
    'Sherman Firefly': { y: '1944', s: '17 librelik (76,2 mm) uzun top · 4 kişi', d: 'İngilizlerin kendi 17 librelik tanksavar topunu taktığı Sherman. Tiger ve Panther’i uzaktan delebilen az sayıda Müttefik tankından biriydi. Sayısı az olduğu için başta her takımda üç normal Sherman’ın yanına bir Firefly verildi.' },
    'Churchill': { y: '1941', s: '57 ya da 75 mm top · 5 kişi · yaklaşık 40 ton', d: 'Piyadeye eşlik etmesi için yapılan yavaş ama çok kalın zırhlı bir tank. Dik yamaçlara tırmanmasıyla ünlendi; 1943’te Tunus’ta Almanların tank beklemediği tepelere çıktı.' },
    'Sexton': { y: '1943', s: '25 librelik top · Ram tankının gövdesi · üstü açık', d: 'Kanada’da, Montreal’de üretildi. Priest’in yerini alarak İngiliz topçusunun kendi mermisini kullanmasını sağladı. Temmuz 1944’te Goodwood Harekâtı’nda tankların ardından ilerledi.' },
    '25 librelik top': { y: '1940', s: '87,6 mm · menzil yaklaşık 12 km · 1,6 ton', d: 'Britanya topçusunun temel silahı; hem top hem obüs gibi kullanılabiliyordu. 23 Ekim 1942 gecesi El Alamein’i başlatan büyük topçu ateşinin belkemiğiydi.' },
    '6 librelik tanksavar': { y: '1942', s: '57 mm · yaklaşık 1,2 ton', d: 'Yetersiz kalan 2 librelik topun yerini aldı. El Alamein’de Kidney Sırtı yakınındaki “Snipe” mevzisinde, kuşatılmış bir avuç top onlarca Mihver tankını vurdu.' },
    'Crusader': { y: '1941', s: '40 ya da 57 mm top · yaklaşık 20 ton · 43 km/sa', d: 'Kuzey Afrika’nın hızlı tankı. Alçak ve çevikti, fakat zırhı inceydi ve çöl tozunda sık arızalanıyordu. El Alamein’den sonra ön hattaki yerini Sherman’lara bıraktı.' },
    'Paraşütçü mangası': { y: 'Eylül 1944', s: 'Lee-Enfield, Sten, Bren, PIAT', d: 'Yarbay John Frost’un emrindeki yaklaşık 740 asker, Arnhem Köprüsü’nün kuzey ucunu tuttu. Hafif silahlarla zırhlı birliklere günlerce direndiler, ancak beklenen kara birlikleri onlara ulaşamadı.' }
  },
  de: {
    'Grenadier mangası': { y: '1942–1945', s: 'Kar98k tüfeği, MG 34 ya da MG 42', d: '1942’de Alman piyadesine “Grenadier” adı verildi. Manganın ateş gücü tüfeklere değil, makineli tüfeğe dayanırdı; diğer askerler çoğunlukla onu korur ve mühimmatını taşırdı.' },
    'MG 42 takımı': { y: '1942', s: '7,92 mm · 11,6 kg · dakikada yaklaşık 1200 atış', d: 'Savaşın en seri atan piyade makineli tüfeği. Atışlar tek tek seçilemediği için sesi yırtılan kumaşa benzetilirdi. Namlusu çabuk ısınır, birkaç saniyede değiştirilirdi.' },
    'Panzer IV': { y: '1937', s: '75 mm top · 5 kişi · 25 ton', d: 'Üretimi bütün savaş boyunca süren tek Alman tankı. Başta piyadeyi destekliyordu; 1942’de takılan uzun namlulu topla Alman zırhlı birliklerinin ana tankı oldu.' },
    'Tiger I': { y: '1942', s: '88 mm top · 5 kişi · 57 ton', d: 'Kalın zırhı ve 88 mm’lik topuyla uzak mesafeden tank vurabiliyordu. Ancak pahalıydı, çok yakıt tüketiyordu ve bakımı zordu; yaklaşık 1350 adet üretilebildi.' },
    'StuG III': { y: '1942–1945', s: 'Ausf. G · 75 mm uzun top · 4 kişi · 23,9 ton · 40 km/sa', d: 'Panzer III gövdesine kurulan taretsiz taarruz topu. Piyadeyi desteklemek için doğdu, uzun topla etkili bir tank avcısına dönüştü. Alçaktı, kolay saklanırdı; ama topu çevirmek için çoğu zaman aracı döndürmek gerekirdi.' },
    'Wespe': { y: '1943', s: '105 mm obüs · Panzer II gövdesi · üstü açık', d: 'Eskiyen Panzer II’nin gövdesine leFH 18 obüsü yerleştirildi; adı “eşek arısı” demektir. İlk kez Temmuz 1943’te Kursk’ta savaştı. 1944 yazına kadar 680 kadar yapıldı.' },
    'leFH 18 obüsü': { y: '1935', s: '105 mm · menzil yaklaşık 10,7 km · 2 ton', d: 'Alman tümen topçusunun temel obüsü. Motorlu araç yetersiz olduğu için birçoğu savaş boyunca atlarla çekildi.' },
    'Pak 40 tanksavarı': { y: '1941', s: '75 mm · yaklaşık 1,4 ton', d: 'T-34 ve KV’ye karşı geliştirilen bu top, çoğu Müttefik tankını bir kilometreden delebiliyordu. Alçak yapısı gizlenmeyi kolaylaştırırdı, ama ağırlığı elle taşınmasını zorlaştırırdı.' },
    'Panther': { y: '1943', s: '75 mm uzun top · 5 kişi · yaklaşık 45 ton', d: 'T-34’e karşı tasarlandı; eğimli ön zırhı ve isabetli uzun topuyla çok tehlikeli bir tanktı. Yan zırhı inceydi, ilk örnekleri Kursk’ta sık sık arızalandı.' },
    'Fallschirmjäger mangası': { y: '1944', s: 'MG 42, Kar98k, FG 42', d: 'Alman paraşütçüleri. 1941’deki ağır Girit kayıplarından sonra çoğunlukla seçkin piyade olarak kullanıldılar; Monte Cassino’nun yıkıntılarını aylarca savundular.' },
    'Panzer III': { y: '1937', s: '50 mm top · 5 kişi · yaklaşık 23 ton', d: 'Savaşın ilk yıllarında Alman zırhlı tümenlerinin ana tankıydı. Dar tareti, 50 mm’den büyük bir tanksavar topuna izin vermedi.' },
    '88 mm Flak': { y: '1933', s: '88 mm · dakikada 15–20 atış', d: 'Uçaksavar olarak tasarlandı, fakat yere paralel ateşte çok etkili bir tanksavara dönüştü. Çölün açık arazisinde İngiliz tanklarını, karşılık veremeyecekleri mesafeden vurabiliyordu.' },
    'Tiger II': { y: '1944', s: '88 mm uzun top · 5 kişi · yaklaşık 70 ton', d: 'Savaşta görev yapan en ağır tanklardan biri; 500’den az üretildi. Ardennes Taarruzu’nda yakıtı biten ya da arızalanan birçoğu mürettebatı tarafından terk edildi.' },
    'Volkssturm mangası': { y: '1944–1945', s: 'Panzerfaust ve toplama tüfekler', d: 'Ekim 1944’te kurulan bu milis gücüne 16–60 yaş arasındaki erkekler zorla alındı. Çoğu yaşlı ya da çocuktu; neredeyse eğitimsiz ve yetersiz silahla Berlin’de savaşa sürüldüler.' }
  },
  jp: {
    'Piyade mangası': { y: '1937–1945', s: 'Arisaka tüfeği, Tip 96 ve Tip 99 hafif makineli tüfekleri', d: 'Uzun yürüyüşlere, gece baskınlarına ve ormanda sızmaya alışkındı. Mangalar küçük ve taşınabilir Tip 89 bomba atarını yaygın olarak kullandı.' },
    'Tip 92 takımı': { y: '1932', s: '7,7 mm · şeritle beslenir · dakikada yaklaşık 450 atış', d: 'Japon ordusunun temel ağır makineli tüfeğiydi. Mermiler 30’luk metal şeritlerle sürülürdü. Yavaş ve kesik sesi yüzünden Müttefik askerleri ona “ağaçkakan” dedi.' },
    'Tip 97 Chi-Ha': { y: '1938', s: '57 mm top · 4 kişi · yaklaşık 15 ton', d: 'En çok üretilen Japon orta tankı. Kısa topu piyadeyi desteklemek için düşünülmüştü; ince zırhı ve zayıf delme gücüyle Sherman karşısında yetersiz kaldı.' },
    'Shinhoto Chi-Ha': { y: '1942', s: '47 mm top · yeni taret', d: 'Chi-Ha’nın gövdesine daha büyük bir taret ve uzun namlulu 47 mm’lik top takıldı. “Shinhoto” yeni taret demektir. Iwo Jima’da tanklar gizlenip sabit top gibi kullanıldı.' },
    'Tip 95 Ha-Go': { y: '1936', s: '37 mm top · 3 kişi · 7,4 ton', d: 'Hafif ve güvenilir bir tanktı. 1941–1942’de Malaya’nın dar yollarında, tankı olmayan İngiliz birliklerine karşı çok işe yaradı. Zırhı ancak tüfek mermisini durduruyordu.' },
    'Tip 91 obüsü': { y: '1931', s: '105 mm · menzil yaklaşık 10,8 km', d: 'Tümen topçusunun hafif ve taşınması kolay obüsüydü. Japon ordusunun isteği üzerine Fransız Schneider firması tasarladı.' },
    'Tip 1 tanksavarı': { y: '1942', s: '47 mm · alçak kundak', d: 'Alçak olduğu için iyi gizleniyordu. En çok Filipinler’de ve Okinawa’da kullanıldı; yakın mesafeden Sherman’ı yandan delebiliyordu.' },
    'Tip 89 I-Go': { y: '1929', s: '57 mm kısa top · 4 kişi · yaklaşık 13 ton', d: 'Japonya’nın seri üretilen ilk tankı. Sonraki modelinde dizel motor vardı; o yıllarda bu çok yeniydi. 1942’de artık eskimişti, yine de 7. Tank Alayı onu Filipinler’e çıkardı.' },
    'Tip 4 Ho-Ro': { y: '1944', s: '150 mm obüs · Chi-Ha gövdesi · üstü ve arkası açık', d: 'Yaklaşık on iki tane yapıldı. Eski bir 150 mm’lik obüs, tank gövdesinin üstüne yerleştirildi. Bir kısmı Luzon’da savaştı, kalanlar birer ikişer Okinawa’ya gönderildi.' },
    'Tip 88 uçaksavar topu': { y: '1928', s: '75 mm · dakikada 15–20 atış', d: 'Uçaklara karşı yapıldı. Iwo Jima’da ve Okinawa’da zırh delici mermiyle Sherman’lara da ateş etti. Ağır olduğu için yeri kolay değişmiyordu, pusuda beklerdi.' },
    'Tip 98 havanı': { y: '1938', s: '320 mm · mermisi yaklaşık 300 kg', d: 'Mermisi namlunun içine değil üstüne geçirilirdi. Yavaş atar, isabeti düşüktür, ama düştüğü yerde derin bir çukur açar. Iwo Jima’da bir iki düzine kadarı kullanıldı.' },
    'Tip 94 dağ topu': { y: '1934', s: '75 mm · 11 parçaya ayrılır', d: 'Parçalarını altı at ya da on sekiz asker taşıyabiliyordu; yolu olmayan dağlar için yapılmıştı. Kohima’da Japonların elinde bunlardan yalnızca 17 tane ve çok az mermi vardı.' },
    'Tip 92 tabur topu': { y: '1932', s: '70 mm · yaklaşık 210 kg', d: 'Her piyade taburunda iki tane bulunduğu için “tabur topu” denirdi. Küçük ve hafifti; askerler onu elle çekip hattın hemen arkasından ateş edebiliyordu.' },
    'Rikusentai mangası': { y: '1944', s: 'Arisaka tüfeği, hafif makineli tüfek', d: 'Japon Donanması’nın kara birlikleri; miğferlerinde çıpa işareti vardı. Saipan’da Yokosuka 1. Özel Deniz Çıkarma Birliği, Amerikan kıyı başına yapılan karşı taarruza katıldı.' }
  },
  it: {
    'Bersaglieri mangası': { y: 'Kuzey Afrika, 1941–1943', s: 'Carcano tüfeği, Breda 30 hafif makineli tüfeği', d: '1836’da kurulan hafif piyade sınıfı. Miğferindeki siyah tüylerle ve koşar adım geçişiyle tanınır. Afrika’da Alman birlikleriyle yan yana savaştı, Kasserine Geçidi’ndeki taarruza da katıldı.' },
    'M13/40': { y: '1940', s: '47 mm top · 4 kişi · 14 ton', d: 'Ariete Tümeni’nin çöldeki temel tankıydı. 1941’de İngiliz tanklarıyla boy ölçüşebiliyordu, ama zayıf motoru ve perçinli zırhı onu kısa sürede geride bıraktı.' },
    'Semovente 75/18': { y: '1942', s: '75 mm obüs · 3 kişi · taretsiz', d: 'M13/40’ın gövdesine kısa bir obüs yerleştirilerek yapıldı. Alçak gövdesi ve güçlü mermisiyle İtalya’nın Afrika’daki en etkili zırhlı aracı sayılır.' }
  }
};

// Bir ordunun bütün birlikleri: önce temel kadro, sonra haritaya özel olanlar (m: göründüğü cephe).
export const roster = f => {
  const l = Object.entries(F[f].u).map(([t, n]) => ({ t, n }));
  for (const m of Object.values(MAPS)) if (m.s.includes(f)) {
    const own = [m.A, m.D, ...Object.values(m.xs || {})].flat().filter(e => F[f].k[e[3]]).map(e => [e[0], e[3]]);
    for (const [n, t] of new Map([...Object.entries(m.nm[f] || {}), ...own].map(([t, n]) => [n, t]))) {
      const u = l.find(q => q.n === n);
      if (u) { if (u.m && !u.m.split(', ').includes(m.n)) u.m += ', ' + m.n; } else l.push({ t, n, m: m.n });
    }
  }
  return l;
};
