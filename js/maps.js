// Tarihi haritalar.
// Koordinatlar 600 × 900. A: saldıran (oyuncu, güney), D: savunan (düşman, kuzey).
// Birlik türleri: inf, mg, tank, hvy, td, art, at. Orduda olmayan tür units.js/typ ile karşılanır.
// s: haritadaki iki ordu, nm: haritaya özel birlik adları, wave: takviye [tür, x], wt: takviye saniyesi.
// Arazi: river {p, w, br: köprü x'leri, deep}, roads, forests [x,y,r], hill, hedges [x1,y1,x2,y2],
// houses [x,y,w,h,(stil)], mines [x,y,w,h], hs: bina stili (roof | snow | ruin | bunker), slow: genel hız çarpanı.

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
    n: 'Prohorovka', y: '12 Temmuz 1943', obj: 'Oktyabrski Sovhozu', s: ['su', 'de'], seed: 11,
    b: 'Kursk Muharebesi’nin en büyük tank çarpışması bu açık bozkırda yaşandı. Tank ağırlıklı bir harita; 252,2 Tepesi’ni tutan taraf menzil üstünlüğü kazanır.',
    g: '#b2ab68', fc: ['#c4b56c', '#b8b06a', '#a6a660', '#cdbf7a', '#9fa35f'], rot: .5,
    river: { p: [[0, 500], [120, 472], [240, 492], [360, 462], [480, 486], [600, 466]], w: 26, br: [180, 430] },
    roads: [[[180, 900], [180, 484], [230, 300], [300, 150], [300, 0]], [[430, 900], [430, 474], [380, 300], [300, 150]]],
    forests: [[80, 650, 40], [525, 620, 45], [85, 300, 38], [525, 335, 40], [470, 105, 32]],
    hill: { x: 300, y: 330, r: 85 }, hedges: [],
    houses: [[240, 118, 32, 24], [330, 108, 30, 28], [250, 180, 28, 22], [340, 185, 34, 24], [205, 80, 26, 22], [375, 70, 28, 24], [320, 44, 30, 22]],
    flag: { x: 300, y: 150 }, labels: [['Oktyabrski Sovhozu', 190, 30], ['252,2 Tepesi', 300, 432]], nm: {},
    A: [['tank', 140, 790], ['tank', 200, 780], ['tank', 300, 800], ['tank', 400, 780], ['tank', 460, 790], ['inf', 170, 840], ['inf', 250, 850], ['inf', 350, 850], ['inf', 430, 840], ['mg', 300, 845], ['art', 260, 882], ['art', 340, 882]],
    D: [['at', 195, 432], ['at', 420, 425], ['tank', 255, 335], ['tank', 345, 315], ['hvy', 300, 215], ['inf', 85, 300], ['inf', 525, 335], ['inf', 260, 150], ['mg', 345, 145], ['art', 300, 40]],
    wave: [['tank', 260], ['tank', 340], ['tank', 300], ['inf', 220]], wt: 90
  },

  sta: {
    n: 'Stalingrad', y: 'Ekim 1942', obj: 'Pavlov’un Evi', s: ['su', 'de'], seed: 41, hs: 'ruin', rc: URB,
    b: 'Bir avuç Sovyet askeri, 9 Ocak Meydanı’na bakan bu binayı yaklaşık iki ay savundu. Yıkıntılar araçları yavaşlatır; sokak savaşında piyade ve makineli tüfek belirleyicidir.',
    g: '#8e8777', fc: GREY, rot: .2, river: null,
    roads: [[[150, 0], [150, 900]], [[300, 0], [300, 900]], [[450, 0], [450, 900]], [[0, 300], [600, 300]], [[0, 520], [600, 520]], [[0, 720], [600, 720]]],
    forests: [], hill: null, hedges: [],
    houses: [[258, 118, 84, 44], ...blocks(41, STREETS, [-14, 300, 520, 720], (x, y, w, h) => x + w > 205 && x < 395 && y + h > 100 && y < 400)],
    flag: { x: 300, y: 190 }, labels: [['9 Ocak Meydanı', 300, 355], ['Volga’ya →', 540, 20]], nm: {},
    A: [['tank', 225, 800], ['tank', 375, 800], ['inf', 150, 840], ['inf', 220, 860], ['inf', 300, 850], ['inf', 380, 860], ['inf', 450, 840], ['mg', 260, 825], ['mg', 340, 825], ['art', 300, 885]],
    D: [['inf', 300, 195], ['mg', 262, 180], ['mg', 345, 175], ['at', 300, 420], ['inf', 140, 420], ['inf', 460, 410], ['inf', 200, 250], ['inf', 400, 240], ['tank', 300, 80], ['art', 300, 35]],
    wave: [['inf', 250], ['inf', 350], ['tank', 300], ['mg', 300]], wt: 90
  },

  ala: {
    n: 'El Alamein', y: 'Ekim 1942', obj: 'Kidney Sırtı', s: ['uk', 'de'], seed: 31, hs: 'bunker', rc: ['#a8915e', '#cbb27c'],
    b: 'Montgomery’nin 8. Ordusu, Rommel’in mayınlarla örülü savunma hattını yarmaya çalıştı. Mayın tarlalarındaki açık geçitlerden ilerle; sırtı tutan taraf uzağı görür.',
    g: '#d3b97f', fc: ['#dcc38c', '#cfb47c', '#c8ad76', '#e0cb98', '#c4a870'], rot: .3, river: null,
    roads: [[[300, 900], [300, 0]], [[60, 900], [268, 610], [268, 520], [290, 300]]],
    forests: [], hill: { x: 300, y: 205, r: 100 }, hedges: [],
    mines: [[0, 545, 248, 55], [292, 545, 68, 55], [404, 545, 196, 55]],
    houses: [[150, 385, 26, 18], [420, 372, 26, 18], [262, 250, 26, 18], [330, 232, 26, 18], [205, 118, 26, 18], [385, 110, 26, 18]],
    flag: { x: 300, y: 190 }, labels: [['Kidney Sırtı', 300, 322], ['Mayın tarlası', 120, 580], ['Mayın tarlası', 500, 580]],
    nm: { uk: { tank: 'Crusader' }, de: { tank: 'Panzer III', at: '88 mm Flak' } },
    A: [['tank', 130, 805], ['tank', 200, 800], ['tank', 300, 790], ['tank', 400, 800], ['tank', 470, 805], ['inf', 150, 850], ['inf', 240, 855], ['inf', 360, 855], ['inf', 450, 850], ['mg', 300, 845], ['art', 250, 885], ['art', 350, 885]],
    D: [['at', 230, 425], ['at', 380, 425], ['tank', 255, 262], ['tank', 350, 280], ['inf', 160, 380], ['inf', 432, 368], ['mg', 330, 215], ['art', 300, 50]],
    wave: [['tank', 260], ['tank', 340], ['inf', 300]], wt: 95
  },

  nor: {
    n: 'Normandiya', y: 'Temmuz 1944', obj: 'Köy meydanı', s: ['us', 'de'], seed: 23,
    b: 'Saint-Lô önlerinde her tarla sık çitlerle çevriliydi. Bocage tankları neredeyse durdurur; çitlerin ardındaki MG 42’leri önce topçuyla sustur.',
    g: '#7d9550', fc: ['#8aa35a', '#7b974f', '#93a862', '#86a057', '#9aac66'], rot: 0, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 530], [300, 530], [600, 540]]],
    forests: [[70, 800, 40], [540, 405, 38], [60, 290, 34], [525, 150, 38], [90, 410, 24]], hill: null, hedges: bocage(),
    houses: [[245, 110, 30, 26], [330, 100, 32, 26], [250, 170, 28, 22], [335, 175, 30, 24], [195, 130, 26, 22], [385, 135, 28, 24], [345, 48, 30, 24], [220, 50, 28, 22]],
    flag: { x: 300, y: 140 }, labels: [['Saint-Lô yolu', 300, 20]], nm: {},
    A: [['tank', 250, 820], ['td', 300, 780], ['tank', 350, 820], ['inf', 120, 840], ['inf', 190, 860], ['inf', 260, 870], ['inf', 340, 870], ['inf', 410, 860], ['inf', 480, 840], ['mg', 300, 848], ['art', 255, 886], ['art', 345, 886]],
    D: [['at', 300, 450], ['at', 140, 330], ['at', 470, 330], ['inf', 80, 455], ['inf', 520, 455], ['mg', 225, 330], ['inf', 390, 325], ['inf', 250, 220], ['mg', 360, 220], ['tank', 300, 190], ['art', 300, 40]],
    wave: [['tank', 270], ['tank', 330], ['inf', 240], ['inf', 360]], wt: 100
  },

  arn: {
    n: 'Arnhem', y: 'Eylül 1944', obj: 'Arnhem Köprüsü', s: ['uk', 'de'], seed: 67,
    b: 'Market Garden Harekâtı’nda İngiliz paraşütçüler Ren üzerindeki köprünün kuzey ucunu dört gün tuttu. Tek geçit köprüdür; nehri yüzerek geçmek çok yavaştır.',
    g: '#86a05a', fc: ['#93ab64', '#86a05a', '#9cb06c', '#7f9a55', '#a3b572'], rot: .2,
    river: { p: [[0, 505], [150, 492], [300, 505], [450, 490], [600, 502]], w: 62, br: [300], deep: 1 },
    roads: [[[300, 900], [300, 0]], [[0, 200], [600, 200]], [[0, 395], [600, 395]], [[150, 0], [150, 440]], [[450, 0], [450, 440]]],
    forests: [[90, 720, 45], [520, 740, 45], [470, 610, 28]], hill: null, hedges: [],
    houses: blocks(67, STREETS, [-14, 200, 395, 462], (x, y, w, h) => x + w > 235 && x < 365 && y + h > 360),
    flag: { x: 300, y: 425 }, labels: [['Ren Nehri', 110, 562], ['Arnhem', 300, 22]], nm: { uk: { inf: 'Paraşütçü mangası' } },
    A: [['tank', 250, 800], ['tank', 350, 800], ['inf', 140, 820], ['inf', 210, 840], ['inf', 300, 830], ['inf', 390, 840], ['inf', 460, 820], ['mg', 255, 862], ['mg', 345, 862], ['art', 260, 888], ['art', 340, 888]],
    D: [['at', 300, 447], ['mg', 250, 415], ['mg', 350, 410], ['inf', 180, 350], ['inf', 420, 340], ['tank', 300, 250], ['hvy', 225, 170], ['inf', 380, 180], ['art', 300, 40]],
    wave: [['tank', 270], ['tank', 330], ['inf', 300]], wt: 95
  },

  bas: {
    n: 'Bastogne', y: 'Aralık 1944', obj: 'Bastogne kavşağı', s: ['us', 'de'], seed: 53, slow: .85, pine: 1, hs: 'snow', rc: ['#8f897e', '#b7b2a8'],
    b: 'Ardennes Taarruzu’nda kuşatılan Bastogne, yedi yolun buluştuğu kavşağı elinde tuttu. Kar herkesi yavaşlatır; sık çam ormanları pusu için idealdir.',
    g: '#e3e7e6', fc: ['#eef0ef', '#dde2e1', '#e8ebe9', '#d6dcdb', '#f3f4f3'], rot: .4, river: null,
    roads: [[[300, 900], [300, 0]], [[0, 420], [300, 170]], [[600, 450], [300, 170]], [[70, 0], [300, 170]], [[560, 0], [300, 170]]],
    forests: [[100, 620, 55], [500, 640, 55], [70, 250, 40], [525, 300, 52], [450, 470, 32], [160, 480, 30], [120, 150, 34], [480, 150, 32]], hill: null, hedges: [],
    houses: [[238, 128, 28, 22], [334, 124, 30, 24], [248, 198, 30, 22], [336, 200, 28, 22], [196, 162, 26, 22], [376, 162, 28, 22], [262, 90, 26, 20], [318, 84, 26, 20]],
    flag: { x: 300, y: 170 }, labels: [['Bastogne', 300, 22]], nm: { de: { hvy: 'Tiger II' }, us: { td: 'M18 Hellcat' } },
    A: [['hvy', 300, 800], ['tank', 230, 810], ['tank', 370, 810], ['inf', 150, 850], ['inf', 230, 860], ['inf', 370, 860], ['inf', 450, 850], ['mg', 300, 852], ['art', 260, 886], ['art', 340, 886]],
    D: [['td', 260, 265], ['td', 350, 255], ['at', 300, 330], ['inf', 75, 260], ['inf', 520, 300], ['inf', 250, 175], ['inf', 350, 165], ['mg', 300, 215], ['art', 300, 40]],
    wave: [['tank', 270], ['tank', 330], ['inf', 240], ['inf', 360]], wt: 100
  },

  ber: {
    n: 'Berlin', y: 'Nisan 1945', obj: 'Reichstag', s: ['su', 'de'], seed: 79, hs: 'ruin', rc: URB,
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
    D: [['at', 300, 510], ['at', 215, 500], ['mg', 240, 490], ['mg', 360, 490], ['inf', 150, 430], ['inf', 450, 420], ['inf', 230, 240], ['inf', 370, 240], ['hvy', 300, 320], ['art', 300, 40]],
    wave: [['inf', 260], ['inf', 340], ['tank', 300]], wt: 95
  }
};
