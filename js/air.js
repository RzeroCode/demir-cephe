// Hava kuvvetleri: uçakların değerleri ve hangi cephede kimin kaç sortisi olduğu.
// f: ordu, r: görev, q: aynı anda gelen uçak, n: bomba ya da roket sayısı, dmg: hasarı, sp: patlama yarıçapı,
// w, l: dağılımın eni ve boyu (l saldırı yönünde), snd: sesi (yoksa 'plane'). Çizimi looks.js (WING), tarihi bilgisi pedia.js (AIRPEDIA) içinde.
export const ROLE = {
  dive: ['Pike', 'Tek noktaya ağır bomba; tanka ve topa karşı'],
  cas: ['Alçak taarruz', 'Hat boyunca roket ve top ateşi; piyadeye ve topa karşı'],
  bmb: ['Bombardıman', 'Geniş alana çok bomba; isabeti düşük'],
  ftr: ['Av', '25 saniye devriye gezer, gelen düşman uçağını önler']
};

export const PLANES = {
  'Il-2': { f: 'su', r: 'cas', q: 2, n: 9, dmg: 34, sp: 27, w: 34, l: 150 },
  'Pe-2': { f: 'su', r: 'dive', q: 2, n: 2, dmg: 92, sp: 40, w: 30, l: 36 },
  'I-16': { f: 'su', r: 'ftr', q: 2 },
  'Yak-1': { f: 'su', r: 'ftr', q: 2 },
  'La-5': { f: 'su', r: 'ftr', q: 2 },
  'Yak-9': { f: 'su', r: 'ftr', q: 2 },

  'P-47 Thunderbolt': { f: 'us', r: 'cas', q: 2, n: 8, dmg: 40, sp: 29, w: 30, l: 140 },
  'P-39 Airacobra': { f: 'us', r: 'cas', q: 2, n: 6, dmg: 36, sp: 25, w: 24, l: 110 },
  'F4U Corsair': { f: 'us', r: 'cas', q: 2, n: 8, dmg: 38, sp: 32, w: 44, l: 130 },
  'SBD Dauntless': { f: 'us', r: 'dive', q: 2, n: 1, dmg: 135, sp: 46, w: 14, l: 0 },
  'B-26 Marauder': { f: 'us', r: 'bmb', q: 3, n: 11, dmg: 44, sp: 33, w: 120, l: 170 },
  'F4F Wildcat': { f: 'us', r: 'ftr', q: 2 },
  'F6F Hellcat': { f: 'us', r: 'cas', q: 2, n: 7, dmg: 36, sp: 28, w: 32, l: 120 },
  'P-40 Warhawk': { f: 'us', r: 'ftr', q: 2 },
  'P-51 Mustang': { f: 'us', r: 'ftr', q: 2 },

  'Hurricane': { f: 'uk', r: 'cas', q: 2, n: 6, dmg: 40, sp: 28, w: 26, l: 110 },
  'Hurricane IID': { f: 'uk', r: 'cas', q: 2, n: 5, dmg: 62, sp: 20, w: 16, l: 90 },
  'Typhoon': { f: 'uk', r: 'cas', q: 2, n: 8, dmg: 46, sp: 27, w: 52, l: 130 },
  'Vengeance': { f: 'uk', r: 'dive', q: 2, n: 2, dmg: 88, sp: 41, w: 22, l: 30 },
  'Blenheim': { f: 'uk', r: 'bmb', q: 3, n: 8, dmg: 38, sp: 31, w: 110, l: 140 },
  'Baltimore': { f: 'uk', r: 'bmb', q: 3, n: 10, dmg: 42, sp: 32, w: 115, l: 150 },
  'Hurricane IIB': { f: 'uk', r: 'ftr', q: 2 },
  'Spitfire': { f: 'uk', r: 'ftr', q: 2 },

  'Ju 87 Stuka': { f: 'de', r: 'dive', q: 2, n: 1, dmg: 140, sp: 45, w: 10, l: 0, snd: 'stuka' },
  'Hs 129': { f: 'de', r: 'cas', q: 2, n: 5, dmg: 66, sp: 20, w: 18, l: 100 },
  'Fw 190': { f: 'de', r: 'cas', q: 2, n: 6, dmg: 42, sp: 28, w: 26, l: 100 },
  'Ju 88': { f: 'de', r: 'bmb', q: 2, n: 8, dmg: 50, sp: 35, w: 95, l: 130 },
  'He 111': { f: 'de', r: 'bmb', q: 3, n: 12, dmg: 42, sp: 33, w: 130, l: 180 },
  'Bf 109': { f: 'de', r: 'ftr', q: 2 },

  'Ki-51': { f: 'jp', r: 'cas', q: 2, n: 6, dmg: 34, sp: 26, w: 24, l: 100 },
  'D3A': { f: 'jp', r: 'dive', q: 2, n: 1, dmg: 125, sp: 42, w: 12, l: 0 },
  'Ki-21': { f: 'jp', r: 'bmb', q: 3, n: 9, dmg: 40, sp: 31, w: 115, l: 150 },
  'G4M': { f: 'jp', r: 'bmb', q: 3, n: 8, dmg: 44, sp: 33, w: 125, l: 160 },
  'Ki-43': { f: 'jp', r: 'ftr', q: 2 },
  'A6M Zero': { f: 'jp', r: 'ftr', q: 2 }
};

