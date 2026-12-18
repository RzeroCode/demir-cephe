// Ansiklopedi ile birlik adları uyuşuyor mu, her modelin değeri ve çizimi kendine özgü mü, marşların ölçüleri tam mı? Çalıştırma: node tools/check.mjs
import assert from 'node:assert';
import { PEDIA, roster } from '../js/pedia.js';
import { F } from '../js/factions.js';
import { MAPS } from '../js/maps.js';
import { LOOK } from '../js/looks.js';
import { ST } from '../js/units.js';
import { SONGS, notes, bars } from '../js/music.js';
for (const f in F) {
  const names = roster(f).map(u => u.n);
  for (const n of names) assert(PEDIA[f][n]?.y && PEDIA[f][n].s && PEDIA[f][n].d, `${f}: "${n}" ansiklopedide yok`);
  for (const n in PEDIA[f]) assert(names.includes(n), `${f}: "${n}" oyunda yok`);
}
const all = Object.keys(F).flatMap(f => roster(f).map(u => ({ ...u, f }))), seen = {};
for (const f in F) for (const n in F[f].k) assert(all.some(u => u.f === f && u.n === n), `${f}: "${n}" değerleri var ama birlik yok`);
for (const [m, p] of Object.entries(MAPS)) for (const [,,, n] of [p.A, p.D, ...Object.values(p.xs || {})].flat())
  assert(!n || p.s.some(f => F[f].k[n]), `${m}: dizilişteki "${n}" modeli yok`);
for (const n in LOOK) assert(all.some(u => u.n === n), `looks.js: "${n}" oyunda yok`);
for (const { f, t, n } of all) {
  if (t !== 'inf') assert(LOOK[n], `${f}: "${n}" çizimi looks.js içinde yok`);
  if (t !== 'tank' && t !== 'hvy' && t !== 'td') continue;
  for (const k of ['ST', 'LOOK']) { // iki araç aynı değerde ya da aynı görünüşte olmasın
    const j = k + JSON.stringify(k === 'ST' ? ST(f, t, n) : LOOK[n]);
    assert(!seen[j], `${n} ile ${seen[j]} aynı (${k})`); seen[j] = n;
  }
}
for (const f in F) { // marşın notaları ölçü sayısını tam doldurmalı, yoksa eşlik kayar
  const s = SONGS[f];
  assert.equal(notes(s).reduce((a, n) => a + n.l, 0), bars(s).length * s.b * s.u, `${f}: marşın süresi ölçülere uymuyor`);
}
console.log('TAMAM');
