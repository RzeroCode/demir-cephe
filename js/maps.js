// Tarihi haritalar.
// Koordinatlar 600 × 900. A: saldıran (oyuncu, güney), D: savunan (düşman, kuzey).
// Birlik: [tür, x, y, model]; model isteğe bağlı, türün aynı cephedeki ikinci modelidir (ör. M4A1(76) Sherman).
// Birlik türleri: inf, mg, tank, hvy, td, art, at. Orduda olmayan tür units.js/typ ile karşılanır.
// s: haritadaki iki ordu, nm: haritaya özel birlik adları, wave: takviye [tür, x], wt: takviye saniyesi.
// Arazi: river {p, w, br: köprü x'leri, deep}, roads, forests [x,y,r], hill, hedges [x1,y1,x2,y2],
// houses [x,y,w,h,(stil)], mines [x,y,w,h], hs: bina stili (roof | hut | snow | ruin | bunker), slow: genel hız çarpanı,
// bank: kıyı rengi, ice (river içinde): donmuş nehir, palm: palmiyeli orman, strip: pist ya da kort [x, y, w, h, renk],
//  only: verilirse cepheyi yalnızca bu ordu oynar,
// xs, xd: oyuncu belli bir orduysa saldırana (xs) ya da savunana (xd) eklenen birlikler { ordu: [tür, x, y] }.
// Görev: hiçbiri yoksa bayrağı al. hold: bayrağı bu kadar saniye savun (düşman A ile değil D ile kuzeyden saldırır, mevzi bonusu oyuncunun),
// lim: bayrağı bu kadar saniyede al, flag2 {x, y, n}: ikinci bayrak, ikisi de alınır,
// exit {n, trk}: en az n birlik flag noktasına ulaşıp haritadan çıkar; trk: 1 ise yalnızca konvoy kamyonları sayılır.
// waves: her biri wave gibi, sırayla gelen dalgalar (wi: aralık, saniye). Dalgada [tür, x, y, model]; y yazılırsa oradan, yoksa (null) kuzeyden gelir.
// z: oyuncunun ordusuna göre zorluk { ordu: 1-4 }; tarihte o taarruz ne kadar zorlandıysa o kadar. Takviye sayısını da belirler (en çok 3).

function bocage() {
  const h = [], rows = [700, 590, 470, 350, 240];
  rows.forEach((y, i) => {
    const s = i % 2 * 30;
    h.push([0, y, 110 + s, y], [150 + s, y, 280, y], [320, y, 440 - s, y], [480 - s, y, 600, y]);
    if (i < rows.length - 1) {
      const y2 = rows[i + 1], m = (y + y2) / 2;
      (i % 2 ? [200, 420] : [150, 460]).forEach(v => h.push([v, y, v, m + 15], [v, m - 15, v, y2]));
    }
  });
  return h;
}

// Sıra sıra dikilmiş ağaçlar (kauçuk plantasyonu).
const grove = (x0, x1, y0, y1) => {
  const t = [];
  for (let x = x0; x <= x1; x += 44) for (let y = y0; y <= y1; y += 44) t.push([x, y, 15]);
  return t;
};

// Sokak ızgarasındaki bloklara rastgele (tohumlu) binalar yerleştirir.
function blocks(seed, xs, ys, skip) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, h = [];
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
    const x0 = xs[i - 1] + 14, x1 = xs[i] - 14, y0 = ys[j - 1] + 14, y1 = ys[j] - 14;
    for (let x = x0; x < x1 - 18; x += 46) for (let y = y0; y < y1 - 16; y += 40) {
      if (r() < .25) continue;
      const w = Math.min(26 + r() * 16, x1 - x), hh = Math.min(22 + r() * 12, y1 - y);
      if (w < 18 || hh < 16 || skip(x, y, w, hh)) continue;
      h.push([Math.round(x), Math.round(y), Math.round(w), Math.round(hh)]);
    }
  }
  return h;
}

const GREY = ['#958e7e', '#877f70', '#9c9585', '#80796b', '#8f897b'], URB = ['#4e4a43', '#706a5f'];
const STREETS = [-14, 150, 300, 450, 614];