// [sorti sayısı, uçaklar]. Sayı, o gün orada havaya kimin hâkim olduğunu gösterir; yazılmayan taraf uçamaz (hava kapalı, gece ya da uçak kalmamış).
// Av uçağı ancak karşı tarafın saldırı uçağı varsa yazılır.
const STAL = { de: [3, 'Ju 87 Stuka', 'He 111', 'Bf 109'], su: [1, 'Il-2', 'Yak-1'] };
const ALAM = { uk: [3, 'Hurricane IID', 'Baltimore', 'Spitfire'], de: [1, 'Ju 87 Stuka', 'Bf 109'] };
const HEND = { us: [2, 'SBD Dauntless', 'P-39 Airacobra', 'F4F Wildcat'], jp: [2, 'G4M', 'D3A', 'A6M Zero'] };
const KOHI = { uk: [2, 'Hurricane', 'Vengeance'], jp: [1, 'Ki-43'] };
const SING = { jp: [2, 'Ki-21', 'Ki-51'], uk: [1, 'Hurricane IIB'] };
const NEVA = { su: [2, 'Il-2', 'Pe-2'], de: [1, 'Ju 87 Stuka', 'Bf 109'] };
const CASS = { uk: [2, 'Baltimore', 'Spitfire'], de: [1, 'Fw 190'] };
const BAST = { us: [2, 'P-47 Thunderbolt'], de: [1, 'Ju 88'] };
export const AIR = {
  pro: { de: [3, 'Ju 87 Stuka', 'Hs 129', 'Bf 109'], su: [2, 'Il-2', 'La-5'] },
  sta: STAL, pav: STAL, ala: ALAM, hal: ALAM, kid: ALAM, gua: { ...HEND, jp: [3, ...HEND.jp.slice(1)] }, hen: HEND, koh: KOHI, gar: KOHI, sin: SING, tim: SING, len: NEVA, sny: NEVA, cas: CASS, mnc: CASS, bas: BAST, kus: BAST,
  nor: { us: [3, 'P-47 Thunderbolt', 'B-26 Marauder', 'P-51 Mustang'], de: [1, 'Fw 190', 'Bf 109'] },
  arn: { de: [1, 'Fw 190'] }, frs: { de: [1, 'Fw 190'] },
  kor: { us: [2, 'P-47 Thunderbolt', 'P-51 Mustang'], de: [1, 'Fw 190'] },
  ber: { su: [3, 'Il-2', 'Pe-2'] }, kon: { su: [3, 'Il-2', 'Pe-2'] },
  see: { su: [3, 'Il-2', 'Pe-2', 'Yak-9'], de: [1, 'Fw 190'] },
  mos: { su: [2, 'Il-2', 'Pe-2', 'I-16'], de: [1, 'Ju 87 Stuka', 'Bf 109'] },
  vol: { de: [2, 'Ju 87 Stuka', 'Bf 109'], su: [2, 'Il-2', 'I-16'] },
  kie: { su: [2, 'Il-2', 'La-5'], de: [1, 'He 111', 'Bf 109'] },
  bag: { su: [3, 'Il-2', 'Pe-2', 'Yak-9'], de: [1, 'Fw 190'] },
  oma: { us: [1, 'P-47 Thunderbolt'] }, hur: { us: [1, 'P-47 Thunderbolt'] },
  anz: { us: [2, 'P-47 Thunderbolt', 'B-26 Marauder'], de: [1, 'Fw 190'] },
  aac: { us: [2, 'P-47 Thunderbolt', 'P-51 Mustang'], de: [1, 'Fw 190'] },
  tob: { uk: [2, 'Hurricane', 'Blenheim'], de: [1, 'Ju 87 Stuka', 'Bf 109'] },
  cae: { uk: [3, 'Typhoon', 'Spitfire'], de: [1, 'Fw 190'] },
  iwo: { us: [3, 'F4U Corsair', 'F6F Hellcat'] }, kur: { us: [2, 'F4U Corsair', 'F6F Hellcat'] }, oki: { us: [1, 'F4U Corsair'] }, pel: { us: [1, 'F4U Corsair'] },
  man: { su: [2, 'Il-2', 'Pe-2'] }, mud: { su: [2, 'Il-2', 'Pe-2'] },
  kas: { de: [1, 'Ju 87 Stuka'] },
  sli: { jp: [1, 'Ki-51'] }, sit: { jp: [1, 'Ki-51'] },
  btn: { jp: [2, 'Ki-21', 'Ki-51'], us: [1, 'P-40 Warhawk'] },
  sai: { us: [2, 'F6F Hellcat', 'P-47 Thunderbolt'], jp: [1, 'A6M Zero'] },
  pon: { de: [2, 'Ju 87 Stuka', 'He 111', 'Bf 109'], su: [2, 'Il-2', 'Yak-9'] },
  sev: { de: [3, 'Ju 87 Stuka', 'Ju 88', 'Bf 109'], su: [1, 'Il-2', 'Yak-1'] },
  krs: { su: [2, 'Il-2', 'La-5'], de: [1, 'Ju 87 Stuka', 'Bf 109'] }
};

// Cephede bir ordunun sorti sayısı (n) ve uçakları (l).
export const SQ = (m, f) => { const [n = 0, ...l] = AIR[m]?.[f] || []; return { n, l }; };
