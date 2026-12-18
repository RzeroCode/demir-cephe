import { F } from './factions.js';

// Harita koordinat sistemi: 600 × 900, oyuncu güneyden kuzeye saldırır.
export const W = 600, H = 900;

// Temel birlik değerleri. rof: atışlar arası saniye, r: çarpışma yarıçapı.
export const T = {
  inf:  { hp: 40,  spd: 20, rng: 75,  dmg: 5,  rof: .9,  r: 10 },
  mg:   { hp: 35,  spd: 16, rng: 95,  dmg: 3,  rof: .22, r: 10 },
  tank: { hp: 130, spd: 30, rng: 115, dmg: 20, rof: 2.2, r: 13 },
  hvy:  { hp: 240, spd: 19, rng: 135, dmg: 32, rof: 3,   r: 15 },
  td:   { hp: 95,  spd: 35, rng: 140, dmg: 30, rof: 2.6, r: 13 },
  art:  { hp: 30,  spd: 12, rng: 270, min: 70, dmg: 32, rof: 4.5, r: 11, salvo: 1, spr: 24 },
  at:   { hp: 45,  spd: 0,  rng: 140, dmg: 34, rof: 2.8, r: 11 }
};

// Araç olan türler (mayın, bina, tekerlek izi, hareket cezası için).
export const V = { tank: 1, hvy: 1, td: 1, art: 1 };

// Hasar çarpanları: M[saldıran][hedef].
export const M = {
  inf:  { inf: 1,   mg: 1,   tank: .15, hvy: .08, td: .2,  art: 1.2, at: 1.1 },
  mg:   { inf: 1.5, mg: 1.3, tank: .04, hvy: .02, td: .06, art: 1.3, at: 1.2 },
  tank: { inf: 1.2, mg: 1.3, tank: 1,   hvy: .6,  td: 1,   art: 1.3, at: 1.2 },
  hvy:  { inf: 1.2, mg: 1.3, tank: 1.3, hvy: 1,   td: 1.2, art: 1.3, at: 1.2 },
  td:   { inf: .6,  mg: .6,  tank: 1.5, hvy: 1.2, td: 1.4, art: 1,   at: 1 },
  art:  { inf: 1,   mg: 1,   tank: .7,  hvy: .5,  td: .7,  art: 1,   at: 1 },
  at:   { inf: .35, mg: .35, tank: 1.6, hvy: 1.1, td: 1.6, art: .8,  at: .6 },
  bomb: { inf: 1,   mg: 1,   tank: 1,   hvy: .8,  td: 1,   art: 1,   at: 1 }
};

// Savunan tarafın mevzi bonusu.
export const DEF = { hp: 1.35, dmg: 1.2 };

// Ordu çarpanları uygulanmış değerler (önbellekli).
const SC = {};
export const ST = (f, t) => {
  const k = f + t;
  if (!SC[k]) {
    const b = { ...T[t] }, m = F[f].m[t] || {};
    for (const q in m) b[q] = q === 'salvo' ? m[q] : b[q] * m[q];
    SC[k] = b;
  }
  return SC[k];
};

// Orduda olmayan tür için karşılık: ağır tank yoksa tank avcısı, o da yoksa tank.
export const typ = (f, t) => F[f].u[t] ? t : (t === 'hvy' && F[f].u.td) ? 'td' : 'tank';
