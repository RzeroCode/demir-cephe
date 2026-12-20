// Ordular: renkler, birlik adları, birliklerin değerleri, özellikler ve özel yetenek.
// k: her birliğin (u ya da maps.js nm içindeki ad) kendi değerleri; yazılmayan değer units.js içindeki T'den gelir.
// mv: hareket halindeyken atış isabeti (varsayılan araç .6, piyade .8).
// aa: uçaksavar [düşürme olasılığı, menzili]. Koldan bir uçak düşer, kalanlar yarı güçle vurur; saldırıyı tümüyle önleyen yalnızca av uçağıdır.
// ex: sayı üstünlüğü; her cephede dizilişe eklenen birlikler (A: saldırırken, D: savunurken).
// W: oyuncuya WT. saniyede güneyden gelen ikinci kademe [tür, x].
// sh: ansiklopedi sekmesindeki kısa ad. em: amblem. Birliklerin görünüşü looks.js içinde. tr: menüde yazan iki cümle.
// al: aynı safta az sayıda birliği olan müttefik; birliği maps.js dizilişinde model adıyla yazılır. ally: oynanmaz, yalnızca ansiklopedide sayfası var.
export const F = {
  su: {
    n: 'Kızıl Ordu', sh: 'Sovyet', c: ['#566a3b', '#252f19'], em: 'red',
    u: { inf: 'Piyade mangası', mg: 'Maxim takımı', tank: 'T-34/76', hvy: 'KV-1', art: 'Katyuşa', at: 'ZiS-3 topu' },
    k: {
      'T-34/76': { hp: 130, spd: 35, rng: 112, dmg: 19, rof: 2.3, gl: 17 },
      'T-34/85': { hp: 145, spd: 34, rng: 124, dmg: 25, rof: 2.3, gl: 23 },
      'KV-1': { hp: 265, spd: 18, rng: 118, dmg: 22, rof: 2.5, gl: 18 },
      'IS-2': { hp: 270, spd: 22, rng: 135, dmg: 50, rof: 4.6, gl: 28 },
      'SU-85': { hp: 122, spd: 32, rng: 134, dmg: 29, rof: 2.4, gl: 24 },
      'ZiS-3 topu': { rng: 140, dmg: 31, rof: 2.4, gl: 18 },
      'SU-122': { hp: 100, spd: 26, rng: 225, dmg: 36, rof: 4.8, spr: 18, gl: 17 },
      'ISU-152': { hp: 110, spd: 17, rng: 210, dmg: 46, rof: 7.8, spr: 20, bl: 38, gl: 19 },
      'Katyuşa': { salvo: 4, dmg: 13.4, rof: 6.1 },
      '37 mm 61-K': { aa: [.35, 190], hp: 46, spd: 10, rng: 118, dmg: 8, rof: .62, r: 11, gl: 17 },
      'Maxim takımı': { hp: 40, spd: 13 },
      'Piyade mangası': { hp: 46 }
    },
    ex: {
      A: [['tank', 70, 805], ['tank', 530, 805], ['inf', 70, 845], ['inf', 530, 845], ['inf', 110, 875], ['inf', 490, 875]],
      D: [['inf', 180, 95], ['inf', 420, 95]],
      W: [['tank', 260], ['tank', 340], ['inf', 200], ['inf', 300], ['inf', 400]], WT: 40
    },
    tr: 'Sayıca üstündür, saldırırken ikinci kademe de yetişir. T-34’ler hızlı, piyade dayanıklıdır.',
    ab: { k: 'urra', n: 'Urra! hücumu', cd: 60, d: '12 saniye boyunca piyade daha hızlı koşar ve daha az hasar alır.' }
  },
  us: {
    n: 'ABD Ordusu', sh: 'ABD', c: ['#6b7442', '#2f3520'], em: 'white',
    u: { inf: 'Piyade mangası', mg: 'Browning takımı', tank: 'M4 Sherman', td: 'M10 tank avcısı', art: '105 mm obüs', at: '57 mm tanksavar' },
    k: {
      'M4 Sherman': { hp: 130, spd: 30, rng: 115, dmg: 20, rof: 1.9, gl: 15 },
      'M4A1(76) Sherman': { hp: 135, spd: 29, rng: 128, dmg: 26, rof: 2.1, gl: 22 },
      'M10 tank avcısı': { hp: 100, spd: 31, rng: 138, dmg: 30, rof: 2.4, gl: 22 },
      'M18 Hellcat': { hp: 78, spd: 48, rng: 138, dmg: 30, rof: 2.1, gl: 22 },
      '57 mm tanksavar': { rng: 135, dmg: 29, rof: 2.3, gl: 17 },
      '105 mm obüs': { rof: 3.15 },
      'M7 Priest': { hp: 62, spd: 22, rng: 245, rof: 4, gl: 15 },
      'M45 dörtlü montaj': { aa: [.35, 170], hp: 48, spd: 12, rng: 108, dmg: 3.4, rof: .22, r: 11, gl: 14 },
      'Browning takımı': { spd: 18 },
      'Piyade mangası': { rng: 82, rof: .77 },
      'GMC kamyonu': {},
      'M3 Stuart': { hp: 85, spd: 42, rng: 104, dmg: 12, rof: 1.5, gl: 13 },
      'Deniz piyadesi mangası': { hp: 50, spd: 22, rng: 84, rof: .75 },
      'Ranger mangası': { hp: 48, spd: 23, rng: 82, rof: .72 }
    },
    tr: 'Sherman, piyade ve obüsler seri ateş eder. Ağır tankı yoktur, hızlı tank avcıları vardır.',
    ab: { k: 'tot', n: 'Eş zamanlı atış', cd: 80, aim: 1, d: 'Uzaktaki bütün bataryaların mermileri seçtiğin noktaya aynı anda düşer. Siper alacak vakit kalmaz; orman, bina ve sis korumaz.' }
  },
  uk: {
    n: 'Britanya Ordusu', sh: 'Britanya', c: ['#6d7350', '#2e3120'], em: 'roundel',
    u: { inf: 'Piyade mangası', mg: 'Vickers takımı', tank: 'Cromwell', hvy: 'Churchill', art: '25 librelik top', at: '6 librelik tanksavar' },
    k: {
      'Cromwell': { hp: 125, spd: 39, rng: 115, dmg: 20, rof: 2, gl: 16 },
      'Crusader': { hp: 100, spd: 36, rng: 108, dmg: 15, rof: 1.7, gl: 14 },
      'Sherman Firefly': { hp: 130, spd: 29, rng: 143, dmg: 35, rof: 2.7, gl: 27 },
      'Churchill': { hp: 290, spd: 15, rng: 118, dmg: 21, rof: 2.2, gl: 18 },
      '6 librelik tanksavar': { rng: 135, dmg: 30, rof: 2.2, gl: 17 },
      '25 librelik top': { dmg: 37, spr: 12, gl: 17 },
      'Sexton': { hp: 62, spd: 21, rng: 250, dmg: 35, rof: 5.2, spr: 14, gl: 16 },
      '40 mm Bofors': { aa: [.4, 200], hp: 46, spd: 10, rng: 122, dmg: 9, rof: .7, r: 11, gl: 18 },
      'Vickers takımı': { spd: 14, rng: 104 },
      'Piyade mangası': { rng: 86 },
      'Paraşütçü mangası': { hp: 48, spd: 22, rng: 80, dmg: 5.5, rof: .8 }
    },
    tr: 'Piyadesinin menzili uzun, topçusu isabetlidir. Cromwell çok hızlı, Churchill çok zırhlıdır.',
    ab: { k: 'smoke', n: 'Sis perdesi', cd: 50, aim: 1, d: 'Seçtiğin bölgeye 25 saniyelik sis atar; sisin içindeki birlikler çok daha az hasar alır.' }
  },
  de: {
    n: 'Wehrmacht', sh: 'Almanya', c: ['#b49d5e', '#4a412c'], em: 'cross',
    u: { inf: 'Grenadier mangası', mg: 'MG 42 takımı', tank: 'Panzer IV', hvy: 'Tiger I', td: 'StuG III', art: 'leFH 18 obüsü', at: 'Pak 40 tanksavarı' },
    k: {
      'Panzer III': { hp: 108, spd: 29, rng: 112, dmg: 15, rof: 1.8, gl: 14 },
      'Panzer IV': { hp: 138, spd: 27, rng: 126, dmg: 21, rof: 2.2, gl: 21 },
      'StuG III': { hp: 118, spd: 26, rng: 130, dmg: 25, rof: 2.3, gl: 21 },
      'Panther': { hp: 195, spd: 31, rng: 142, dmg: 29, rof: 2.4, gl: 28 },
      'Tiger I': { hp: 250, spd: 19, rng: 150, dmg: 34, rof: 2.9, gl: 26 },
      'Tiger II': { hp: 320, spd: 15, rng: 162, dmg: 41, rof: 3.3, gl: 33 },
      'Pak 40 tanksavarı': { rng: 143, dmg: 39, gl: 21 },
      '88 mm Flak': { aa: [.4, 260], hp: 60, rng: 165, dmg: 45, rof: 2.6, gl: 28 },
      '2 cm Flakvierling': { aa: [.4, 180], hp: 45, spd: 10, rng: 112, dmg: 3.6, rof: .23, r: 11, gl: 15 },
      'leFH 18 obüsü': { gl: 18 },
      'Wespe': { hp: 50, spd: 24, rng: 245, rof: 5, gl: 14 },
      'MG 42 takımı': { rof: .176 },
      'Fallschirmjäger mangası': { hp: 48, rng: 80, dmg: 5.5, rof: .8 },
      'Volkssturm mangası': { hp: 28, rng: 65, dmg: 4, rof: 1.1 }
    },
    mv: { tank: .9, hvy: .9 }, al: 'it',
    tr: 'Tiger ve Panther uzaktan vurur, tanklar yürürken de isabetli atar. MG 42 çok seri ateş eder.',
    ab: { k: 'gegen', n: 'Karşı taarruz', cd: 60, d: '15 saniye boyunca tanklar ve tank avcıları daha hızlı ilerler, topçu dışında herkes daha seri ateş eder.' }
  },
  jp: {
    n: 'Japon Ordusu', sh: 'Japonya', c: ['#8c6a3a', '#33240f'], em: 'disc',
    u: { inf: 'Piyade mangası', mg: 'Tip 92 takımı', tank: 'Tip 97 Chi-Ha', art: 'Tip 91 obüsü', at: 'Tip 1 tanksavarı' },
    k: {
      'Tip 97 Chi-Ha': { hp: 108, spd: 29, rng: 102, dmg: 16, rof: 2, gl: 13 },
      'Shinhoto Chi-Ha': { hp: 112, spd: 29, rng: 118, dmg: 19, rof: 2, gl: 19 },
      'Tip 95 Ha-Go': { hp: 76, spd: 37, rng: 100, dmg: 11, rof: 1.6, gl: 12 },
      'Tip 1 tanksavarı': { hp: 42, rng: 138, dmg: 29, rof: 2.1, gl: 18 },
      'Tip 91 obüsü': { dmg: 30, rof: 4.1, gl: 17 },
      'Tip 92 takımı': { rng: 100, dmg: 3.7, rof: .27 },
      'Piyade mangası': { hp: 44, spd: 24 },
      'Tip 89 I-Go': { hp: 98, spd: 22, rng: 98, dmg: 17, rof: 2.2, gl: 11 },
      'Tip 4 Ho-Ro': { hp: 95, spd: 20, rng: 220, dmg: 46, rof: 6.2, spr: 20, bl: 36, gl: 15 },
      'Tip 88 uçaksavar topu': { aa: [.35, 240], hp: 52, rng: 158, dmg: 37, rof: 2.5, gl: 25 },
      '20 mm Tip 98': { aa: [.3, 170], hp: 42, spd: 13, rng: 108, dmg: 5.5, rof: .42, r: 11, gl: 14 },
      'Tip 98 havanı': { hp: 40, spd: 0, rng: 300, min: 110, dmg: 60, rof: 14, spr: 90, bl: 55, gl: 10 },
      'Tip 94 dağ topu': { spd: 16, rng: 250, dmg: 26, rof: 3.2, spr: 16, gl: 14 },
      'Tip 92 tabur topu': { hp: 34, spd: 18, rng: 220, min: 45, dmg: 22, rof: 2.6, spr: 14, gl: 10 },
      'Rikusentai mangası': { hp: 47, spd: 22, rng: 80, rof: .85 }
    },
    tr: 'Piyadesi hızlı ve dayanıklıdır, her manga bomba atar taşır. Tankları az ve ince zırhlıdır.',
    ab: { k: 'nade', n: 'Bomba atar yaylımı', cd: 40, aim: 1, d: 'Seçtiğin noktanın yakınındaki her piyade mangası oraya üç bomba atar. Ne kadar çok manga yakınsa yaylım o kadar yoğun olur.' }
  },
  it: {
    n: 'İtalya', sh: 'İtalya', c: ['#8b8a5a', '#3a3a22'], em: 'tri', ally: 1,
    u: { inf: 'Bersaglieri mangası', tank: 'M13/40', td: 'Semovente 75/18' },
    k: {
      'Bersaglieri mangası': { hp: 41, spd: 26, rng: 74 },
      'M13/40': { hp: 102, spd: 25, rng: 106, dmg: 14, rof: 1.9, gl: 13 },
      'Semovente 75/18': { hp: 106, spd: 26, rng: 122, dmg: 23, rof: 2.5, gl: 15 }
    }
  }
};