export const MAPS = {
  pro: {
    n: 'Prohorovka', y: '12 Temmuz 1943', obj: 'Oktyabrski Sovhozu', s: ['su', 'de'], z: { su: 3, de: 2 }, seed: 11,
    b: 'Kursk Muharebesi’nin en büyük tank çarpışması bu açık bozkırda yaşandı. Tank ağırlıklı bir harita; 252,2 Tepesi’ni tutan taraf menzil üstünlüğü kazanır.',
    g: '#b2ab68', fc: ['#c4b56c', '#b8b06a', '#a6a660', '#cdbf7a', '#9fa35f'], rot: .5,
    river: { p: [[0, 500], [120, 472], [240, 492], [360, 462], [480, 486], [600, 466]], w: 26, br: [180, 430] },
    roads: [[[180, 900], [180, 484], [230, 300], [300, 150], [300, 0]], [[430, 900], [430, 474], [380, 300], [300, 150]]],
    forests: [[80, 650, 40], [525, 620, 45], [85, 300, 38], [525, 335, 40], [470, 105, 32]],
    hill: { x: 300, y: 330, r: 85 }, hedges: [],
    houses: [[240, 118, 32, 24], [330, 108, 30, 28], [250, 180, 28, 22], [340, 185, 34, 24], [205, 80, 26, 22], [375, 70, 28, 24], [320, 44, 30, 22]],
    flag: { x: 300, y: 150 }, labels: [['Oktyabrski Sovhozu', 190, 30], ['252,2 Tepesi', 300, 432]], nm: {},
    A: [['tank', 140, 790], ['tank', 200, 780], ['tank', 300, 800], ['inf', 170, 840], ['inf', 250, 850], ['inf', 350, 850], ['inf', 430, 840], ['mg', 300, 845], ['art', 260, 882, 'SU-122'], ['art', 340, 882, 'Wespe']],
    xs: { su: [['tank', 400, 780], ['tank', 460, 790], ['tank', 100, 840], ['art', 295, 875], ['tank', 400, 820]], de: [['td', 60, 840], ['td', 480, 820]] },
    D: [['at', 195, 432], ['at', 420, 425], ['tank', 255, 335], ['td', 345, 315], ['hvy', 300, 215], ['inf', 85, 300], ['inf', 525, 335], ['inf', 260, 150], ['art', 300, 40]],
    xd: { de: [['mg', 300, 300], ['mg', 375, 210, '37 mm 61-K']], su: [['mg', 375, 210, '2 cm Flakvierling'], ['at', 385, 410], ['inf', 235, 135]] },
    wave: [['tank', 260], ['tank', 340], ['tank', 300], ['inf', 220]], wt: 90
  },

  sta: {
    n: 'Stalingrad', y: 'Ekim 1942', obj: 'Pavlov’un Evi', s: ['su', 'de'], only: 'de', z: { de: 4 }, seed: 41, hs: 'ruin', rc: URB,
    b: 'Bir avuç Sovyet askeri, 9 Ocak Meydanı’na bakan bu binayı yaklaşık iki ay savundu. Yıkıntılar araçları yavaşlatır; sokak savaşında piyade ve makineli tüfek belirleyicidir.',
    g: '#8e8777', fc: GREY, rot: .2, river: null,
    roads: [[[150, 0], [150, 900]], [[300, 0], [300, 900]], [[450, 0], [450, 900]], [[0, 300], [600, 300]], [[0, 520], [600, 520]], [[0, 720], [600, 720]]],
    forests: [], hill: null, hedges: [],
    houses: [[258, 118, 84, 44], ...blocks(41, STREETS, [-14, 300, 520, 720], (x, y, w, h) => x + w > 205 && x < 395 && y + h > 100 && y < 400)],
    flag: { x: 300, y: 190 }, labels: [['9 Ocak Meydanı', 300, 355], ['Volga’ya →', 540, 20]], nm: {},
    A: [['tank', 225, 800], ['inf', 150, 840], ['inf', 220, 860], ['inf', 300, 850], ['inf', 380, 860], ['inf', 450, 840], ['mg', 260, 825], ['mg', 340, 825], ['art', 300, 885], ['mg', 300, 770]],
    xs: { de: [['td', 300, 800], ['tank', 65, 765]] },
    D: [['inf', 300, 195], ['mg', 262, 180], ['mg', 345, 175], ['at', 300, 420], ['inf', 140, 420], ['inf', 200, 250], ['inf', 400, 240], ['td', 300, 80], ['art', 300, 35], ['mg', 300, 250], ['inf', 255, 400], ['at', 200, 440], ['inf', 390, 375], ['inf', 275, 220], ['inf', 345, 210], ['mg', 215, 195, '37 mm 61-K']],
    wave: [['inf', 250], ['inf', 350], ['tank', 300]], wt: 80
  },

  ala: {
    n: 'El Alamein', y: 'Ekim 1942', obj: 'Kidney Sırtı', s: ['uk', 'de'], only: 'uk', z: { uk: 1 }, seed: 31, hs: 'bunker', rc: ['#a8915e', '#cbb27c'],
    b: 'Montgomery’nin 8. Ordusu, Rommel’in mayınlarla örülü savunma hattını yarmaya çalıştı. Mayın tarlalarındaki açık geçitlerden ilerle; sırtı tutan taraf uzağı görür.',
    g: '#d3b97f', fc: ['#dcc38c', '#cfb47c', '#c8ad76', '#e0cb98', '#c4a870'], rot: .3, river: null,
    roads: [[[300, 900], [300, 0]], [[60, 900], [268, 610], [268, 520], [290, 300]]],
    forests: [], hill: { x: 300, y: 205, r: 100 }, hedges: [],
    mines: [[0, 545, 248, 55], [292, 545, 68, 55], [404, 545, 196, 55]],
    houses: [[150, 385, 26, 18], [420, 372, 26, 18], [262, 250, 26, 18], [330, 232, 26, 18], [205, 118, 26, 18], [385, 110, 26, 18]],
    flag: { x: 300, y: 190 }, labels: [['Kidney Sırtı', 300, 322], ['Mayın tarlası', 120, 580], ['Mayın tarlası', 500, 580]],
    nm: { uk: { tank: 'Crusader' }, de: { tank: 'Panzer III', at: '88 mm Flak' } },
    A: [['tank', 130, 805], ['tank', 200, 800], ['tank', 300, 790], ['tank', 400, 800], ['tank', 470, 805], ['inf', 150, 850], ['inf', 240, 855], ['inf', 360, 855], ['inf', 450, 850], ['mg', 300, 845], ['art', 250, 885], ['art', 350, 885]],
    xs: { uk: [['tank', 260, 820], ['tank', 340, 820], ['hvy', 230, 830], ['hvy', 370, 830], ['inf', 200, 880], ['inf', 400, 880], ['art', 300, 888], ['mg', 200, 820], ['tank', 430, 810], ['art', 120, 886], ['tank', 60, 850], ['inf', 450, 770], ['art', 490, 880], ['hvy', 235, 775], ['tank', 95, 820], ['inf', 95, 785], ['art', 520, 880], ['hvy', 500, 825], ['mg', 375, 765], ['tank', 275, 855]] },
    D: [['at', 230, 425], ['at', 380, 425], ['tank', 255, 262], ['tank', 350, 280], ['inf', 432, 368, 'Bersaglieri mangası'], ['mg', 330, 215], ['art', 300, 50], ['tank', 390, 350, 'M13/40'], ['mg', 230, 360], ['tank', 215, 240], ['tank', 320, 345], ['inf', 230, 280], ['mg', 370, 280], ['inf', 300, 340], ['inf', 180, 230], ['inf', 420, 230], ['mg', 260, 220], ['inf', 240, 380], ['mg', 360, 380], ['inf', 340, 220], ['inf', 300, 265], ['inf', 205, 300]],
    wave: [['tank', 260], ['tank', 340], ['inf', 300]], wt: 95
  },

  nor: {
    n: 'Normandiya', y: 'Temmuz 1944', obj: 'Köy meydanı', s: ['us', 'de'], z: { us: 3, de: 3 }, seed: 23,
    b: 'Saint-Lô önlerinde her tarla sık çitlerle çevriliydi. Bocage tankları neredeyse durdurur; çitlerin ardındaki MG 42’leri önce topçuyla sustur.',
    g: '#7d9550', fc: ['#8aa35a', '#7b974f', '#93a862', '#86a057', '#9aac66'], rot: 0, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 530], [300, 530], [600, 540]]],
    forests: [[70, 800, 40], [540, 405, 38], [60, 290, 34], [525, 150, 38], [90, 410, 24]], hill: null, hedges: bocage(),
    houses: [[245, 110, 30, 26], [330, 100, 32, 26], [250, 170, 28, 22], [335, 175, 30, 24], [195, 130, 26, 22], [385, 135, 28, 24], [345, 48, 30, 24], [220, 50, 28, 22]],
    flag: { x: 300, y: 140 }, labels: [['Saint-Lô yolu', 300, 20]], nm: {},
    A: [['tank', 250, 820], ['td', 300, 780], ['tank', 350, 820], ['inf', 120, 840], ['inf', 190, 860], ['inf', 260, 870], ['inf', 340, 870], ['inf', 410, 860], ['inf', 480, 840], ['mg', 300, 848], ['art', 255, 886], ['art', 345, 886]],
    xs: { de: [['tank', 65, 825], ['inf', 420, 775], ['art', 95, 875], ['inf', 60, 860], ['art', 535, 875], ['tank', 280, 815, 'Panther'], ['inf', 315, 825], ['inf', 445, 825], ['tank', 275, 840], ['tank', 305, 870], ['inf', 375, 845]], us: [['tank', 200, 820], ['tank', 400, 820], ['inf', 150, 880], ['art', 300, 888], ['art', 160, 886], ['tank', 490, 805, 'M4A1(76) Sherman'], ['mg', 545, 785], ['tank', 65, 850], ['inf', 450, 845], ['inf', 365, 785], ['inf', 120, 765], ['mg', 215, 775]] },
    xd: { us: [['at', 520, 350], ['inf', 225, 295], ['at', 105, 325], ['at', 555, 370], ['tank', 375, 300, 'M4A1(76) Sherman']], de: [['inf', 180, 300], ['mg', 420, 300], ['inf', 400, 240], ['at', 220, 400]] },
    D: [['at', 300, 450], ['at', 140, 330], ['at', 470, 330], ['inf', 80, 455], ['inf', 520, 455], ['mg', 225, 330], ['inf', 250, 220], ['mg', 360, 220], ['tank', 300, 190], ['art', 300, 40], ['inf', 330, 380], ['tank', 350, 280, 'M4A1(76) Sherman'], ['td', 280, 375], ['inf', 250, 310], ['mg', 220, 170, '2 cm Flakvierling']],
    wave: [['tank', 270], ['tank', 330], ['inf', 240], ['inf', 360]], wt: 100
  },

  arn: {
    n: 'Arnhem', y: 'Eylül 1944', obj: 'Arnhem Köprüsü', s: ['uk', 'de'], only: 'de', z: { de: 1 }, seed: 67,
    b: 'Market Garden Harekâtı’nda İngiliz paraşütçüler Ren üzerindeki köprünün kuzey ucunu dört gün tuttu. Tek geçit köprüdür; nehri yüzerek geçmek çok yavaştır.',
    g: '#86a05a', fc: ['#93ab64', '#86a05a', '#9cb06c', '#7f9a55', '#a3b572'], rot: .2,
    river: { p: [[0, 505], [150, 492], [300, 505], [450, 490], [600, 502]], w: 62, br: [300], deep: 1 },
    roads: [[[300, 900], [300, 0]], [[0, 200], [600, 200]], [[0, 395], [600, 395]], [[150, 0], [150, 440]], [[450, 0], [450, 440]]],
    forests: [[90, 720, 45], [520, 740, 45], [470, 610, 28]], hill: null, hedges: [],
    houses: blocks(67, STREETS, [-14, 200, 395, 462], (x, y, w, h) => x + w > 235 && x < 365 && y + h > 360),
    flag: { x: 300, y: 425 }, labels: [['Ren Nehri', 110, 562], ['Arnhem', 300, 22]], nm: { uk: { inf: 'Paraşütçü mangası' } },
    A: [['tank', 250, 800], ['tank', 350, 800, 'Sherman Firefly'], ['inf', 140, 820], ['inf', 210, 840], ['inf', 300, 830], ['inf', 390, 840], ['inf', 460, 820], ['mg', 255, 862], ['mg', 345, 862], ['art', 260, 888], ['art', 340, 888]],
    xs: { de: [['inf', 480, 835], ['tank', 60, 825], ['inf', 525, 790], ['mg', 165, 810], ['inf', 85, 805], ['mg', 130, 775], ['inf', 160, 865], ['tank', 70, 850], ['inf', 300, 865], ['art', 215, 885], ['td', 365, 830], ['mg', 530, 860]] },
    D: [['at', 300, 447], ['mg', 250, 415], ['mg', 350, 410], ['inf', 180, 350], ['inf', 420, 340], ['tank', 300, 250], ['hvy', 225, 170], ['inf', 380, 180], ['art', 300, 40], ['tank', 370, 300], ['inf', 195, 285], ['inf', 225, 310], ['inf', 420, 220], ['inf', 240, 440], ['mg', 360, 440], ['inf', 300, 385], ['at', 180, 420], ['inf', 420, 420], ['inf', 260, 380]],
    wave: [['tank', 270], ['td', 330], ['inf', 300]], wt: 95
  },

  bas: {
    n: 'Bastogne', y: 'Aralık 1944', obj: 'Bastogne kavşağı', s: ['us', 'de'], only: 'de', z: { de: 3 }, seed: 53, slow: .85, pine: 1, hs: 'snow', rc: ['#8f897e', '#b7b2a8'],
    b: 'Ardennes Taarruzu’nda kuşatılan Bastogne, yedi yolun buluştuğu kavşağı elinde tuttu. Kar herkesi yavaşlatır; sık çam ormanları pusu için idealdir.',
    g: '#e3e7e6', fc: ['#eef0ef', '#dde2e1', '#e8ebe9', '#d6dcdb', '#f3f4f3'], rot: .4, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 420], [300, 170]], [[600, 450], [300, 170]], [[70, 0], [300, 170]], [[560, 0], [300, 170]]],
    forests: [[100, 620, 55], [500, 640, 55], [70, 250, 40], [525, 300, 52], [450, 470, 32], [160, 480, 30], [120, 150, 34], [480, 150, 32]], hill: null, hedges: [],
    houses: [[238, 128, 28, 22], [334, 124, 30, 24], [248, 198, 30, 22], [336, 200, 28, 22], [196, 162, 26, 22], [376, 162, 28, 22], [262, 90, 26, 20], [318, 84, 26, 20]],
    flag: { x: 300, y: 170 }, labels: [['Bastogne', 300, 22]], nm: { de: { hvy: 'Tiger II' }, us: { td: 'M18 Hellcat' } },
    A: [['hvy', 300, 800], ['tank', 230, 810, 'Panther'], ['tank', 370, 810], ['inf', 150, 850], ['inf', 230, 860], ['inf', 370, 860], ['inf', 450, 850], ['mg', 300, 852], ['art', 260, 886], ['art', 340, 886]],
    xs: { de: [['art', 90, 880], ['td', 440, 765], ['inf', 490, 870]] },
    D: [['tank', 260, 265], ['td', 350, 255], ['at', 300, 330], ['inf', 250, 175], ['inf', 350, 165], ['art', 300, 40], ['tank', 300, 235], ['mg', 250, 330], ['hvy', 225, 375], ['mg', 400, 285], ['inf', 275, 300], ['inf', 180, 290], ['tank', 380, 415], ['inf', 420, 340], ['mg', 180, 350], ['mg', 220, 200, 'M45 dörtlü montaj']],
    wave: [['tank', 270], ['tank', 330], ['inf', 240], ['inf', 360]], wt: 85
  },

  ber: {
    n: 'Berlin', y: 'Nisan 1945', obj: 'Reichstag', s: ['su', 'de'], only: 'su', z: { su: 2 }, seed: 79, hs: 'ruin', rc: URB,
    b: 'Kızıl Ordu, Spree’yi Moltke Köprüsü’nden geçerek Reichstag’a yürüdü. Yıkık sokaklarda her bina bir mevzidir ve köprüden başka geçit yoktur.',
    g: '#8a8476', fc: GREY, rot: .2,
    river: { p: [[0, 566], [200, 556], [400, 570], [600, 560]], w: 40, br: [300], deep: 1 },
    roads: [[[300, 900], [300, 0]], [[150, 0], [150, 535]], [[450, 0], [450, 535]], [[150, 595], [150, 900]], [[450, 595], [450, 900]], [[0, 280], [600, 280]], [[0, 470], [600, 470]], [[0, 700], [600, 700]]],
    forests: [[75, 130, 60]], hill: null, hedges: [],
    houses: [[230, 92, 140, 62, 'dome'],
      ...blocks(79, STREETS, [-14, 280, 470, 540], (x, y, w, h) => (x < 160 && y < 210) || (x + w > 195 && x < 405 && y < 270)),
      ...blocks(80, STREETS, [586, 700], () => false)],
    flag: { x: 300, y: 200 }, labels: [['Reichstag', 300, 84], ['Spree', 80, 602], ['Moltke Köprüsü', 395, 612], ['Tiergarten', 75, 215]],
    nm: { su: { hvy: 'IS-2', tank: 'T-34/85' }, de: { inf: 'Volkssturm mangası' } },
    A: [['hvy', 300, 800], ['tank', 230, 810], ['tank', 370, 810], ['inf', 150, 850], ['inf', 230, 860], ['inf', 370, 860], ['inf', 450, 850], ['mg', 300, 852], ['art', 260, 886], ['art', 340, 886]],
    xs: { su: [['tank', 405, 800], ['inf', 380, 785], ['art', 520, 885], ['tank', 465, 800], ['mg', 345, 785]] },
    D: [['at', 300, 510], ['at', 215, 500], ['mg', 240, 490], ['mg', 360, 490], ['inf', 150, 430], ['inf', 450, 420], ['inf', 230, 240], ['inf', 370, 240], ['hvy', 300, 320], ['art', 300, 40], ['mg', 300, 250], ['tank', 240, 350], ['at', 390, 505], ['inf', 385, 215], ['tank', 195, 350], ['inf', 420, 440], ['mg', 215, 205, '2 cm Flakvierling']],
    wave: [['inf', 260], ['inf', 340], ['td', 300]], wt: 95,
    xd: { su: [['inf', 335, 225], ['at', 335, 520]] }
  },

  /* yalnızca saldıran ordunun oynadığı cepheler (only) */
  mos: {
    n: 'Moskova', y: 'Aralık 1941', obj: 'Klin kavşağı', s: ['su', 'de'], only: 'su', z: { su: 2 }, seed: 19, slow: .85, pine: 1, hs: 'snow', rc: ['#8f897e', '#b7b2a8'],
    b: 'Alman orduları Moskova önlerinde donup kalınca Kızıl Ordu 5 Aralık’ta karşı taarruza geçti. Klin on gün sonra kurtarıldı. Kar herkesi yavaşlatır; ormanlardan yaklaş.',
    g: '#e3e7e6', fc: ['#eef0ef', '#dde2e1', '#e8ebe9', '#d6dcdb', '#f3f4f3'], rot: .5, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 230], [300, 190], [600, 215]]],
    forests: [[95, 690, 58], [505, 680, 58], [70, 470, 48], [530, 450, 52], [165, 340, 32], [440, 330, 32], [90, 90, 45], [510, 85, 45]], hill: null, hedges: [],
    houses: [[236, 140, 28, 22], [336, 136, 30, 24], [244, 214, 30, 22], [338, 218, 28, 22], [190, 170, 26, 22], [386, 166, 28, 22], [262, 92, 26, 20]],
    flag: { x: 300, y: 185 }, labels: [['Klin', 300, 22]], nm: { de: { tank: 'Panzer III' } },
    A: [['tank', 220, 800], ['tank', 300, 790], ['tank', 380, 800], ['hvy', 300, 830], ['inf', 220, 855], ['inf', 380, 855], ['inf', 460, 845], ['mg', 260, 850], ['art', 260, 886], ['art', 340, 886], ['art', 330, 886]],
    D: [['at', 300, 375], ['tank', 225, 285], ['tank', 375, 280], ['inf', 165, 340], ['inf', 440, 330], ['inf', 255, 180], ['mg', 345, 190], ['art', 300, 45], ['at', 200, 400], ['inf', 300, 290], ['mg', 250, 330], ['mg', 385, 195, '2 cm Flakvierling']],
    xd: { su: [['mg', 150, 230], ['at', 335, 385], ['mg', 100, 225]] },
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 100
  },

  kie: {
    n: 'Kiev', y: 'Kasım 1943', obj: 'Kiev yolu', s: ['su', 'de'], only: 'su', z: { su: 1 }, seed: 37,
    b: 'Kızıl Ordu Dinyeper’i geçip kuzeyde bir köprübaşı tuttu ve 6 Kasım’da Kiev’i kurtardı. Nehir derindir; üç duba köprüden birini seç ya da kuvvetini böl.',
    g: '#9a9a5c', fc: ['#a8a566', '#94955a', '#b0ab70', '#8b8f55', '#a09c60'], rot: .4,
    river: { p: [[0, 600], [150, 585], [300, 600], [450, 588], [600, 604]], w: 58, br: [150, 300, 450], deep: 1 },
    roads: [[[300, 900], [300, 0]], [[150, 900], [150, 420], [300, 200]], [[450, 900], [450, 420], [300, 200]]],
    forests: [[70, 480, 42], [530, 480, 42], [80, 220, 50], [520, 210, 50], [225, 420, 26], [60, 760, 45], [545, 770, 45]], hill: null, hedges: [],
    houses: [[230, 130, 30, 24], [340, 126, 30, 24], [222, 200, 28, 22], [350, 204, 30, 24], [255, 70, 28, 22], [325, 60, 28, 22]],
    flag: { x: 300, y: 175 }, labels: [['Dinyeper', 75, 650], ['Kiev yolu', 300, 22]], nm: { su: { td: 'SU-85' } },
    A: [['tank', 150, 780], ['td', 250, 790], ['td', 350, 790], ['tank', 450, 780], ['inf', 130, 840], ['inf', 210, 850], ['inf', 300, 840], ['inf', 390, 850], ['inf', 470, 840], ['mg', 300, 865], ['art', 250, 886], ['art', 350, 886], ['hvy', 300, 810], ['inf', 140, 810]],
    D: [['mg', 160, 500], ['inf', 225, 420], ['tank', 240, 290], ['td', 365, 285], ['inf', 300, 190], ['art', 300, 40], ['hvy', 325, 345], ['inf', 375, 420], ['at', 270, 280], ['inf', 290, 445], ['inf', 230, 265], ['at', 370, 265], ['mg', 300, 325], ['inf', 180, 215], ['mg', 215, 180, '2 cm Flakvierling']],
    xd: { su: [['inf', 160, 190], ['mg', 205, 95], ['at', 320, 260]] },
    wave: [['tank', 260], ['tank', 340], ['inf', 300]], wt: 95
  },

  bag: {
    n: 'Bagration', y: 'Haziran–Temmuz 1944', obj: 'Minsk yolu', s: ['su', 'de'], only: 'su', z: { su: 1 }, seed: 43,
    b: 'Belarus’taki bu dev taarruz, Alman Merkez Ordular Grubu’nu birkaç haftada çökertti; Borisov 1 Temmuz’da, Minsk 3 Temmuz’da kurtarıldı. Ormanlar piyadeyi saklar, sığ Berezina her yerden geçilir.',
    g: '#7f9650', fc: ['#8ba05a', '#758c4a', '#94a862', '#6f8647', '#86995a'], rot: .3,
    river: { p: [[0, 455], [130, 475], [280, 450], [430, 478], [600, 452]], w: 24, br: [300] },
    roads: [[[300, 900], [300, 0]], [[0, 260], [300, 235], [600, 270]]],
    forests: [[90, 720, 62], [510, 715, 62], [185, 610, 42], [420, 605, 42], [75, 560, 45], [530, 560, 45], [150, 345, 48], [455, 350, 48], [75, 130, 55], [525, 130, 55], [210, 250, 26], [400, 170, 28]], hill: null, hedges: [],
    houses: [[240, 120, 28, 22], [334, 112, 28, 22], [252, 66, 28, 22], [330, 250, 28, 22], [398, 396, 26, 22], [462, 408, 28, 22], [405, 432, 26, 20]],
    flag: { x: 300, y: 175 }, flag2: { x: 440, y: 418, n: 'Borisov' }, labels: [['Borisov', 520, 440], ['Berezina', 80, 515], ['Minsk yolu', 300, 22]], nm: { su: { tank: 'T-34/85', hvy: 'IS-2', td: 'SU-85' }, de: { tank: 'Panther' } },
    A: [['td', 220, 800], ['tank', 300, 785], ['td', 380, 800], ['hvy', 300, 825], ['inf', 130, 840], ['inf', 210, 855], ['inf', 390, 855], ['inf', 470, 840], ['mg', 250, 860], ['art', 260, 886], ['art', 340, 886], ['art', 400, 886]],
    xs: { su: [['tank', 465, 800]] },
    D: [['at', 300, 400], ['at', 210, 330], ['inf', 150, 345], ['inf', 455, 350], ['mg', 360, 390], ['tank', 300, 265], ['inf', 250, 170], ['inf', 360, 180], ['art', 300, 45], ['mg', 230, 300], ['hvy', 300, 215], ['inf', 230, 265], ['at', 510, 508], ['mg', 215, 180, '2 cm Flakvierling']],
    wave: [['tank', 270], ['td', 330], ['inf', 300]], wt: 95
  },

  see: {
    n: 'Seelow Tepeleri', y: 'Nisan 1945', obj: 'Seelow', s: ['su', 'de'], only: 'su', z: { su: 3 }, seed: 59, hs: 'ruin',
    b: 'Berlin yolundaki son büyük savunma hattı, su basmış Oder ovasına tepeden bakıyordu ve dört günde aşıldı. Açık ovada oyalanma; önce tepedeki topları sustur.',
    g: '#8f8f58', fc: ['#9b9860', '#868851', '#a5a06a', '#7e824d', '#93915a'], rot: .3,
    river: { p: [[0, 610], [200, 622], [400, 604], [600, 618]], w: 20, br: [180, 300, 430] },
    roads: [[[300, 900], [300, 0]], [[180, 900], [180, 480], [300, 210]], [[430, 900], [430, 480], [300, 210]]],
    forests: [[60, 380, 40], [545, 370, 40], [80, 110, 42], [520, 110, 42]], hill: { x: 300, y: 230, r: 120 }, hedges: [],
    houses: [[240, 130, 34, 26], [330, 126, 34, 26], [222, 196, 30, 24], [348, 200, 30, 24], [140, 330, 26, 18, 'bunker'], [430, 330, 26, 18, 'bunker'], [262, 70, 30, 24]],
    flag: { x: 300, y: 185 }, labels: [['Seelow Tepeleri', 300, 368], ['Oder ovası', 90, 700]], nm: { su: { tank: 'T-34/85', hvy: 'IS-2' }, de: { inf: 'Volkssturm mangası' } },
    A: [['hvy', 250, 800], ['hvy', 350, 800], ['tank', 190, 805], ['tank', 410, 805], ['inf', 130, 845], ['inf', 210, 855], ['inf', 390, 855], ['inf', 470, 845], ['mg', 300, 850], ['art', 260, 886], ['art', 340, 886], ['tank', 500, 840]],
    D: [['at', 240, 345], ['at', 360, 345], ['mg', 153, 339], ['mg', 443, 339], ['inf', 300, 400], ['inf', 240, 220], ['inf', 370, 220], ['tank', 300, 265], ['art', 300, 45], ['tank', 220, 290], ['td', 380, 290], ['mg', 300, 330], ['inf', 300, 470], ['at', 300, 310], ['td', 340, 240], ['mg', 410, 290], ['mg', 185, 335], ['mg', 215, 190, '2 cm Flakvierling']],
    wave: [['tank', 300], ['inf', 240], ['inf', 360], ['tank', 250], ['inf', 300], ['hvy', 350]], wt: 95,
    xs: { su: [['tank', 100, 810], ['tank', 545, 845], ['inf', 420, 825]] }
  },

  oma: {
    n: 'Omaha Sahili', y: '6 Haziran 1944', obj: 'Colleville yolu', s: ['us', 'de'], only: 'us', z: { us: 4 }, seed: 71, hs: 'bunker', rc: ['#a8955f', '#cdb989'], bank: '#d9c995',
    b: 'Normandiya Çıkarması’nın en kanlı sahili. Dalgaların arasından çık, mayınların ortasındaki açık geçitten yamaca tırman ve beton mevzileri sustur.',
    g: '#b7ab74', fc: ['#beb27c', '#aca26b', '#c6ba86', '#a39a64', '#b5a872'], rot: .15,
    river: { p: [[0, 884], [200, 878], [400, 886], [600, 880]], w: 62, br: [] },
    roads: [[[300, 800], [300, 0]], [[0, 210], [600, 200]]],
    forests: [[80, 320, 34], [525, 310, 34], [75, 100, 42], [530, 95, 42]], hill: null,
    hedges: [[0, 420, 130, 420], [170, 420, 265, 420], [335, 420, 430, 420], [470, 420, 600, 420]],
    mines: [[0, 620, 235, 46], [365, 620, 235, 46]],
    houses: [[185, 480, 30, 20], [385, 480, 30, 20], [245, 130, 30, 24, 'roof'], [330, 126, 30, 24, 'roof'], [235, 226, 28, 22, 'roof'], [340, 230, 28, 22, 'roof']],
    flag: { x: 300, y: 180 }, labels: [['Omaha Sahili', 300, 835], ['Mayın tarlası', 110, 648], ['Mayın tarlası', 490, 648]], nm: { us: { inf: 'Ranger mangası' } },
    A: [['tank', 240, 815], ['tank', 360, 815], ['tank', 300, 800], ['inf', 130, 835], ['inf', 190, 845], ['inf', 250, 850], ['inf', 350, 850], ['inf', 410, 845], ['inf', 470, 835], ['mg', 300, 845], ['art', 260, 880], ['art', 340, 880], ['tank', 180, 820], ['tank', 420, 820], ['mg', 530, 805], ['tank', 500, 785]],
    D: [['mg', 200, 490], ['mg', 400, 490], ['at', 300, 390], ['inf', 450, 395], ['inf', 260, 300], ['inf', 340, 290], ['art', 300, 45], ['mg', 300, 480], ['inf', 220, 400], ['at', 230, 300], ['tank', 395, 410]],
    xd: { us: [['inf', 160, 350], ['mg', 370, 125], ['tank', 245, 260], ['inf', 360, 150], ['inf', 415, 180], ['inf', 265, 165], ['mg', 325, 205], ['inf', 230, 160], ['tank', 195, 245], ['at', 335, 410], ['inf', 400, 380]] },
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 110
  },

  anz: {
    n: 'Anzio', y: 'Mayıs 1944', obj: 'Cisterna', s: ['us', 'de'], only: 'us', z: { us: 2 }, seed: 83,
    b: 'Dört ay sahile sıkışan kolordu 23 Mayıs’ta çemberi yarıp iki gün sonra Cisterna’yı aldı; Roma yolu açıldı. Ovada saklanacak yer azdır, kanalı köprülerden geç.',
    g: '#a3a35e', fc: ['#b0ad68', '#999a58', '#b9b473', '#8f9353', '#a8a463'], rot: .1,
    river: { p: [[0, 540], [200, 548], [400, 536], [600, 545]], w: 18, br: [140, 300, 460] },
    roads: [[[300, 900], [300, 0]], [[140, 900], [140, 380], [300, 190]], [[460, 900], [460, 380], [300, 190]]],
    forests: [[70, 650, 34], [535, 655, 34], [230, 660, 22], [380, 420, 24], [60, 260, 40], [540, 250, 40]], hill: null, hedges: [[0, 440, 110, 440], [490, 440, 600, 440]],
    houses: [[232, 120, 32, 26], [338, 118, 32, 26], [226, 196, 30, 24], [346, 200, 30, 24], [256, 64, 28, 24], [322, 62, 28, 24], [180, 150, 26, 22], [394, 152, 26, 22], [190, 470, 28, 22], [395, 465, 28, 22]],
    flag: { x: 300, y: 175 }, labels: [['Cisterna', 300, 24], ['Mussolini Kanalı', 80, 580]], nm: {},
    A: [['tank', 180, 800], ['tank', 260, 790], ['tank', 340, 790], ['tank', 420, 800], ['td', 300, 825], ['inf', 140, 845], ['inf', 220, 855], ['inf', 380, 855], ['inf', 460, 845], ['mg', 300, 858], ['art', 260, 886], ['art', 340, 886, 'M7 Priest'], ['tank', 280, 775], ['inf', 400, 825], ['inf', 320, 805], ['mg', 510, 780]],
    D: [['at', 300, 440], ['at', 200, 400], ['mg', 400, 455], ['inf', 380, 420], ['inf', 205, 480], ['td', 250, 300], ['inf', 300, 180], ['art', 300, 40], ['mg', 215, 180, '2 cm Flakvierling']],
    xd: { us: [['inf', 155, 325], ['mg', 390, 105], ['tank', 180, 245], ['inf', 415, 235], ['td', 375, 175], ['inf', 300, 300], ['at', 335, 450], ['inf', 250, 295]] },
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 100
  },

  aac: {
    n: 'Aachen', y: 'Ekim 1944', obj: 'Quellenhof Oteli', s: ['us', 'de'], only: 'us', z: { us: 2 }, seed: 97, hs: 'ruin', rc: URB,
    b: 'Müttefiklerin ele geçirdiği ilk büyük Alman şehri, ev ev süren üç haftalık savaşın ardından 21 Ekim’de teslim oldu. Yıkıntılarda piyadeyi öne al, tankı caddeden yürüt.',
    g: '#89847a', fc: GREY, rot: .2, river: null,
    roads: [[[150, 0], [150, 900]], [[300, 0], [300, 900]], [[450, 0], [450, 900]], [[0, 260], [600, 260]], [[0, 480], [600, 480]], [[0, 700], [600, 700]]],
    forests: [[75, 120, 50], [530, 110, 46]], hill: null, hedges: [],
    houses: [[255, 92, 90, 44], ...blocks(97, STREETS, [-14, 260, 480, 700], (x, y, w, h) => (x + w > 205 && x < 395 && y < 250) || (y < 200 && (x < 130 || x > 470)))],
    flag: { x: 300, y: 180 }, labels: [['Quellenhof Oteli', 300, 84]], nm: {},
    A: [['tank', 230, 800], ['tank', 370, 800, 'M4A1(76) Sherman'], ['td', 300, 790], ['inf', 140, 840], ['inf', 210, 855], ['inf', 270, 845], ['inf', 330, 845], ['inf', 390, 855], ['inf', 460, 840], ['mg', 300, 862], ['art', 255, 886], ['art', 345, 886]],
    xs: { us: [['tank', 60, 850]] },
    D: [['at', 300, 420], ['mg', 150, 440], ['mg', 450, 440], ['inf', 390, 350], ['inf', 255, 200], ['inf', 345, 200], ['td', 300, 290], ['art', 300, 40], ['inf', 300, 480], ['at', 215, 255], ['mg', 330, 330], ['mg', 215, 185, '2 cm Flakvierling']],
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 100
  },

  hur: {
    n: 'Hürtgen Ormanı', y: 'Kasım 1944', obj: 'Schmidt köyü', s: ['us', 'de'], only: 'us', z: { us: 4 }, seed: 101, pine: 1,
    b: 'Sık çamların arasında aylar süren yıpratıcı bir savaş. Schmidt köyü 3 Kasım’da alındı, ertesi gün karşı taarruzla geri verildi. Tankları yoldan ayırma; takviye gelmeden köye tutun.',
    g: '#6e7a4c', fc: ['#77834f', '#667246', '#808a58', '#5f6b42', '#727d4e'], rot: .3,
    river: { p: [[0, 520], [150, 505], [300, 525], [450, 508], [600, 528]], w: 16, br: [300] },
    roads: [[[300, 900], [300, 0]], [[0, 190], [600, 180]]],
    forests: [[70, 740, 62], [190, 700, 48], [410, 700, 48], [530, 740, 62], [90, 600, 52], [215, 590, 40], [390, 590, 40], [515, 600, 52], [80, 430, 58], [200, 420, 46], [405, 420, 46], [525, 430, 58], [110, 310, 46], [490, 310, 46], [70, 90, 48], [530, 90, 48]], hill: null, hedges: [],
    houses: [[236, 120, 28, 22], [336, 116, 30, 24], [232, 204, 30, 22], [342, 206, 28, 22], [190, 140, 26, 22], [390, 140, 26, 22]],
    flag: { x: 300, y: 170 }, labels: [['Schmidt', 300, 24], ['Kall Deresi', 100, 552]], nm: {},
    A: [['tank', 270, 800], ['tank', 330, 800], ['inf', 130, 830], ['inf', 190, 845], ['inf', 250, 840], ['inf', 350, 840], ['inf', 410, 845], ['inf', 470, 830], ['mg', 270, 862], ['mg', 330, 862], ['art', 250, 886], ['art', 350, 886], ['td', 300, 825], ['inf', 300, 845], ['tank', 300, 785]],
    D: [['at', 300, 380], ['mg', 205, 440], ['inf', 110, 420], ['inf', 500, 420], ['inf', 250, 230], ['inf', 350, 190], ['art', 300, 40]],
    wave: [['tank', 260], ['td', 340], ['inf', 300]], wt: 110,
    xd: { us: [['at', 335, 390], ['inf', 275, 240], ['at', 365, 390], ['inf', 300, 260], ['mg', 230, 450]] }
  },

  rem: {
    n: 'Remagen', y: '7 Mart 1945', obj: 'Ludendorff Köprüsü', s: ['us', 'de'], only: 'us', z: { us: 1 }, lim: 120, seed: 103,
    b: 'Almanların havaya uçuramadığı köprü, ABD birliklerine Ren’in doğusuna ilk geçidi açtı ve on gün sonra çöktü. Patlayıcılar yeniden hazırlanmadan karşıya geç; oyalanacak vaktin yok.',
    g: '#83985a', fc: ['#8fa364', '#7a9052', '#99ab6d', '#728849', '#89a05e'], rot: .2,
    river: { p: [[0, 560], [150, 568], [300, 558], [450, 570], [600, 560]], w: 66, br: [300], deep: 1 },
    roads: [[[300, 900], [300, 0]], [[0, 455], [600, 455]], [[0, 690], [600, 690]]],
    forests: [[80, 330, 50], [520, 330, 50], [180, 210, 46], [430, 200, 46], [70, 110, 46], [535, 110, 46]], hill: { x: 300, y: 300, r: 90 }, hedges: [],
    houses: [[150, 625, 32, 24], [205, 720, 30, 24], [370, 715, 32, 24], [430, 625, 30, 24], [90, 715, 30, 24], [490, 710, 30, 24], [200, 400, 28, 22], [375, 400, 28, 22], [252, 482, 18, 22, 'ruin'], [332, 482, 18, 22, 'ruin']],
    flag: { x: 300, y: 440 }, labels: [['Ren Nehri', 90, 618], ['Erpeler Ley', 300, 408], ['Remagen', 520, 770]], nm: {},
    A: [['tank', 240, 800], ['tank', 300, 785, 'M4A1(76) Sherman'], ['tank', 360, 800], ['inf', 140, 835], ['inf', 210, 848], ['inf', 270, 840], ['inf', 330, 840], ['inf', 390, 848], ['mg', 300, 862], ['art', 250, 886], ['art', 350, 886]],
    xs: { us: [['tank', 65, 780], ['inf', 50, 840], ['art', 480, 890], ['td', 95, 795], ['mg', 485, 775], ['tank', 385, 810], ['tank', 480, 860]] },
    D: [['mg', 245, 470], ['mg', 355, 470], ['at', 300, 350], ['inf', 200, 420], ['inf', 400, 420], ['inf', 300, 300], ['tank', 300, 230], ['art', 300, 40], ['tank', 250, 260], ['mg', 300, 400]],
    wave: [['tank', 270], ['tank', 330], ['inf', 300]], wt: 95
  },

  tob: {
    n: 'Tobruk', y: 'Kasım 1941', obj: 'Ed Duda', s: ['uk', 'de'], only: 'uk', z: { uk: 2 }, seed: 107, hs: 'bunker', rc: ['#a8915e', '#cbb27c'],
    b: 'Crusader Harekâtı, kuşatılmış Tobruk’u kurtarmak için başladı. Defalarca el değiştiren Sidi Rezegh’i al, sonra kentten çıkan birliklerle Ed Duda’da buluş. 88’likleri topçu ve sisle aş.',
    g: '#d3b97f', fc: ['#dcc38c', '#cfb47c', '#c8ad76', '#e0cb98', '#c4a870'], rot: .3, river: null,
    roads: [[[200, 900], [280, 500], [300, 0]], [[0, 250], [600, 220]]],
    forests: [], hill: { x: 430, y: 420, r: 80 }, hedges: [],
    houses: [[170, 400, 26, 18], [420, 410, 26, 18], [255, 240, 26, 18], [335, 236, 26, 18], [210, 130, 26, 18], [375, 126, 26, 18]],
    flag: { x: 300, y: 180 }, flag2: { x: 430, y: 395, n: 'Sidi Rezegh' }, labels: [['Ed Duda', 300, 30], ['← Tobruk', 70, 190], ['Sidi Rezegh', 500, 480]], nm: { uk: { tank: 'Crusader' }, de: { tank: 'Panzer III', at: '88 mm Flak' } },
    A: [['tank', 130, 800], ['tank', 200, 790], ['tank', 270, 800], ['tank', 340, 800], ['tank', 410, 790], ['tank', 470, 800], ['inf', 170, 850], ['inf', 250, 855], ['inf', 350, 855], ['inf', 430, 850], ['mg', 300, 845], ['art', 250, 885], ['art', 350, 885], ['tank', 300, 770], ['tank', 240, 770], ['inf', 300, 870], ['art', 300, 888], ['tank', 300, 820], ['art', 200, 885], ['tank', 150, 845]],
    D: [['at', 300, 400], ['tank', 220, 300], ['tank', 385, 300, 'M13/40'], ['inf', 183, 409, 'Bersaglieri mangası'], ['mg', 433, 419], ['inf', 268, 249], ['inf', 348, 245], ['art', 300, 50], ['tank', 360, 405]],
    xd: { uk: [['inf', 160, 185], ['mg', 405, 150], ['inf', 340, 160], ['td', 205, 265], ['inf', 415, 230], ['inf', 370, 145], ['td', 305, 215], ['inf', 270, 200]] },
    wave: [['tank', 260], ['tank', 340], ['inf', 300]], wt: 95
  },

  cas: {
    n: 'Monte Cassino', y: 'Ocak–Mayıs 1944', obj: 'Manastır Tepesi', s: ['uk', 'de'], only: 'uk', z: { uk: 4 }, seed: 109, hs: 'ruin',
    b: 'Roma yolunu kapatan tepe ancak dördüncü büyük saldırıda, 18 Mayıs’ta düştü. Alman paraşütçüler manastırın yıkıntılarını mevziye çevirdi. Sis altında tırman, topçuyu geride tut.',
    g: '#9a9462', fc: ['#a59e6b', '#8f8a5a', '#aea776', '#858153', '#9c9665'], rot: .4,
    river: { p: [[0, 650], [180, 662], [360, 645], [600, 660]], w: 24, br: [200, 300, 410] },
    roads: [[[300, 900], [300, 560], [200, 470], [390, 370], [300, 200]], [[0, 560], [600, 560]]],
    forests: [[80, 460, 42], [525, 450, 42], [75, 270, 46], [530, 260, 46], [90, 760, 38], [515, 765, 38]], hill: { x: 300, y: 220, r: 140 }, hedges: [],
    houses: [[240, 92, 120, 56], [235, 585, 30, 22], [335, 585, 32, 24], [160, 590, 28, 22], [420, 588, 28, 22], [180, 320, 26, 20], [400, 300, 26, 20]],
    flag: { x: 300, y: 190 }, labels: [['Manastır', 300, 84], ['Cassino', 300, 628], ['Rapido', 60, 700]], nm: { de: { inf: 'Fallschirmjäger mangası' } },
    A: [['tank', 240, 800], ['tank', 360, 800], ['inf', 120, 840], ['inf', 180, 850], ['inf', 240, 845], ['inf', 360, 845], ['inf', 420, 850], ['inf', 480, 840], ['mg', 300, 855], ['art', 250, 886], ['art', 350, 886], ['mg', 120, 800], ['art', 60, 886], ['art', 140, 886], ['art', 280, 886], ['tank', 170, 790], ['art', 500, 886], ['tank', 90, 815]],
    D: [['mg', 250, 540], ['inf', 350, 540], ['at', 300, 360], ['inf', 412, 310], ['mg', 265, 160], ['inf', 340, 160], ['art', 300, 45], ['inf', 300, 300], ['inf', 250, 250], ['mg', 360, 250], ['mg', 215, 195, '2 cm Flakvierling']],
    xd: { uk: [['inf', 155, 110], ['mg', 190, 145], ['art', 330, 45], ['inf', 135, 330]] },
    wave: [['inf', 250], ['inf', 350], ['tank', 300]], wt: 105
  },

  cae: {
    n: 'Caen', y: 'Temmuz 1944', obj: 'Bourguébus Sırtı', s: ['uk', 'de'], only: 'uk', z: { uk: 3 }, seed: 113,
    b: 'Goodwood Harekâtı’nda yüzlerce İngiliz tankı Caen’in doğusundaki açık tarlalara sürüldü, ama sırttaki toplar ağır kayıp verdirdi. Köyleri piyadeyle temizlemeden tankları ileri atma.',
    g: '#a8a75e', fc: ['#b8b268', '#9da057', '#c2bb74', '#929650', '#aeaa62'], rot: .2, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 620], [600, 600]], [[0, 400], [600, 380]]],
    forests: [[75, 720, 36], [530, 715, 36], [60, 280, 38], [545, 270, 38]], hill: { x: 300, y: 210, r: 105 },
    hedges: [[0, 510, 120, 510], [180, 510, 265, 510], [335, 510, 420, 510], [480, 510, 600, 510]],
    houses: [[150, 420, 30, 24], [195, 428, 28, 22], [395, 410, 30, 24], [440, 418, 28, 22], [240, 130, 30, 24], [335, 126, 30, 24], [228, 205, 28, 22], [350, 208, 28, 22]],
    flag: { x: 300, y: 175 }, labels: [['Bourguébus Sırtı', 300, 336], ['Caen →', 550, 830]], nm: {},
    A: [['tank', 150, 800], ['tank', 225, 790, 'Sherman Firefly'], ['tank', 375, 790, 'Sherman Firefly'], ['tank', 450, 800], ['hvy', 300, 800], ['inf', 160, 848], ['inf', 240, 855], ['inf', 360, 855], ['inf', 440, 848], ['art', 250, 886], ['art', 350, 886, 'Sexton'], ['tank', 265, 815], ['tank', 335, 815]],
    D: [['at', 240, 350], ['at', 365, 350], ['inf', 180, 445], ['inf', 425, 435], ['mg', 300, 400], ['tank', 250, 260], ['tank', 350, 260], ['art', 300, 45], ['inf', 300, 300], ['td', 205, 215], ['mg', 250, 310], ['mg', 215, 180, '2 cm Flakvierling']],
    wave: [['hvy', 300], ['inf', 250], ['inf', 350]], wt: 100
  },

  /* Pasifik ve Asya */
  sin: {
    n: 'Singapur', y: 'Şubat 1942', obj: 'Bukit Timah', s: ['jp', 'uk'], only: 'jp', z: { jp: 1 }, lim: 150, seed: 137, palm: 1,
    b: 'Adaya giden set havaya uçurulmuştu; Japonlar Johor Boğazı’nı botlarla geçip Bukit Timah’a yürüdü. Kent 15 Şubat’ta teslim oldu. Cephanen azalıyor, acele et. Karşında tank yok.',
    g: '#7f9c4c', fc: ['#8aa756', '#74913f', '#94b05f', '#6c883b', '#86a251'], rot: .2,
    river: { p: [[0, 715], [150, 700], [300, 712], [450, 698], [600, 710]], w: 50, br: [] },
    roads: [[[300, 665], [300, 0]], [[0, 345], [300, 320], [600, 345]], [[300, 900], [300, 760]]],
    forests: [...grove(60, 236, 400, 620), ...grove(364, 560, 400, 620), [70, 230, 44], [530, 225, 44], [80, 70, 46], [525, 70, 46], [70, 800, 40], [535, 800, 40]],
    hill: { x: 300, y: 205, r: 105 }, hedges: [],
    houses: [[225, 110, 30, 24], [345, 106, 32, 24], [190, 170, 28, 22], [385, 172, 28, 22], [250, 60, 28, 22], [325, 56, 28, 22], [225, 345, 28, 20], [350, 350, 28, 20]],
    flag: { x: 300, y: 195 }, labels: [['Bukit Timah', 300, 92], ['Johor Boğazı', 110, 766]], nm: {},
    A: [['tank', 230, 800], ['tank', 370, 800], ['tank', 180, 810, 'Tip 95 Ha-Go'], ['tank', 420, 810, 'Tip 95 Ha-Go'], ['inf', 130, 840], ['inf', 200, 850], ['inf', 260, 842], ['inf', 340, 842], ['inf', 400, 850], ['inf', 470, 840], ['mg', 300, 858], ['art', 250, 886], ['art', 350, 886]],
    D: [['mg', 300, 430], ['inf', 235, 355], ['inf', 365, 360], ['inf', 150, 300], ['inf', 450, 300], ['mg', 300, 280], ['inf', 300, 180], ['art', 300, 50], ['inf', 180, 420], ['inf', 420, 420], ['mg', 215, 300], ['mg', 385, 300], ['inf', 300, 360], ['mg', 300, 390], ['inf', 230, 285], ['mg', 370, 285], ['inf', 300, 345], ['art', 180, 235], ['inf', 420, 235], ['mg', 215, 200, '40 mm Bofors']],
    wave: [['inf', 250], ['inf', 350], ['mg', 300]], wt: 90
  },

  gua: {
    n: 'Guadalcanal', y: 'Ekim 1942', obj: 'Henderson Havaalanı', s: ['jp', 'us'], only: 'jp', z: { jp: 4 }, seed: 127, palm: 1, hs: 'hut',
    b: 'Japon birlikleri, ABD’nin elindeki havaalanını geri almak için günlerce ormanda yürüyüp güneyden, gece saldırdı; hattı yaramadı. Tankın yok; hafif tabur toplarını piyadenin hemen arkasında tut. Ağaçların arasından yaklaş, açıklıkta makineli tüfekler bekliyor.',
    g: '#75934a', fc: ['#809d52', '#6b8843', '#89a65a', '#637f3d', '#7a974d'], rot: .4, river: null,
    roads: [[[300, 900], [290, 560], [300, 235], [300, 0]], [[0, 250], [300, 235], [600, 255]]], strip: [[80, 118, 440, 46, '#a99a6c']],
    forests: [[75, 750, 62], [190, 815, 46], [410, 805, 50], [530, 735, 62], [105, 610, 52], [485, 600, 54], [215, 690, 36], [385, 685, 36], [60, 465, 46], [545, 455, 46], [170, 530, 30], [430, 515, 30], [65, 330, 30], [540, 335, 30], [75, 50, 38], [530, 50, 38]],
    hill: { x: 300, y: 430, r: 95 }, hedges: [],
    houses: [[140, 66, 26, 20], [215, 60, 28, 20], [360, 62, 28, 20], [440, 68, 26, 20], [195, 186, 26, 18], [385, 188, 26, 18], [120, 196, 26, 18], [465, 200, 26, 18]],
    flag: { x: 300, y: 215 }, labels: [['Henderson Havaalanı', 300, 112], ['Kanlı Sırt', 300, 540]], nm: { us: { inf: 'Deniz piyadesi mangası' }, jp: { art: 'Tip 92 tabur topu' } },
    A: [['inf', 110, 820], ['inf', 160, 840], ['inf', 210, 828], ['inf', 260, 840], ['inf', 300, 822], ['inf', 340, 840], ['inf', 390, 828], ['inf', 440, 840], ['inf', 490, 820], ['mg', 240, 862], ['mg', 300, 856], ['mg', 360, 862], ['art', 230, 886], ['art', 370, 886], ['art', 300, 886]],
    D: [['mg', 250, 440], ['mg', 350, 440], ['inf', 300, 455], ['inf', 200, 330], ['inf', 400, 330], ['mg', 300, 300], ['inf', 300, 205], ['art', 300, 60], ['inf', 400, 260], ['inf', 230, 260]],
    wave: [['inf', 250], ['inf', 350], ['inf', 300]], wt: 100,
    xs: { jp: [['mg', 325, 875], ['inf', 210, 860], ['mg', 185, 870], ['inf', 440, 865]] }
  },

  iwo: {
    n: 'Iwo Jima', y: 'Şubat 1945', obj: 'Suribachi Dağı', s: ['us', 'jp'], only: 'us', z: { us: 4 }, seed: 131, slow: .9, hs: 'bunker', rc: ['#4d4842', '#8d857a'], bank: '#3d3935',
    b: 'Volkanik kül araçları yavaşlatıyor, adanın altı tünellerle örülü. Deniz piyadeleri 23 Şubat’ta Suribachi’nin tepesine bayrak dikti, ama adadaki savaş bir aydan uzun sürdü. Mayınların iki yanından ilerle, dev havanın altında toplu durma.',
    g: '#77716a', fc: ['#827b72', '#6d675f', '#8b8479', '#645f58', '#7b756b'], rot: .3,
    river: { p: [[0, 918], [200, 910], [400, 918], [600, 910]], w: 60, br: [] },
    roads: [[[60, 800], [130, 500], [300, 235], [300, 0]], [[540, 800], [470, 500], [300, 235]]],
    forests: [[70, 110, 28], [535, 120, 28], [60, 330, 22]], hill: { x: 300, y: 190, r: 130 }, hedges: [],
    mines: [[180, 570, 240, 46]],
    houses: [[170, 440, 28, 20], [400, 440, 28, 20], [250, 340, 26, 18], [330, 336, 26, 18], [130, 310, 26, 18], [445, 310, 26, 18], [286, 262, 28, 18], [225, 140, 26, 18], [350, 140, 26, 18]],
    flag: { x: 300, y: 190 }, labels: [['Suribachi', 300, 100], ['Mayın tarlası', 300, 598]], nm: { us: { inf: 'Deniz piyadesi mangası' } },
    A: [['tank', 200, 800], ['tank', 280, 790], ['tank', 360, 800], ['tank', 430, 800], ['inf', 110, 830], ['inf', 170, 838], ['inf', 230, 832], ['inf', 290, 838], ['inf', 350, 832], ['inf', 410, 838], ['inf', 480, 830], ['mg', 250, 848], ['mg', 390, 848], ['art', 220, 866], ['art', 330, 866], ['tank', 320, 815], ['inf', 260, 815]],
    D: [['mg', 184, 450], ['mg', 414, 450], ['at', 263, 349], ['inf', 343, 345], ['inf', 143, 319], ['inf', 458, 319], ['mg', 300, 271], ['inf', 240, 200], ['inf', 360, 200], ['at', 400, 260, 'Tip 88 uçaksavar topu'], ['art', 300, 50],
      ['inf', 300, 320], ['at', 200, 262], ['inf', 200, 400], ['inf', 400, 400], ['mg', 250, 290], ['art', 240, 120, 'Tip 98 havanı'], ['tank', 330, 290, 'Tip 95 Ha-Go'], ['inf', 330, 400]],
    wave: [['inf', 250], ['inf', 350], ['tank', 300]], wt: 110,
    xs: { us: [['inf', 145, 825], ['inf', 95, 810]] }
  },

  koh: {
    n: 'Kohima', y: 'Nisan 1944', obj: 'Garrison Tepesi', s: ['jp', 'uk'], only: 'jp', z: { jp: 3 }, seed: 139,
    b: 'Imphal yolunu tutan bu dağ kasabasında iki taraf, bir tenis kortunun iki ucundan birbirine el bombası attı. Tankın yok, dağ toplarının yarısı da geride kaldı. Piyadeyi ormandan yürüt.',
    g: '#6f8a4a', fc: ['#7b9654', '#647e41', '#86a05e', '#5c753b', '#75904e'], rot: .4, river: null,
    roads: [[[300, 900], [300, 650], [170, 550], [410, 440], [330, 345], [440, 240], [420, 0]]], strip: [[258, 292, 64, 34, '#b98a58']],
    forests: [[80, 780, 58], [520, 775, 58], [190, 690, 42], [420, 680, 44], [75, 600, 50], [530, 580, 52], [280, 590, 30], [80, 420, 48], [535, 400, 46], [230, 470, 28], [90, 240, 46], [530, 215, 42], [100, 70, 48], [300, 60, 34], [530, 60, 44]],
    hill: { x: 300, y: 235, r: 135 }, hedges: [[130, 510, 225, 510], [320, 500, 450, 500], [170, 385, 255, 385], [355, 395, 455, 395]],
    houses: [[340, 286, 32, 22], [225, 180, 30, 22], [350, 168, 28, 22], [275, 130, 32, 24], [215, 250, 28, 20], [400, 130, 26, 20]],
    flag: { x: 300, y: 225 }, labels: [['Garrison Tepesi', 300, 112], ['Tenis kortu', 190, 316]], nm: { jp: { art: 'Tip 94 dağ topu' } },
    A: [['inf', 110, 825], ['inf', 160, 840], ['inf', 210, 830], ['inf', 260, 840], ['inf', 340, 840], ['inf', 390, 830], ['inf', 440, 840], ['inf', 490, 825], ['inf', 300, 828], ['mg', 230, 858], ['mg', 300, 850], ['mg', 370, 858], ['art', 240, 886], ['art', 360, 886]],
    D: [['mg', 300, 345], ['inf', 235, 375], ['inf', 375, 380], ['mg', 356, 297], ['inf', 240, 190], ['art', 300, 100], ['inf', 300, 420]],
    wave: [['inf', 250], ['inf', 350], ['mg', 300]], wt: 80,
    xs: { jp: [['inf', 475, 860], ['inf', 455, 810]] }
  },

  man: {
    n: 'Mançurya', y: 'Ağustos 1945', obj: 'Mudanciang', s: ['su', 'jp'], only: 'su', z: { su: 2 }, seed: 149, pine: 1,
    b: 'Savaşın son büyük taarruzlarından biri. Japonlar Mudan Nehri’ndeki üç köprüyü de havaya uçurdu; kent 16 Ağustos’ta düştü. Gizlenmiş tanksavarlar çok tank yaktı: önce onları topçuyla sustur, sonra nehri geç.',
    g: '#93a15a', fc: ['#9fac64', '#87954f', '#aab870', '#7d8b48', '#98a55e'], rot: .3,
    river: { p: [[0, 480], [150, 466], [300, 484], [450, 468], [600, 482]], w: 40, br: [] },
    roads: [[[170, 900], [170, 520]], [[170, 430], [300, 200], [300, 0]], [[430, 900], [430, 520]], [[430, 430], [300, 200]], [[0, 200], [600, 200]]],
    forests: [[65, 760, 52], [300, 740, 46], [540, 765, 50], [70, 600, 46], [300, 590, 34], [535, 600, 46], [60, 350, 44], [545, 345, 44], [80, 70, 48], [530, 70, 48]], hill: null, hedges: [],
    houses: [[215, 130, 32, 24], [350, 126, 32, 24], [150, 150, 30, 22], [425, 152, 30, 22], [225, 225, 30, 22], [348, 228, 30, 22], [160, 226, 28, 20], [420, 226, 28, 20], [255, 66, 30, 22], [325, 62, 30, 22]],
    flag: { x: 300, y: 185 }, labels: [['Mudanciang', 300, 46], ['Mudan Nehri', 300, 536]], nm: { su: { tank: 'T-34/85' } },
    A: [['tank', 400, 800], ['inf', 150, 845], ['inf', 230, 855], ['inf', 370, 855], ['inf', 450, 845], ['mg', 300, 850], ['art', 260, 886], ['art', 340, 886]],
    D: [['at', 170, 410], ['at', 430, 410], ['mg', 200, 400], ['mg', 400, 400], ['inf', 240, 330], ['inf', 360, 330], ['inf', 235, 235], ['inf', 360, 238], ['art', 300, 50],
      ['inf', 170, 330], ['inf', 430, 330], ['at', 300, 420], ['mg', 300, 330], ['art', 240, 50], ['inf', 100, 400], ['inf', 500, 400], ['at', 240, 290], ['art', 360, 50], ['inf', 300, 290], ['mg', 215, 190, '20 mm Tip 98']],
    wave: [['inf', 250], ['inf', 350], ['inf', 300]], wt: 95
  },

  /* Leningrad ve Tunus */
  len: {
    n: 'Leningrad', y: 'Ocak 1943', obj: '5 No’lu Yerleşim', s: ['su', 'de'], only: 'su', z: { su: 3 }, seed: 151, slow: .85, pine: 1, hs: 'snow', bank: '#b9c3c6', rc: ['#8f897e', '#b7b2a8'],
    b: 'İskra Harekâtı’nda iki Sovyet cephesi birbirine doğru ilerledi ve 18 Ocak’ta kuşatmada dar bir koridor açtı. Donmuş Neva’yı istihkâmcıların geçitlerinden aş, iki hedefi de al. Bölgede Tiger var.',
    g: '#e3e7e6', fc: ['#eef0ef', '#dde2e1', '#e8ebe9', '#d6dcdb', '#f3f4f3'], rot: .3,
    river: { p: [[0, 690], [150, 678], [300, 692], [450, 680], [600, 694]], w: 70, br: [180, 420], ice: 1 },
    roads: [[[180, 900], [180, 560], [115, 440], [115, 0]], [[420, 900], [420, 420], [330, 190], [330, 0]], [[115, 440], [330, 300]]],
    forests: [[300, 560, 34], [545, 560, 46], [240, 420, 32], [520, 400, 42], [210, 250, 38], [530, 230, 44], [215, 90, 36], [490, 80, 46], [40, 250, 34]], hill: null, hedges: [],
    houses: [[60, 392, 28, 22], [140, 388, 28, 22], [64, 462, 28, 22], [146, 466, 28, 22], [272, 140, 28, 22], [366, 142, 28, 22], [276, 214, 28, 22], [372, 216, 28, 22], [300, 90, 26, 20]],
    flag: { x: 330, y: 185 }, flag2: { x: 115, y: 435, n: 'Şlisselburg' }, labels: [['Neva', 300, 696], ['Şlisselburg', 90, 525], ['5 No’lu Yerleşim', 330, 76]], nm: {},
    A: [['tank', 180, 800], ['tank', 300, 790], ['tank', 420, 800], ['inf', 150, 845], ['inf', 230, 855], ['inf', 370, 855], ['inf', 450, 845], ['inf', 300, 830], ['mg', 300, 850], ['art', 260, 886], ['art', 340, 886], ['tank', 240, 790]],
    D: [['mg', 180, 590], ['mg', 420, 590], ['inf', 115, 420], ['at', 160, 440], ['inf', 80, 470], ['at', 400, 440], ['inf', 300, 350], ['inf', 290, 190], ['hvy', 330, 260], ['art', 330, 40], ['inf', 60, 420], ['mg', 245, 190, '2 cm Flakvierling']],
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 120,
    xd: { su: [['at', 450, 460], ['inf', 45, 465], ['at', 210, 460]] }
  },

  kas: {
    n: 'Kasserine Geçidi', y: 'Şubat 1943', obj: 'Kasserine', s: ['de', 'us'], only: 'de', z: { de: 2 }, seed: 157, rc: ['#9c8a5e', '#c9b887'],
    b: 'Rommel, Tunus’taki bu geçidi 20 Şubat’ta aldı; İtalyan Bersaglieri’ler de saldırının önündeydi. ABD ordusu Almanlarla ilk büyük karşılaşmasında ağır kayıp verdi. Mayınlardaki iki geçitten gir.',
    g: '#bba970', fc: ['#c7b57b', '#b09e66', '#d0bf86', '#a8965f', '#beac74'], rot: .4,
    river: { p: [[0, 470], [150, 486], [300, 466], [450, 484], [600, 470]], w: 16, br: [210, 400] },
    roads: [[[210, 900], [210, 440], [300, 300], [300, 0]], [[400, 900], [400, 440], [300, 300]]],
    forests: [[50, 390, 36], [552, 400, 38], [70, 240, 40], [530, 240, 40], [60, 80, 44], [540, 80, 44], [80, 740, 34], [520, 745, 34]], hill: { x: 300, y: 200, r: 110 }, hedges: [],
    mines: [[0, 590, 172, 44], [248, 590, 114, 44], [438, 590, 162, 44]],
    houses: [[235, 120, 30, 22], [345, 118, 30, 22], [220, 190, 28, 20], [360, 194, 28, 20], [265, 60, 28, 20]],
    flag: { x: 300, y: 185 }, labels: [['Kasserine', 300, 36], ['Mayın tarlası', 85, 620], ['Mayın tarlası', 515, 620]], nm: { us: { tank: 'M3 Stuart' }, de: { tank: 'Panzer III' } },
    A: [['tank', 170, 800], ['tank', 250, 790], ['tank', 350, 790, 'Panzer IV'], ['tank', 430, 800, 'Panzer IV'], ['td', 300, 810, 'Semovente 75/18'], ['inf', 130, 845], ['inf', 200, 852], ['inf', 400, 852], ['inf', 470, 845], ['inf', 260, 845, 'Bersaglieri mangası'], ['inf', 340, 845, 'Bersaglieri mangası'], ['mg', 300, 862], ['art', 250, 886], ['art', 350, 886]],
    D: [['mg', 210, 430], ['mg', 400, 430], ['inf', 250, 380], ['inf', 350, 380], ['tank', 240, 300], ['tank', 370, 300], ['tank', 300, 260, 'M4 Sherman'], ['inf', 230, 200], ['inf', 370, 205], ['art', 300, 50]],
    wave: [['tank', 260], ['tank', 340, null, 'M4 Sherman'], ['inf', 300]], wt: 95,
    xd: { de: [['tank', 420, 320], ['inf', 345, 190]] }
  },

  /* Japonya'nın 1942 ilerleyişi ve ada savunmaları */
  sli: {
    n: 'Slim Nehri', y: 'Ocak 1942', obj: 'Slim Köprüsü', s: ['jp', 'uk'], only: 'jp', z: { jp: 1 }, seed: 163, palm: 1,
    b: 'Japon tankları 7 Ocak’ta, her zamanki gibi kanattan dolanmak yerine dar yoldan doğruca yürüdü; savunmayı bir günde yarıp köprüyü aldı. Karşında tank yok, ama yoldaki mayınlardan ve sahra toplarından sakın.',
    g: '#789848', fc: ['#83a352', '#6d8d3e', '#8dac5b', '#658438', '#7f9e4d'], rot: .2,
    river: { p: [[0, 262], [150, 250], [300, 264], [450, 250], [600, 260]], w: 34, br: [300] },
    roads: [[[300, 900], [300, 0]], [[0, 520], [300, 500]]],
    forests: [...grove(60, 236, 560, 740), ...grove(364, 560, 560, 740), [70, 400, 50], [530, 400, 50], [190, 360, 34], [410, 360, 34], [80, 120, 54], [520, 120, 54], [180, 60, 36], [430, 50, 36]],
    hill: null, hedges: [], mines: [[262, 640, 76, 30]],
    houses: [[225, 455, 28, 20], [350, 452, 28, 20], [215, 515, 28, 20], [360, 520, 28, 20], [232, 130, 28, 20], [345, 128, 28, 20]],
    flag: { x: 300, y: 175 }, flag2: { x: 300, y: 480, n: 'Trolak' }, labels: [['Slim Nehri', 110, 302], ['Trolak', 440, 490]], nm: {},
    A: [['tank', 230, 800], ['tank', 370, 800], ['tank', 300, 790], ['tank', 180, 810, 'Tip 95 Ha-Go'], ['tank', 420, 810, 'Tip 95 Ha-Go'], ['inf', 140, 840], ['inf', 210, 850], ['inf', 390, 850], ['inf', 460, 840], ['mg', 300, 850], ['art', 300, 884]],
    D: [['mg', 280, 440], ['inf', 240, 470], ['inf', 364, 470], ['inf', 180, 520], ['inf', 420, 520], ['mg', 300, 210], ['inf', 240, 170], ['inf', 360, 170], ['art', 300, 60], ['art', 330, 540], ['art', 350, 220], ['inf', 300, 325], ['mg', 345, 440], ['inf', 200, 440], ['inf', 400, 450], ['mg', 220, 205, '40 mm Bofors']],
    wave: [['inf', 250], ['inf', 350], ['mg', 300]], wt: 100,
    xs: { jp: [['inf', 355, 835], ['tank', 335, 810]] }
  },

  sit: {
    n: 'Sittang Köprüsü', y: 'Şubat 1942', obj: 'Sittang Köprüsü', s: ['jp', 'uk'], only: 'jp', z: { jp: 2 }, lim: 165, seed: 167, palm: 1,
    b: 'Birmanya’da çekilen İngiliz Hint birlikleri, askerlerinin çoğu daha karşıya geçmeden köprüyü 23 Şubat sabaha karşı havaya uçurdu. Köprü uçmadan yetiş. Tankın yok; Pagoda Tepesi’ni topçuyla döv.',
    g: '#a2a05c', fc: ['#aeac67', '#969451', '#b9b673', '#8b8a4a', '#a8a562'], rot: .3,
    river: { p: [[0, 160], [200, 148], [400, 162], [600, 150]], w: 96, br: [300], deep: 1 },
    roads: [[[300, 900], [270, 600], [300, 400], [300, 0]], [[0, 330], [300, 310]]],
    forests: [[80, 760, 56], [520, 750, 56], [170, 640, 44], [430, 620, 46], [70, 560, 46], [540, 520, 46], [90, 420, 40], [60, 250, 30], [545, 260, 34], [80, 50, 40], [520, 50, 40]],
    hill: { x: 390, y: 420, r: 90 }, hedges: [],
    houses: [[375, 392, 30, 26], [205, 330, 28, 20], [160, 290, 28, 20], [215, 265, 28, 20], [352, 268, 28, 20]],
    flag: { x: 300, y: 265 }, labels: [['Sittang Nehri', 120, 155], ['Pagoda Tepesi', 420, 490]], nm: {},
    A: [['inf', 120, 820], ['inf', 180, 835], ['inf', 240, 825], ['inf', 360, 825], ['inf', 420, 835], ['inf', 480, 820], ['inf', 300, 815], ['mg', 210, 855], ['mg', 300, 850], ['mg', 390, 855], ['art', 260, 886], ['art', 340, 886], ['inf', 300, 770], ['mg', 240, 768], ['inf', 360, 768], ['art', 180, 772], ['inf', 420, 772], ['mg', 120, 790], ['inf', 480, 790]],
    D: [['mg', 390, 410], ['inf', 340, 400], ['inf', 440, 420], ['inf', 240, 370], ['mg', 270, 300], ['inf', 340, 290], ['inf', 220, 290], ['art', 300, 50]],
    wave: [['inf', 280], ['inf', 320], ['mg', 300]], wt: 80
  },

  btn: {
    n: 'Bataan', y: 'Nisan 1942', obj: 'Samat Dağı', s: ['jp', 'us'], only: 'jp', z: { jp: 2 }, seed: 173, palm: 1, hs: 'hut',
    b: 'Üç ay direnen, aç ve hasta düşen Amerikan ve Filipin birliklerine karşı son taarruz 3 Nisan’da başladı. Samat Dağı düştü, Bataan 9 Nisan’da teslim oldu. Topçun bol, 320 mm’lik dev havan da sende: hattı önce uzaktan döv.',
    g: '#6f9048', fc: ['#7a9b52', '#64853e', '#85a55c', '#5c7b38', '#75964d'], rot: .4,
    river: { p: [[0, 600], [150, 584], [300, 604], [450, 588], [600, 600]], w: 18, br: [200, 410] },
    roads: [[[200, 900], [200, 560], [300, 330], [300, 0]], [[410, 900], [410, 560], [300, 330]]],
    forests: [[70, 770, 54], [530, 765, 54], [300, 720, 46], [70, 500, 52], [535, 490, 52], [300, 520, 36], [140, 380, 42], [460, 370, 42], [70, 240, 48], [530, 230, 48], [110, 70, 50], [490, 70, 50]],
    hill: { x: 300, y: 215, r: 135 }, hedges: [],
    houses: [[230, 110, 26, 18], [350, 106, 26, 18], [215, 290, 26, 18], [365, 290, 26, 18]],
    flag: { x: 300, y: 200 }, labels: [['Samat Dağı', 300, 92]], nm: { us: { tank: 'M3 Stuart' }, jp: { tank: 'Tip 95 Ha-Go' } },
    A: [['tank', 230, 800], ['tank', 370, 800, 'Tip 89 I-Go'], ['inf', 120, 830], ['inf', 180, 842], ['inf', 240, 832], ['inf', 360, 832], ['inf', 420, 842], ['inf', 480, 830], ['mg', 270, 852], ['mg', 330, 852], ['art', 200, 884], ['art', 265, 886], ['art', 335, 886], ['art', 400, 884], ['inf', 300, 770], ['art', 240, 690, 'Tip 98 havanı'], ['inf', 360, 768], ['tank', 300, 800, 'Tip 89 I-Go'], ['tank', 450, 800, 'Tip 89 I-Go'], ['tank', 150, 800], ['inf', 300, 815]],
    D: [['mg', 240, 420], ['mg', 360, 420], ['inf', 300, 440], ['inf', 180, 440], ['inf', 420, 440], ['inf', 240, 300], ['inf', 375, 300], ['mg', 300, 290], ['tank', 250, 200], ['tank', 350, 200], ['art', 300, 60]],
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 105
  },

  sai: {
    n: 'Saipan', y: 'Haziran 1944', obj: 'Charan Kanoa', s: ['jp', 'us'], only: 'jp', z: { jp: 4 }, seed: 179, palm: 1, hs: 'hut', bank: '#d9c9a0',
    b: 'Deniz piyadeleri 15 Haziran’da çıkarma yaptı. Ertesi gece 35 kadar Japon tankı sahildeki mevzilere yüklendi; bazukalar ve Sherman’lar baskını durdurdu. Elindeki en büyük tank kuvveti bu: dağıtma, tek noktaya yüklen.',
    g: '#84a04f', fc: ['#8fab59', '#789445', '#9ab564', '#70893e', '#8aa554'], rot: .3,
    river: { p: [[0, 14], [200, 22], [400, 12], [600, 20]], w: 70, br: [] },
    roads: [[[180, 900], [200, 520], [300, 250], [300, 60]], [[430, 900], [410, 520], [300, 250]], [[0, 260], [300, 250], [600, 265]]],
    forests: [[70, 760, 52], [300, 760, 50], [535, 750, 52], [80, 560, 44], [300, 560, 40], [530, 560, 44], [60, 400, 34], [545, 400, 34]],
    hill: null, hedges: [[120, 460, 250, 460], [350, 460, 480, 460]],
    houses: [[170, 200, 28, 20], [230, 160, 28, 20], [345, 160, 28, 20], [405, 200, 28, 20], [190, 290, 28, 20], [385, 290, 28, 20]],
    flag: { x: 300, y: 190 }, labels: [['Charan Kanoa', 490, 150]], nm: { us: { inf: 'Deniz piyadesi mangası' } },
    A: [['tank', 150, 800], ['tank', 210, 790], ['tank', 390, 790], ['tank', 450, 800], ['tank', 300, 810, 'Shinhoto Chi-Ha'], ['tank', 250, 815, 'Tip 95 Ha-Go'], ['tank', 350, 815, 'Tip 95 Ha-Go'], ['inf', 120, 845, 'Rikusentai mangası'], ['inf', 190, 852, 'Rikusentai mangası'], ['inf', 260, 850], ['inf', 340, 850], ['inf', 410, 852, 'Rikusentai mangası'], ['inf', 480, 845, 'Rikusentai mangası'], ['mg', 300, 862], ['art', 230, 886], ['art', 370, 886]],
    D: [['mg', 210, 440], ['mg', 390, 440], ['inf', 160, 430], ['inf', 300, 420], ['inf', 440, 430], ['tank', 230, 320], ['tank', 370, 320], ['inf', 250, 230], ['inf', 350, 230], ['art', 260, 90], ['art', 340, 90], ['inf', 230, 280], ['inf', 370, 280]],
    wave: [['tank', 300], ['inf', 250], ['inf', 350]], wt: 90,
    xd: { jp: [['inf', 215, 215]] }
  },

  oki: {
    n: 'Okinava', y: 'Nisan 1945', obj: 'Kakazu Sırtı', s: ['us', 'jp'], only: 'jp', z: { jp: 3 }, hold: 180, seed: 181,
    b: 'Amerikalılar 19 Nisan’da 324 topun ateşiyle saldırdı. Sırtı dolanan tanklar piyadeden kopunca 22’si kaybedildi. Aynısını yap: piyadeyi makineli tüfekle durdur, yalnız kalan tankı tanksavara bırak.',
    g: '#8d9a58', fc: ['#98a563', '#818e4d', '#a3af6e', '#778445', '#939f5d'], rot: .4,
    river: { p: [[0, 392], [150, 380], [300, 396], [450, 382], [600, 394]], w: 20, br: [170, 450] },
    roads: [[[170, 0], [170, 400], [110, 640], [110, 900]], [[450, 0], [450, 400], [500, 640], [500, 900]]],
    forests: [[70, 140, 44], [310, 170, 46], [535, 150, 44], [60, 500, 34], [545, 500, 34], [300, 850, 40]],
    hill: { x: 300, y: 620, r: 130 }, hedges: [[180, 300, 290, 300], [330, 300, 420, 300]],
    houses: [[180, 560, 28, 20, 'bunker'], [392, 560, 28, 20, 'bunker'], [286, 540, 28, 20, 'bunker'], [225, 720, 30, 22], [345, 725, 30, 22], [285, 765, 30, 22]],
    flag: { x: 300, y: 650 }, labels: [['Kakazu Sırtı', 300, 705], ['Kakazu Vadisi', 310, 432]], nm: {},
    A: [['mg', 194, 570], ['mg', 406, 570], ['inf', 300, 550], ['inf', 240, 590], ['inf', 360, 590], ['at', 130, 620], ['at', 470, 620], ['at', 300, 600, 'Tip 88 uçaksavar topu'], ['inf', 240, 680], ['inf', 360, 680], ['mg', 300, 640], ['art', 250, 820], ['art', 350, 790, 'Tip 4 Ho-Ro'], ['inf', 210, 615], ['mg', 390, 615], ['at', 265, 575], ['inf', 300, 700]],
    D: [['tank', 170, 80], ['tank', 450, 80], ['inf', 130, 120], ['inf', 220, 130], ['inf', 380, 130], ['inf', 470, 120], ['mg', 300, 110]],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400]], [['tank', 592, 560], ['tank', 592, 610], ['tank', 592, 660], ['art', 300], ['inf', 200]], [['inf', 150], ['inf', 250], ['inf', 350], ['tank', 450], ['inf', 400], ['tank', 250], ['tank', 300]], [['tank', 170], ['tank', 450], ['inf', 250], ['inf', 350], ['inf', 400]]], wt: 45, wi: 32,
    xs: { jp: [['at', 435, 605], ['mg', 380, 555], ['mg', 325, 680], ['inf', 175, 650], ['inf', 425, 650], ['tank', 300, 760]] }
  },

  pel: {
    n: 'Peleliu', y: 'Eylül 1944', obj: 'Umurbrogol', s: ['us', 'jp'], only: 'jp', z: { jp: 2 }, hold: 210, seed: 191, hs: 'bunker', rc: ['#a39a80', '#cfc6aa'], palm: 1,
    b: 'Albay Nakagawa’nın askerleri 500 kadar mağaraya yerleşti ve toplu hücum yapmadan iki aydan uzun direndi. Ada taştan bir kale: mağaraların önünden ayrılma, havaalanını geçenleri açıkta yakala.',
    g: '#b3ab8c', fc: ['#beb698', '#a69e80', '#c8c0a3', '#9b9376', '#b8b092'], rot: .3, river: null,
    roads: [[[300, 0], [300, 900]], [[0, 420], [300, 400], [600, 420]]], strip: [[70, 250, 460, 48, '#d6cda8']],
    forests: [[70, 120, 40], [530, 120, 40], [60, 540, 36], [545, 540, 36], [80, 790, 44], [525, 790, 44]],
    hill: { x: 300, y: 650, r: 150 }, hedges: [],
    houses: [[190, 560, 28, 20], [385, 560, 28, 20], [240, 610, 28, 20], [335, 610, 28, 20], [150, 650, 28, 20], [425, 650, 28, 20], [240, 730, 28, 20], [335, 730, 28, 20]],
    flag: { x: 300, y: 680 }, labels: [['Umurbrogol', 300, 800], ['Havaalanı', 300, 240]], nm: { us: { inf: 'Deniz piyadesi mangası' } },
    A: [['mg', 204, 570], ['mg', 399, 570], ['inf', 254, 620], ['inf', 349, 620], ['inf', 164, 660], ['inf', 439, 660], ['at', 270, 570], ['at', 330, 570], ['mg', 300, 630], ['inf', 254, 740], ['inf', 349, 740], ['art', 260, 840], ['art', 340, 840], ['inf', 240, 630], ['mg', 360, 630], ['at', 300, 590], ['inf', 200, 680], ['mg', 385, 675, '20 mm Tip 98']],
    D: [['tank', 220, 90], ['tank', 380, 90], ['inf', 120, 120], ['inf', 200, 130], ['inf', 300, 130], ['inf', 400, 130], ['inf', 480, 120], ['mg', 300, 100]],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400]], [['tank', 300], ['inf', 220], ['inf', 380], ['art', 300]], [['inf', 150], ['inf', 250], ['inf', 350], ['mg', 300]], [['tank', 250], ['tank', 350], ['inf', 200], ['inf', 400], ['inf', 300]]], wt: 45, wi: 36,
    xs: { jp: [['inf', 250, 700], ['inf', 130, 655], ['inf', 290, 750]] }
  },

  /* Doğu Cephesi: iki kuşatma, bir kasaba, bir kale kent */
  pon: {
    n: 'Ponıri', y: 'Temmuz 1943', obj: 'Ponıri', s: ['de', 'su'], only: 'su', z: { su: 3 }, hold: 180, seed: 193,
    b: 'Kursk’un kuzeyinde Almanlar demiryolunu tutan bu kasabaya günlerce saldırdı; ev ev çarpışıp yarısını aldı ama savunmayı sökemedi. Tanksavarları binaların arasında tut, Tiger’ı yakına gelince vur.',
    g: '#a9a561', fc: ['#b6b16c', '#9b9856', '#c0ba78', '#8f8d4d', '#afab66'], rot: .5, river: null,
    roads: [[[300, 0], [300, 900]], [[0, 640], [600, 640]], [[120, 0], [160, 640]]],
    forests: [[60, 180, 40], [540, 200, 44], [430, 90, 34], [60, 480, 36], [545, 470, 38], [90, 820, 46], [520, 820, 46]],
    hill: { x: 480, y: 600, r: 70 }, hedges: [[180, 430, 280, 430], [320, 430, 420, 430]],
    houses: [[220, 560, 32, 24], [345, 556, 32, 24], [180, 600, 30, 22], [220, 672, 32, 24], [350, 675, 32, 24], [400, 620, 30, 22], [250, 725, 30, 22], [335, 730, 30, 22], [170, 700, 30, 22]],
    flag: { x: 300, y: 660 }, labels: [['Ponıri', 300, 790], ['253,5 Tepesi', 500, 690]], nm: {},
    A: [['inf', 236, 572], ['inf', 361, 568], ['inf', 195, 611], ['inf', 415, 631], ['mg', 260, 600], ['mg', 340, 600], ['at', 230, 520], ['at', 370, 520], ['at', 300, 570], ['tank', 250, 760], ['tank', 350, 760], ['inf', 300, 690], ['art', 300, 850], ['mg', 215, 655, '37 mm 61-K']],
    D: [['tank', 200, 90], ['tank', 300, 80], ['tank', 400, 90], ['inf', 130, 130], ['inf', 220, 140], ['inf', 380, 140], ['inf', 470, 130], ['mg', 260, 110]],
    waves: [[['tank', 250], ['inf', 200], ['inf', 350]], [['td', 200], ['inf', 300], ['inf', 150], ['art', 300]], [['hvy', 300], ['inf', 200], ['inf', 400], ['inf', 250]], [['tank', 200], ['tank', 400], ['inf', 250], ['inf', 350]]], wt: 45, wi: 32,
    xs: { su: [['inf', 325, 565]] },
    xd: { su: [['inf', 330, 135], ['tank', 435, 110]] }
  },

  kon: {
    n: 'Königsberg', y: 'Nisan 1945', obj: 'Kale meydanı', s: ['su', 'de'], only: 'su', z: { su: 2 }, seed: 197, hs: 'ruin', rc: URB,
    b: 'Üç savunma halkası ve on iki kaleyle korunan kent, dört günlük topçu hazırlığından sonra 6 Nisan’da hücuma uğradı ve üç günde teslim oldu. Kaleleri önce Katyuşa ve IS-2 ile sustur, sonra piyadeyi sok.',
    g: '#8d8a72', fc: ['#979479', '#827f68', '#a09d83', '#7a7762', '#929077'], rot: .2,
    river: { p: [[0, 560], [150, 574], [300, 556], [450, 572], [600, 558]], w: 22, br: [160, 300, 440] },
    roads: [[[300, 900], [300, 0]], [[160, 900], [160, 0]], [[440, 900], [440, 0]], [[0, 340], [600, 340]]],
    forests: [[60, 760, 46], [540, 750, 46], [60, 640, 34], [545, 640, 34]], hill: null, hedges: [],
    houses: [[85, 500, 34, 24, 'bunker'], [213, 498, 34, 24, 'bunker'], [353, 498, 34, 24, 'bunker'], [480, 500, 34, 24, 'bunker'],
      ...blocks(197, [-14, 160, 300, 440, 614], [-14, 340, 470], (x, y, w, h) => x + w > 225 && x < 375 && y + h > 110 && y < 270)],
    flag: { x: 300, y: 190 }, labels: [['Kale halkası', 70, 480]], nm: { su: { tank: 'T-34/85', hvy: 'IS-2' }, de: { inf: 'Volkssturm mangası' } },
    A: [['hvy', 300, 800], ['tank', 220, 805], ['tank', 380, 805], ['inf', 150, 845], ['inf', 230, 855], ['inf', 370, 855], ['inf', 450, 845], ['mg', 300, 850], ['art', 250, 886], ['art', 350, 886, 'ISU-152']],
    D: [['mg', 230, 510], ['mg', 370, 510], ['inf', 102, 512], ['inf', 497, 512], ['at', 300, 450], ['at', 190, 430], ['inf', 240, 380], ['inf', 360, 380], ['td', 300, 300], ['inf', 250, 200], ['inf', 350, 200], ['mg', 300, 240], ['art', 300, 50], ['inf', 420, 430], ['inf', 230, 280], ['mg', 370, 280], ['at', 300, 340], ['inf', 180, 230], ['inf', 420, 230], ['mg', 260, 220], ['tank', 300, 265], ['mg', 240, 330], ['mg', 215, 195, '2 cm Flakvierling']],
    wave: [['inf', 250], ['inf', 350], ['td', 300], ['inf', 200], ['inf', 400]], wt: 95,
    xd: { su: [['mg', 320, 505], ['inf', 315, 195], ['at', 155, 425], ['at', 325, 470], ['inf', 325, 365]] }
  },

  sev: {
    n: 'Sivastopol', y: 'Haziran 1942', obj: 'Maksim Gorki bataryası', s: ['de', 'su'], only: 'de', z: { de: 3 }, seed: 199, hs: 'bunker', rc: ['#a89a72', '#d0c39a'],
    b: 'Kuşatma altındaki liman kenti sekiz ay dayandı; ağır topları olan bu kıyı bataryası haziranda düştü. Tankın yok, StuG’lar piyadeye eşlik ediyor. Sığınakları önce topçu ve Stuka ile döv.',
    g: '#b5ab77', fc: ['#c0b682', '#a89e6b', '#cbc18e', '#9d9462', '#bab07c'], rot: .4, river: null,
    roads: [[[300, 900], [260, 620], [330, 420], [300, 200], [300, 0]]],
    forests: [[70, 780, 40], [530, 770, 40], [80, 600, 34], [530, 590, 34], [60, 380, 30], [545, 370, 30], [90, 90, 36], [510, 90, 36]],
    hill: { x: 300, y: 220, r: 140 }, hedges: [], mines: [[60, 520, 150, 34], [390, 520, 150, 34]],
    houses: [[200, 420, 28, 20], [380, 420, 28, 20], [290, 380, 28, 20], [150, 300, 28, 20], [425, 300, 28, 20], [240, 250, 28, 20], [335, 250, 28, 20], [282, 120, 36, 26]],
    flag: { x: 300, y: 195 }, labels: [['Maksim Gorki bataryası', 300, 100], ['Mayın tarlası', 135, 575], ['Mayın tarlası', 465, 575]], nm: {},
    A: [['td', 230, 795], ['td', 300, 790], ['td', 370, 795], ['inf', 110, 830], ['inf', 170, 842], ['inf', 230, 832], ['inf', 370, 832], ['inf', 430, 842], ['inf', 490, 830], ['inf', 300, 828], ['mg', 260, 856], ['mg', 340, 856], ['art', 190, 884], ['art', 260, 886], ['art', 340, 886], ['art', 410, 884]],
    D: [['mg', 214, 430], ['mg', 394, 430], ['mg', 304, 390], ['inf', 164, 310], ['inf', 439, 310], ['at', 260, 340], ['inf', 254, 260], ['inf', 349, 260], ['inf', 300, 210], ['art', 260, 60], ['art', 340, 60], ['inf', 230, 285], ['mg', 370, 285], ['inf', 300, 345], ['at', 180, 235], ['inf', 420, 235], ['art', 260, 225], ['inf', 240, 385], ['mg', 215, 200, '37 mm 61-K']],
    wave: [['inf', 250], ['inf', 350], ['mg', 300]], wt: 100
  },

  krs: {
    n: 'Korsun', y: 'Şubat 1944', obj: 'Kuzey çıkışı', s: ['de', 'su'], only: 'de', z: { de: 3 }, exit: { n: 7 }, seed: 211, slow: .9, pine: 1, hs: 'snow', rc: ['#857e70', '#aaa497'], bank: '#b4bab8',
    b: 'Çerkası yakınında kuşatılan birlikler 16 Şubat gecesi yarma hareketine kalktı. Önlerinde buz gibi Gniloy Tikiç Nehri vardı. Köprüyü aç ya da sudan geç; arkadan Sovyet zırhlıları geliyor. Yardıma gelen kolordunun bir Panther’i Lisyanka’nın batısında seni bekliyor.',
    g: '#d9dcd6', fc: ['#e4e6e0', '#cfd3cc', '#dee1da', '#c6cbc3', '#eaebe6'], rot: .4,
    river: { p: [[0, 270], [150, 256], [300, 274], [450, 258], [600, 270]], w: 44, br: [430] },
    roads: [[[300, 900], [300, 560], [430, 300], [430, 180], [300, 0]]],
    forests: [[70, 740, 50], [535, 720, 50], [90, 480, 40], [530, 470, 44], [180, 360, 34], [80, 130, 46], [530, 110, 44]],
    hill: { x: 220, y: 560, r: 85 }, hedges: [],
    houses: [[350, 620, 28, 22], [390, 660, 28, 22], [220, 150, 28, 22], [350, 120, 28, 22]],
    flag: { x: 300, y: 50 }, labels: [['Gniloy Tikiç', 150, 276], ['239 Tepesi', 200, 665], ['Lisyanka', 300, 170]], nm: {},
    A: [['tank', 300, 790], ['td', 230, 800], ['td', 370, 800], ['inf', 110, 820], ['inf', 170, 832], ['inf', 230, 835], ['inf', 290, 828], ['inf', 350, 835], ['inf', 410, 832], ['inf', 470, 820], ['mg', 260, 855], ['mg', 340, 855], ['art', 300, 882], ['tank', 60, 195, 'Panther']],
    D: [['tank', 220, 540], ['inf', 300, 530], ['inf', 400, 540], ['mg', 350, 500], ['at', 430, 330], ['mg', 200, 330], ['mg', 300, 320], ['inf', 300, 200], ['tank', 400, 180], ['inf', 360, 250], ['inf', 220, 230], ['mg', 380, 340], ['inf', 480, 340], ['inf', 460, 190]],
    waves: [[['tank', 200, 890], ['tank', 400, 890], ['inf', 300, 890]], [['tank', 8, 420], ['inf', 8, 460]], [['tank', 592, 400], ['inf', 592, 440]], [['tank', 250, 890], ['tank', 350, 890]]], wt: 60, wi: 35,
    xs: { de: [['inf', 435, 805]] }
  }
};

