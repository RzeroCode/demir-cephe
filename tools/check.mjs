// Ansiklopedi ile birlik adları uyuşuyor mu, marşların ölçüleri tam mı? Çalıştırma: node tools/check.mjs
import assert from 'node:assert';
import { PEDIA, roster } from '../js/pedia.js';
import { F } from '../js/factions.js';
import { SONGS, notes, bars } from '../js/music.js';
for (const f in F) {
  const names = roster(f).map(u => u.n);
  for (const n of names) assert(PEDIA[f][n]?.y && PEDIA[f][n].s && PEDIA[f][n].d, `${f}: "${n}" ansiklopedide yok`);
  for (const n in PEDIA[f]) assert(names.includes(n), `${f}: "${n}" oyunda yok`);
}
for (const f in F) { // marşın notaları ölçü sayısını tam doldurmalı, yoksa eşlik kayar
  const s = SONGS[f];
  assert.equal(notes(s).reduce((a, n) => a + n.l, 0), bars(s).length * s.b * s.u, `${f}: marşın süresi ölçülere uymuyor`);
}
console.log('TAMAM');
