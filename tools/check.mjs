// Ansiklopedi ile birlik adları uyuşuyor mu, her modelin değeri ve çizimi kendine özgü mü, marşların ölçüleri tam mı, zorluklar yazılı mı, düşman bekleyen oyuncuya saldırıyor mu? Çalıştırma: node tools/check.mjs
import assert from 'node:assert';
import { PEDIA, roster } from '../js/pedia.js';
import { F } from '../js/factions.js';
import { MAPS, LVL, fronts } from '../js/maps.js';
import { LOOK } from '../js/looks.js';
import { ST } from '../js/units.js';
import { SONGS, notes, bars } from '../js/music.js';
import { S } from '../js/state.js';
const g = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : g, apply: () => g, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => g }) };
const { newGame, update } = await import('../js/game.js');
for (const f in F) {
  const names = roster(f).map(u => u.n);
  for (const n of names) assert(PEDIA[f][n]?.y && PEDIA[f][n].s && PEDIA[f][n].d, `${f}: "${n}" ansiklopedide yok`);
  for (const n in PEDIA[f]) assert(names.includes(n), `${f}: "${n}" oyunda yok`);
}
const all = Object.keys(F).flatMap(f => roster(f).map(u => ({ ...u, f }))), seen = {};
for (const f in F) for (const n in F[f].k) assert(all.some(u => u.f === f && u.n === n), `${f}: "${n}" değerleri var ama birlik yok`);
for (const [m, p] of Object.entries(MAPS)) for (const [,,, n] of [p.A, p.D, ...Object.values(p.xs || {}), ...Object.values(p.xd || {})].flat())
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
for (const [m, p] of Object.entries(MAPS)) for (const f of p.only ? [p.only] : p.s) {
  assert(LVL[p.z[f]], `${m} ${f}: zorluk (z) yazılmamış`);
  // oyuncu hiç kıpırdamasa da düşman en geç 5 dakikada gelip birlik düşürmeli
  const G = S.G = newGame(m, f), n = G.U.filter(u => u.s === 'p').length; S.MP = p; S.fx = [];
  while (G.t < 300 && G.st === 'play' && G.U.filter(u => u.s === 'p').length >= n) update(.05);
  assert(G.t < 300, `${m} ${f}: düşman pasif, bekleyen oyuncuya saldırmadı`);
}
for (const f in F) assert(fronts(f).some(([, p]) => p.z[f] === 1), `${f}: kolay cephesi yok`);
console.log('TAMAM');