// Aynı araziyi karşı taraftan gösterir (180° döner): savunulan kuzeydeki hedef oyuncunun önüne, güneye gelir.
function turn(m) {
  const X = x => 600 - x, Y = y => 900 - y, rect = ([x, y, w, h, ...k]) => [X(x + w), Y(y + h), w, h, ...k];
  return { ...m,
    river: m.river && { ...m.river, p: m.river.p.map(([x, y]) => [X(x), Y(y)]).reverse(), br: m.river.br.map(X) },
    roads: m.roads.map(r => r.map(([x, y]) => [X(x), Y(y)])), forests: m.forests.map(([x, y, r]) => [X(x), Y(y), r]),
    hill: m.hill && { ...m.hill, x: X(m.hill.x), y: Y(m.hill.y) }, hedges: m.hedges.map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]),
    houses: m.houses.map(rect), mines: m.mines?.map(rect), strip: m.strip?.map(rect), flag: { x: X(m.flag.x), y: Y(m.flag.y) } };
}

/* aynı arazide geçen başka görevler: savunma, konvoy, kuşatmadan çıkış */
const { sta, mos, ala, arn, bas, cas, ber, gua, iwo, sin, koh, man, len } = MAPS;
Object.assign(MAPS, {
  pav: {
    ...turn(sta), only: 'su', z: { su: 2 }, hold: 180, xs: { su: [['at', 335, 670], ['at', 435, 665]] },
    b: 'Bir avuç Sovyet askeri, 9 Ocak Meydanı’na bakan bu binayı yaklaşık iki ay savundu. Yıkıntılar araçları yavaşlatır; tanksavarı meydanı gören yerde tut, piyadeyi binalara sok.',
    labels: [['9 Ocak Meydanı', 300, 555], ['Volga ↓', 545, 885]],
    A: [['inf', 285, 722], ['inf', 230, 690], ['inf', 370, 690], ['inf', 170, 640], ['inf', 430, 640], ['mg', 262, 700], ['mg', 340, 700], ['at', 215, 645], ['at', 385, 645], ['tank', 300, 800], ['art', 300, 870], ['inf', 300, 690], ['mg', 300, 668], ['at', 300, 650], ['tank', 250, 800], ['tank', 350, 800], ['mg', 245, 645, '37 mm 61-K']],
    D: [['inf', 160, 150], ['inf', 250, 150], ['inf', 350, 150], ['inf', 440, 150], ['mg', 300, 110], ['tank', 300, 60], ['tank', 180, 80], ['inf', 120, 130]],
    waves: [[['inf', 200], ['inf', 400], ['tank', 300], ['inf', 300], ['tank', 180]],
      [['tank', 200], ['tank', 400], ['inf', 300], ['mg', 250], ['tank', 300]],
      [['inf', 200], ['inf', 300], ['inf', 400], ['td', 300], ['tank', 200], ['tank', 400]],
      [['tank', 250], ['tank', 350], ['inf', 200], ['inf', 400], ['inf', 300], ['tank', 300]]], wt: 40, wi: 32
  },

  vol: {
    ...turn(mos), n: 'Volokolamsk', y: 'Kasım 1941', obj: 'Moskova yolu', only: 'su', z: { su: 3 }, hold: 180, xs: { su: [['inf', 305, 710]] }, xd: { su: [['tank', 385, 75], ['inf', 115, 125], ['inf', 270, 160], ['inf', 435, 135], ['inf', 405, 160]] },
    b: 'Alman ordusu Moskova’ya son hamlelerinden birini Volokolamsk yolundan yaptı. General Panfilov’un tümeni yolu günlerce savunup başkente zaman kazandırdı. Ormanlardaki piyade yandan vurur.',
    labels: [['Volokolamsk yolu', 300, 40], ['Moskova ↓', 300, 885]],
    A: [['inf', 270, 700], ['inf', 330, 700], ['inf', 165, 565], ['inf', 435, 560], ['inf', 225, 650], ['mg', 250, 665], ['mg', 350, 665], ['tank', 210, 745], ['tank', 390, 745], ['hvy', 300, 640], ['art', 300, 860], ['mg', 215, 705, '37 mm 61-K']],
    D: [['tank', 260, 100], ['tank', 340, 100], ['inf', 220, 150], ['inf', 300, 150], ['inf', 380, 150], ['inf', 460, 140], ['mg', 260, 130], ['art', 300, 30], ['tank', 420, 90], ['inf', 140, 140]],
    waves: [[['tank', 250], ['tank', 350], ['inf', 300]],
      [['tank', 100], ['inf', 200], ['inf', 400], ['tank', 500], ['tank', 300]],
      [['tank', 250], ['tank', 350], ['inf', 200], ['inf', 400]],
      [['tank', 200], ['tank', 400], ['inf', 250], ['inf', 350], ['tank', 300]]], wt: 45, wi: 32
  },

  hal: {
    ...turn(ala), n: 'Alam Halfa', y: 'Ağustos–Eylül 1942', obj: 'Alam Halfa Sırtı', only: 'uk', z: { uk: 1 }, hold: 180, xs: {},
    b: 'Rommel, El Alamein hattını aşmak için son kez saldırdı. Montgomery tanklarını ileri sürmedi, sırttaki mevzilerde bekletti; Rommel birkaç gün sonra geri çekildi. Mayınlardaki geçitleri ateş altında tut.',
    labels: [['Alam Halfa Sırtı', 300, 812], ['Mayın tarlası', 100, 333], ['Mayın tarlası', 480, 333]],
    nm: { uk: { tank: 'Crusader' }, de: { tank: 'Panzer III' } },
    A: [['tank', 215, 760], ['tank', 385, 760], ['tank', 300, 780], ['inf', 240, 650], ['inf', 360, 650], ['inf', 180, 690], ['inf', 420, 690], ['mg', 275, 640], ['mg', 330, 640], ['at', 220, 620], ['at', 380, 620], ['at', 300, 610], ['art', 250, 870], ['art', 350, 870]],
    D: [['tank', 220, 100], ['tank', 300, 110], ['tank', 380, 100], ['tank', 300, 70, 'Panzer IV'], ['inf', 220, 165], ['inf', 300, 165], ['inf', 380, 165], ['art', 300, 25], ['tank', 150, 110, 'M13/40'], ['inf', 420, 160, 'Bersaglieri mangası'], ['td', 240, 70, 'Semovente 75/18'], ['mg', 340, 150]],
    waves: [[['tank', 220], ['inf', 260], ['inf', 360], ['tank', 330]], [['tank', 330], ['tank', 220, null, 'Panzer IV'], ['inf', 340], ['inf', 200]], [['tank', 220, null, 'Panzer IV'], ['tank', 330, null, 'Panzer IV'], ['inf', 280], ['tank', 280], ['inf', 320]]], wt: 50, wi: 38
  },

  kid: {
    ...turn(ala), only: 'de', z: { de: 4 }, hold: 180, xs: {},
    b: 'İngiliz 8. Ordusu büyük bir topçu ateşinin ardından mayın tarlalarında geçit açarak yükleniyor. Sayıca çok azsın: 88’likler uzaktan vurur, geçitleri onlarla kapat.',
    labels: [['Kidney Sırtı', 300, 812], ['Mayın tarlası', 100, 333], ['Mayın tarlası', 480, 333]],
    A: [['at', 250, 620], ['at', 350, 620], ['tank', 220, 700], ['tank', 380, 700, 'M13/40'], ['tank', 300, 760], ['inf', 200, 650], ['inf', 300, 640], ['inf', 400, 650, 'Bersaglieri mangası'], ['mg', 265, 655], ['mg', 335, 655], ['td', 300, 690, 'Semovente 75/18'], ['art', 300, 860], ['at', 300, 610], ['tank', 250, 740], ['art', 350, 860]],
    D: [['tank', 200, 100], ['tank', 270, 110], ['tank', 340, 100], ['tank', 410, 110], ['hvy', 300, 140], ['inf', 220, 170], ['inf', 300, 170], ['inf', 380, 170], ['mg', 260, 150], ['art', 260, 25], ['art', 340, 25], ['inf', 160, 165], ['tank', 470, 100], ['art', 300, 25], ['tank', 130, 110], ['hvy', 240, 140]],
    waves: [[['tank', 220], ['tank', 330], ['inf', 200], ['inf', 340]],
      [['hvy', 220], ['inf', 320], ['tank', 330], ['inf', 230]],
      [['tank', 210], ['tank', 320], ['inf', 280], ['tank', 340]],
      [['hvy', 330], ['tank', 220], ['inf', 200], ['inf', 340], ['tank', 280], ['tank', 200]]], wt: 45, wi: 32,
    xd: { de: [['mg', 225, 135], ['inf', 405, 180]] }
  },

  frs: {
    ...arn, only: 'uk', z: { uk: 4 }, hold: 180, xs: { uk: [['inf', 90, 360]] },
    b: 'Yarbay Frost’un paraşütçüleri Ren üzerindeki köprünün kuzey ucunu dört gün tuttu. Beklenen tanklar hiç yetişemedi. Düşman kentten de köprüden de gelecek; evlere gir, tanksavarları harcama.',
    A: [['inf', 250, 385], ['inf', 350, 385], ['inf', 190, 350], ['inf', 410, 350], ['inf', 300, 360], ['inf', 240, 440], ['inf', 360, 440], ['mg', 270, 405], ['mg', 330, 405], ['at', 265, 340], ['at', 335, 340], ['at', 320, 450], ['at', 235, 430], ['inf', 150, 390], ['inf', 450, 390], ['mg', 300, 330], ['at', 365, 430], ['inf', 300, 395], ['inf', 220, 330], ['inf', 380, 330], ['mg', 300, 450]],
    D: [['inf', 200, 70], ['inf', 280, 60], ['inf', 360, 70], ['inf', 440, 60], ['mg', 300, 40], ['tank', 300, 25]],
    waves: [[['inf', 270, 890], ['inf', 330, 890], ['inf', 300, 870]], [['inf', 250], ['inf', 350], ['tank', 300], ['tank', 200]], [['inf', 200], ['inf', 400], ['tank', 300]], [['inf', 250], ['inf', 350], ['tank', 200], ['tank', 400], ['inf', 300]]], wt: 45, wi: 32
  },

  kus: {
    ...turn(bas), n: 'Bastogne', only: 'us', z: { us: 2 }, hold: 210, xs: {},
    b: '101. Hava İndirme Tümeni ve yanındaki birlikler kuşatılan kavşağı günlerce savundu. Teslim çağrısına General McAuliffe tek kelimeyle yanıt verdi: “Nuts!” Düşman her yönden gelebilir; topçunu kentin içinde tut.',
    labels: [['Bastogne', 300, 885]],
    A: [['inf', 240, 660], ['inf', 360, 660], ['inf', 170, 690], ['inf', 430, 690], ['inf', 300, 640], ['inf', 300, 800], ['mg', 265, 650], ['mg', 335, 650], ['at', 220, 640], ['at', 380, 640], ['td', 250, 760], ['td', 350, 760], ['tank', 300, 750], ['art', 260, 840], ['art', 340, 840], ['mg', 220, 700, 'M45 dörtlü montaj']],
    D: [['tank', 250, 90], ['tank', 350, 90], ['inf', 180, 150], ['inf', 260, 150], ['inf', 340, 150], ['inf', 420, 150], ['mg', 300, 120], ['inf', 110, 140], ['art', 300, 25]],
    waves: [[['tank', 8, 600], ['inf', 8, 560], ['inf', 8, 640], ['inf', 8, 680]], [['td', 592, 600], ['inf', 592, 560], ['inf', 592, 640]], [['tank', 250], ['tank', 350], ['inf', 300]], [['inf', 250, 890], ['inf', 350, 890], ['tank', 300, 890]], [['hvy', 300], ['inf', 250], ['inf', 350], ['tank', 200]]], wt: 45, wi: 32
  },

  kor: {
    ...bas, n: 'Bastogne Koridoru', y: '27 Aralık 1944', obj: 'Bastogne', only: 'us', z: { us: 3 }, exit: { n: 3, trk: 1 }, xs: {},
    b: '4. Zırhlı Tümen 26 Aralık’ta güneyden dar bir koridor açıp kuşatmayı yardı. Kamyonlar kente ikmal götürüyor, ama yolun iki yanı hâlâ düşmanın elinde. Konvoy düşman yakındayken bekler; önünü aç.',
    nm: { de: { inf: 'Fallschirmjäger mangası' }, us: { td: 'M18 Hellcat', trk: 'GMC kamyonu' } },
    A: [['trk', 300, 790], ['trk', 300, 822], ['trk', 300, 854], ['trk', 300, 886], ['tank', 250, 740], ['tank', 350, 740], ['tank', 300, 720, 'M4A1(76) Sherman'], ['td', 400, 780], ['inf', 260, 775], ['inf', 340, 775], ['inf', 150, 790], ['mg', 230, 800], ['art', 220, 870, 'M7 Priest'], ['art', 380, 870], ['inf', 270, 190], ['inf', 330, 190], ['mg', 300, 215]],
    D: [['inf', 220, 560], ['inf', 390, 540], ['mg', 330, 500], ['at', 240, 470], ['inf', 160, 480], ['inf', 450, 480], ['tank', 400, 350], ['mg', 180, 380], ['inf', 300, 400], ['at', 350, 390]],
    waves: [[['tank', 592, 420], ['inf', 592, 380], ['inf', 592, 460]], [['tank', 8, 400], ['inf', 8, 360]], [['td', 592, 600], ['inf', 592, 560]]], wt: 60, wi: 35,
    xd: { us: [['tank', 450, 360], ['inf', 210, 500], ['inf', 185, 490]] }
  },

  mnc: {
    ...turn(cas), y: 'Mart 1944', only: 'de', z: { de: 2 }, hold: 180, xs: { de: [['mg', 265, 675], ['mg', 230, 615], ['mg', 350, 710], ['at', 250, 555]] }, xd: {},
    b: '15 Mart’ta kent ağır bombardımanla yerle bir oldu, ama paraşütçüler yıkıntılarda tutundu ve üçüncü büyük saldırı da tepeyi alamadı. Yüksekten ateş üstünlüğü sende; yokuşu tırmananları biç.',
    labels: [['Manastır', 300, 828], ['Cassino', 300, 300], ['Rapido', 545, 215]],
    A: [['inf', 240, 640], ['inf', 360, 640], ['inf', 300, 600], ['inf', 180, 600], ['inf', 420, 600], ['mg', 265, 620], ['mg', 335, 620], ['mg', 300, 690], ['at', 300, 560], ['td', 250, 690], ['art', 300, 860], ['td', 350, 690], ['art', 250, 860], ['inf', 120, 620], ['inf', 480, 620], ['mg', 215, 705, '2 cm Flakvierling']],
    D: [['tank', 300, 80], ['inf', 140, 160], ['inf', 220, 160], ['inf', 300, 165], ['inf', 380, 160], ['inf', 460, 160], ['mg', 300, 130], ['art', 300, 25], ['tank', 220, 90], ['mg', 250, 130], ['art', 220, 25], ['inf', 340, 165]],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400], ['tank', 300]], [['inf', 200], ['inf', 300], ['inf', 400], ['tank', 300], ['inf', 450]], [['hvy', 300], ['inf', 200], ['inf', 400], ['tank', 250]], [['inf', 200], ['inf', 300], ['inf', 400], ['tank', 250], ['tank', 350]]], wt: 45, wi: 32
  },

  spr: {
    ...ber, y: '1–2 Mayıs 1945', obj: 'Kuzey çıkışı', only: 'de', z: { de: 4 }, exit: { n: 6 }, xs: {},
    b: 'Savaşın son gecelerinden birinde, kentte kuşatılan birlikler Weidendammer Köprüsü’nden kuzeye çıkmayı denedi; çoğu başaramadı. Köprüyü aç ve durmadan ilerle, arkadan da geliyorlar.',
    flag: { x: 300, y: 50 }, houses: ber.houses.slice(1), forests: [],
    labels: [['Spree', 80, 602], ['Weidendammer Köprüsü', 430, 612]], nm: { su: { hvy: 'IS-2', tank: 'T-34/85' } },
    A: [['hvy', 300, 790], ['tank', 240, 800], ['tank', 360, 800], ['td', 300, 825], ['inf', 150, 830], ['inf', 210, 845], ['inf', 270, 850], ['inf', 330, 850], ['inf', 390, 845], ['inf', 450, 830], ['mg', 240, 830], ['mg', 360, 830], ['art', 300, 880]],
    D: [['at', 300, 500], ['mg', 240, 490], ['mg', 360, 490], ['inf', 150, 430], ['inf', 450, 420], ['tank', 300, 350], ['inf', 300, 250], ['inf', 230, 300], ['at', 380, 250], ['tank', 220, 200], ['inf', 370, 300]],
    waves: [[['inf', 200, 890], ['inf', 400, 890], ['tank', 300, 890]], [['tank', 8, 400], ['inf', 8, 440], ['inf', 8, 360]], [['tank', 592, 400], ['inf', 592, 440], ['inf', 592, 360]], [['tank', 250, 890], ['tank', 350, 890], ['inf', 300, 890]]], wt: 60, wi: 35
  },

  hen: {
    ...turn(gua), only: 'us', z: { us: 2 }, hold: 180,
    b: 'Deniz piyadeleri Guadalcanal’daki havaalanını ağustostan beri elinde tutuyor. Japon piyadesi güneydeki ormandan, dalga dalga saldırıyor. Sırttaki makineli tüfekleri koru.',
    labels: [['Henderson Havaalanı', 300, 806], ['Kanlı Sırt', 300, 372]],
    A: [['mg', 260, 520], ['mg', 340, 520], ['inf', 300, 500], ['inf', 215, 590], ['inf', 385, 590], ['mg', 300, 620], ['inf', 250, 680], ['inf', 350, 680], ['art', 260, 850], ['art', 340, 850]],
    D: [['inf', 120, 100], ['inf', 200, 90], ['inf', 280, 100], ['inf', 360, 90], ['inf', 440, 100], ['mg', 300, 60]],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400], ['inf', 120], ['inf', 480]], [['inf', 150], ['inf', 250], ['inf', 350], ['mg', 300], ['inf', 120], ['inf', 480]],
      [['inf', 150], ['inf', 250], ['inf', 350], ['inf', 450], ['inf', 120]], [['inf', 150], ['inf', 225], ['inf', 300], ['inf', 375], ['inf', 450], ['inf', 120], ['inf', 480]]], wt: 40, wi: 32,
    xd: { us: [['inf', 165, 75], ['inf', 465, 110], ['inf', 155, 110], ['inf', 330, 110], ['mg', 275, 55], ['inf', 325, 75], ['mg', 225, 50]] }
  },

  kur: {
    ...turn(iwo), only: 'jp', z: { jp: 4 }, hold: 180,
    b: 'General Kuribayaşi toplu hücumları yasakladı; askerlerini tünellere ve sığınaklara yerleştirdi. Karşında çok daha kalabalık bir kuvvet var. Sığınaklardan çıkma; dev havan kalabalığı, uçaksavar topu tankları vursun.',
    labels: [['Suribachi', 300, 806], ['Mayın tarlası', 300, 312]],
    A: [['mg', 200, 455], ['mg', 400, 455], ['at', 256, 560], ['at', 344, 560], ['inf', 143, 580], ['inf', 457, 580], ['inf', 240, 650], ['inf', 360, 650], ['mg', 300, 630], ['inf', 300, 700], ['at', 300, 600, 'Tip 88 uçaksavar topu'], ['tank', 230, 720, 'Shinhoto Chi-Ha'], ['tank', 370, 720, 'Tip 95 Ha-Go'], ['art', 250, 840], ['art', 350, 780, 'Tip 98 havanı']],
    D: [['tank', 200, 110], ['tank', 300, 100], ['tank', 400, 110], ['inf', 130, 130], ['inf', 220, 140], ['inf', 300, 140], ['inf', 380, 140], ['inf', 470, 130], ['mg', 260, 120], ['art', 300, 40]],
    waves: [[['tank', 250], ['inf', 180], ['inf', 340], ['inf', 120], ['tank', 217], ['inf', 314], ['tank', 411], ['inf', 128], ['tank', 225]],
      [['tank', 200], ['tank', 400], ['inf', 130], ['inf', 460], ['inf', 160], ['tank', 257], ['inf', 354], ['tank', 451], ['inf', 168], ['tank', 265], ['inf', 320], ['tank', 330]],
      [['inf', 130], ['inf', 220], ['inf', 380], ['inf', 470], ['inf', 200], ['tank', 297], ['inf', 394], ['tank', 491], ['inf', 208], ['mg', 200], ['tank', 270]],
      [['tank', 160], ['tank', 300], ['tank', 440], ['inf', 230], ['inf', 370], ['inf', 240], ['tank', 337], ['inf', 434], ['tank', 151], ['inf', 248], ['inf', 200]]], wt: 45, wi: 32,
    xs: { jp: [['at', 310, 580], ['tank', 345, 705, 'Tip 95 Ha-Go'], ['mg', 350, 660], ['inf', 180, 640]] }
  },

  tim: {
    ...turn(sin), only: 'uk', z: { uk: 3 }, hold: 180, lim: undefined,
    b: 'Johor Boğazı’nı geçen Japon birlikleri Bukit Timah’a yükleniyor; burası düşerse kentin yiyecek ve yakıt depoları da gider. Tankın yok: piyadeyi ağaçların arasında tut, tankları topçuyla durdur.',
    labels: [['Bukit Timah', 300, 820], ['Johor Boğazı', 490, 140]],
    A: [['inf', 235, 540], ['inf', 365, 540], ['inf', 160, 580], ['inf', 440, 580], ['inf', 270, 620], ['inf', 330, 620], ['mg', 260, 580], ['mg', 340, 580], ['mg', 300, 660], ['art', 230, 830], ['art', 300, 840], ['art', 370, 830], ['mg', 300, 540], ['inf', 380, 640], ['mg', 215, 700, '40 mm Bofors']],
    D: [['inf', 130, 90], ['inf', 210, 80], ['inf', 300, 90], ['inf', 390, 80], ['inf', 470, 90], ['mg', 300, 60], ['tank', 300, 40, 'Tip 95 Ha-Go']],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400]], [['tank', 300, null, 'Tip 95 Ha-Go'], ['inf', 220], ['inf', 380], ['art', 300]], [['inf', 150], ['inf', 250], ['inf', 350], ['inf', 450], ['tank', 300, null, 'Tip 95 Ha-Go']], [['tank', 250], ['tank', 350, null, 'Tip 95 Ha-Go'], ['inf', 200], ['inf', 400]]], wt: 45, wi: 32
  },

  gar: {
    ...turn(koh), only: 'uk', z: { uk: 2 }, hold: 210,
    b: 'Yaklaşık 2.500 kişilik garnizon, bir Japon tümenine karşı bu sırtı iki hafta tuttu. Cephe tenis kortunun iki ucuna kadar daraldı. Siperleri bırakma, topçuyu arkada koru; yanlardan da gelecekler.',
    labels: [['Garrison Tepesi', 455, 768], ['Tenis kortu', 418, 597]],
    A: [['inf', 240, 540], ['inf', 360, 530], ['mg', 300, 550], ['mg', 244, 600], ['mg', 350, 590], ['inf', 190, 620], ['inf', 410, 620], ['inf', 280, 640], ['inf', 330, 640], ['art', 260, 800], ['art', 340, 800], ['inf', 300, 600]],
    D: [['inf', 120, 100], ['inf', 190, 90], ['inf', 260, 100], ['inf', 340, 100], ['inf', 410, 90], ['inf', 480, 100], ['mg', 300, 70], ['art', 300, 30]],
    waves: [[['inf', 200], ['inf', 300], ['inf', 400]], [['inf', 8, 500], ['inf', 8, 560], ['mg', 8, 530], ['inf', 8, 590], ['mg', 8, 470]], [['inf', 150], ['inf', 250], ['inf', 350], ['inf', 450]], [['inf', 592, 500], ['inf', 592, 560], ['mg', 592, 530], ['inf', 592, 590], ['mg', 592, 470]], [['inf', 150], ['inf', 225], ['inf', 300], ['inf', 375], ['inf', 450]]], wt: 40, wi: 32,
    xd: { uk: [['inf', 155, 110], ['inf', 85, 85], ['inf', 55, 85], ['inf', 305, 95], ['mg', 325, 80], ['inf', 455, 85]] }
  },

  mud: {
    ...man, only: 'jp', z: { jp: 3 }, exit: { n: 6 }, flag: { x: 300, y: 50 }, obj: 'Kuzey çıkışı', river: { ...man.river, br: [170, 430], deep: 1 },
    b: '15 Ağustos’ta 5. Ordu’ya çekilme emri geldi; geride kalan artçılar Sovyetleri oyaladı ve ordunun çoğu kurtuldu. İki köprüden birini aç, durmadan kuzeye yürü. Tankın yok, oyalanma.',
    labels: [['Mudanciang', 430, 120], ['Mudan Nehri', 300, 536]], roads: [[[170, 900], [170, 420], [300, 200], [300, 0]], [[430, 900], [430, 420], [300, 200]], [[0, 200], [600, 200]]],
    A: [['inf', 110, 800], ['inf', 160, 790], ['inf', 210, 800], ['inf', 260, 790], ['inf', 340, 790], ['inf', 390, 800], ['inf', 440, 790], ['inf', 490, 800], ['inf', 300, 800], ['mg', 230, 825], ['mg', 370, 825], ['art', 270, 850], ['art', 330, 850],
      ['inf', 180, 770], ['inf', 420, 770], ['inf', 240, 770], ['inf', 360, 770], ['mg', 300, 825], ['mg', 260, 825]],
    D: [['mg', 170, 400], ['mg', 430, 410], ['inf', 140, 380], ['inf', 460, 380], ['inf', 300, 340], ['tank', 300, 260], ['inf', 240, 180], ['inf', 360, 180], ['inf', 300, 120]],
    waves: [[['tank', 200, 890], ['inf', 300, 890], ['tank', 400, 890]], [['tank', 8, 330], ['inf', 8, 290]], [['tank', 592, 330], ['inf', 592, 290]], [['tank', 250, 890], ['tank', 350, 890]]], wt: 62, wi: 38
  },

  sny: {
    ...turn(len), n: 'Sinyavino', obj: 'Sinyavino Tepeleri', only: 'de', z: { de: 3 }, hold: 180, flag2: undefined, river: null, hill: { x: 270, y: 700, r: 125 },
    b: 'Sovyetler koridoru açtı ve güneye dönüp Sinyavino Tepeleri’ne yüklendi, ama o kış sırtı alamadı. Çevredeki düzlüğe tepeden bakıyorsun: Tiger’ı uzaktan ateş ettir, piyadeyi makineli tüfekle biç.',
    labels: [['Sinyavino Tepeleri', 270, 886]],
    A: [['inf', 200, 620], ['inf', 340, 620], ['inf', 270, 600], ['inf', 420, 640], ['inf', 140, 650], ['mg', 235, 610], ['mg', 310, 610], ['at', 200, 560], ['at', 350, 560], ['hvy', 270, 660], ['tank', 340, 720], ['art', 270, 850], ['mg', 185, 710, '2 cm Flakvierling']],
    D: [['tank', 180, 100], ['tank', 280, 90], ['tank', 380, 100], ['inf', 130, 130], ['inf', 210, 140], ['inf', 290, 135], ['inf', 370, 140], ['inf', 450, 130], ['mg', 250, 120], ['art', 300, 30]],
    waves: [[['tank', 250], ['inf', 200], ['inf', 350], ['inf', 120], ['tank', 217], ['inf', 314], ['tank', 411]],
      [['tank', 180], ['tank', 420], ['inf', 250], ['inf', 350], ['inf', 160], ['tank', 257], ['inf', 354], ['tank', 451]],
      [['hvy', 300], ['inf', 200], ['inf', 300], ['inf', 400], ['inf', 200], ['tank', 297], ['inf', 394], ['mg', 300]],
      [['tank', 200], ['tank', 300], ['tank', 400], ['inf', 250], ['inf', 350], ['inf', 240], ['tank', 337], ['inf', 434], ['inf', 150]]], wt: 45, wi: 32,
    xd: { de: [['tank', 215, 110]] }
  }
});

