import { F } from './factions.js';

// Harita koordinat sistemi: 600 × 900, oyuncu güneyden kuzeye saldırır.
export const W = 600, H = 900;

// Türlerin temel değerleri; her model farkını factions.js (k) içinde yazar.
// rof: atışlar arası saniye, r: çarpışma yarıçapı, gl: namlu ucunun merkeze uzaklığı, bl: topçu mermisinin patlama yarıçapı (varsayılan 30).
export const T = {
  inf:  { hp: 40,  spd: 20, rng: 75,  dmg: 5,  rof: .9,  r: 10, gl: 8 },
  mg:   { hp: 35,  spd: 16, rng: 95,  dmg: 3,  rof: .22, r: 10, gl: 13 },
  tank: { hp: 130, spd: 30, rng: 115, dmg: 20, rof: 2.2, r: 13, gl: 17 },
  hvy:  { hp: 240, spd: 19, rng: 135, dmg: 32, rof: 3,   r: 15, gl: 20 },
  td:   { hp: 95,  spd: 35, rng: 140, dmg: 30, rof: 2.6, r: 13, gl: 20 },
  art:  { hp: 30,  spd: 12, rng: 270, min: 70, dmg: 32, rof: 4.5, r: 11, gl: 16, salvo: 1, spr: 24 },
  at:   { hp: 45,  spd: 0,  rng: 140, dmg: 34, rof: 2.8, r: 11, gl: 16 },
  trk:  { hp: 110, spd: 15, rng: 0,   dmg: 0,  rof: 9,   r: 12, gl: 0 } // silahsız konvoy kamyonu, kendi kendine ilerler
};

// Araç olan türler (mayın, bina, tekerlek izi, hareket cezası için).
export const V = { tank: 1, hvy: 1, td: 1, art: 1, trk: 1 };

// Hasar çarpanları: M[saldıran][hedef].
export const M = {
  inf:  { inf: 1,   mg: 1,   tank: .15, hvy: .08, td: .2,  art: 1.2, at: 1.1, trk: .5 },
  mg:   { inf: 1.5, mg: 1.3, tank: .04, hvy: .02, td: .06, art: 1.3, at: 1.2, trk: .4 },
  tank: { inf: 1.2, mg: 1.3, tank: 1,   hvy: .6,  td: 1,   art: 1.3, at: 1.2, trk: 1.1 },
  hvy:  { inf: 1.2, mg: 1.3, tank: 1.3, hvy: 1,   td: 1.2, art: 1.3, at: 1.2, trk: 1.1 },
  td:   { inf: .6,  mg: .6,  tank: 1.5, hvy: 1.2, td: 1.4, art: 1,   at: 1, trk: 1 },
  art:  { inf: 1,   mg: 1,   tank: .7,  hvy: .5,  td: .7,  art: 1,   at: 1, trk: .9 },
  at:   { inf: .35, mg: .35, tank: 1.6, hvy: 1.1, td: 1.6, art: .8,  at: .6, trk: 1.1 },
  bomb: { inf: 1,   mg: 1,   tank: 1,   hvy: .8,  td: 1,   art: 1,   at: 1, trk: 1 },
  strafe: { inf: 1.2, mg: 1.2, tank: .7, hvy: .4, td: .8, art: 1.3, at: 1.2, trk: 1.4 } // alçaktan roket ve top ateşi
};

// Savunan tarafın mevzi bonusu (savunma görevinde oyuncunun).
export const DEF = { hp: 1.35, dmg: 1.2 };

// Birliğin değerleri: türün temel değerleri + ordudaki modelin (n: birlik adı) kendi değerleri. Önbellekli.
const SC = {};
export const ST = (f, t, n = F[f].u[t]) => SC[f + t + n] ??= { ...T[t], ...F[f].k[n] };

// Orduda olmayan tür için karşılık: ağır tank yoksa tank avcısı, o da yoksa tank.
export const typ = (f, t, nm) => F[f].u[t] || nm[f]?.[t] ? t : (t === 'hvy' && F[f].u.td) ? 'td' : 'tank';
