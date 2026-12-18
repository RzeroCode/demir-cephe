// Ordular: renkler, birlik adları, stat çarpanları, özellikler ve özel yetenek.
// m: birlik türüne göre çarpanlar (hp, spd, rng, dmg, rof, spr). salvo çarpan değil, doğrudan sayıdır.
// mv: hareket halindeyken atış isabeti (varsayılan araç .6, piyade .8).
// ex: sayı üstünlüğü; her cephede dizilişe eklenen birlikler (A: saldırırken, D: savunurken).
// W: oyuncuya WT. saniyede güneyden gelen ikinci kademe [tür, x].
// sh: tank gövde şekli (slope | round | box), sk: yan zırh (Schürzen), em: amblem.
export const F = {
  su: {
    n: 'Kızıl Ordu', c: ['#566a3b', '#252f19'], em: 'red', sh: 'slope',
    u: { inf: 'Piyade mangası', mg: 'Maxim takımı', tank: 'T-34/76', hvy: 'KV-1', art: 'Katyuşa', at: 'ZiS-3 topu' },
    m: { tank: { spd: 1.15 }, inf: { hp: 1.15 }, mg: { hp: 1.15 }, art: { salvo: 4, dmg: .42, rof: 1.35 } },
    ex: {
      A: [['tank', 70, 805], ['tank', 530, 805], ['inf', 70, 845], ['inf', 530, 845], ['inf', 110, 875], ['inf', 490, 875]],
      D: [['inf', 180, 95], ['inf', 420, 95]],
      W: [['tank', 260], ['tank', 340], ['inf', 200], ['inf', 300], ['inf', 400]], WT: 40
    },
    tr: ['Sayıca üstündür; saldırırken ikinci kademe de yetişir.', 'T-34 tankları hızlıdır.', 'Katyuşa dört roketlik geniş bir salvo atar.', 'Piyade ve makineli tüfek takımları daha dayanıklıdır.'],
    ab: { k: 'urra', n: 'Urra! hücumu', cd: 60, d: '12 saniye boyunca piyade daha hızlı koşar ve daha az hasar alır.' }
  },
  us: {
    n: 'ABD Ordusu', c: ['#6b7442', '#2f3520'], em: 'white', sh: 'round',
    u: { inf: 'Piyade mangası', mg: 'Browning takımı', tank: 'M4 Sherman', td: 'M10 tank avcısı', art: '105 mm obüs', at: '57 mm tanksavar' },
    m: { tank: { rof: .85 }, td: { rof: .9 }, inf: { rof: .85, rng: 1.1 }, art: { rof: .7 } },
    tr: ['Sherman ve piyade daha seri ateş eder.', 'Obüsler daha hızlı dolar.', 'Ağır tank yerine hızlı tank avcıları vardır.'],
    ab: { k: 'air', n: 'Hava saldırısı', cd: 80, aim: 1, d: 'P-47 uçakları seçtiğin noktanın üzerinden geçerek beş bomba bırakır.' }
  },
  uk: {
    n: 'Britanya Ordusu', c: ['#6d7350', '#2e3120'], em: 'roundel', sh: 'box',
    u: { inf: 'Piyade mangası', mg: 'Vickers takımı', tank: 'Cromwell', hvy: 'Churchill', art: '25 librelik top', at: '6 librelik tanksavar' },
    m: { inf: { rng: 1.15 }, art: { dmg: 1.15, spr: .5 }, at: { rof: .85 }, hvy: { hp: 1.15, spd: .85 } },
    tr: ['Piyadenin tüfek menzili daha uzundur.', 'Topçu daha isabetli ve daha güçlüdür.', 'Churchill ağır tankı çok zırhlı ama yavaştır.'],
    ab: { k: 'smoke', n: 'Sis perdesi', cd: 50, aim: 1, d: 'Seçtiğin bölgeye 25 saniyelik sis atar; sisin içindeki birlikler çok daha az hasar alır.' }
  },
  de: {
    n: 'Wehrmacht', c: ['#b49d5e', '#4a412c'], em: 'cross', sh: 'box', sk: 1,
    u: { inf: 'Grenadier mangası', mg: 'MG 42 takımı', tank: 'Panzer IV', hvy: 'Tiger I', art: 'leFH 18 obüsü', at: 'Pak 40 tanksavarı' },
    m: { tank: { hp: 1.1, rng: 1.1, spd: .88 }, hvy: { rng: 1.1 }, at: { dmg: 1.15 }, mg: { rof: .8 } },
    mv: { tank: .9, hvy: .9 },
    tr: ['Tankları zırhlı ve uzun menzillidir ama yavaştır.', 'Tank nişancıları hareket halindeyken de isabetli atar.', 'MG 42 çok seri ateş eder.'],
    ab: { k: 'stuka', n: 'Stuka saldırısı', cd: 75, aim: 1, d: 'Pike uçağı seçtiğin noktaya tek bir ağır bomba atar; tanklara karşı çok etkilidir.' }
  }
};