// Cephenin bayrakları.
export const flags = m => m.flag2 ? [m.flag, m.flag2] : [m.flag];

// Görevin adı ve oyuncuya ne yapması gerektiğini söyleyen cümle.
const dk = s => `${Math.floor(s / 60)} dakika${s % 60 ? ` ${s % 60} saniye` : ''}`;
export const task = m =>
  m.hold ? ['Savunma', `${m.obj}: bayrağı ${dk(m.hold)} boyunca koru.`] :
  m.exit?.trk ? ['Konvoy', `Konvoyun önünü aç: en az ${m.exit.n} kamyon ${m.obj} kavşağına ulaşsın.`] :
  m.exit ? ['Kuşatmadan çıkış', `En az ${m.exit.n} birliği kuzeydeki çıkışa ulaştır.`] :
  m.flag2 ? ['Çifte hedef', `İki bayrağı da al: ${m.flag2.n} ve ${m.obj}.`] :
  m.lim ? ['Süreli taarruz', `${m.obj}: bayrağı ${dk(m.lim)} içinde al.`] :
  ['Taarruz', `${m.obj}: bayrağın çevresini temizle ve tut.`];

export const LVL = ['', 'Kolay', 'Orta', 'Zor', 'Çok zor'];

// Bir ordunun oynayabildiği cepheler.
export const fronts = f => Object.entries(MAPS).filter(([, m]) => m.only ? m.only === f : m.s.includes(f));
