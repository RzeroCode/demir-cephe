// Ansiklopedi ile birlik adları uyuşuyor mu? Çalıştırma: node tools/check.mjs
import assert from 'node:assert';
import { PEDIA, roster } from '../js/pedia.js';
import { F } from '../js/factions.js';
for (const f in F) {
  const names = roster(f).map(u => u.n);
  for (const n of names) assert(PEDIA[f][n]?.y && PEDIA[f][n].s && PEDIA[f][n].d, `${f}: "${n}" ansiklopedide yok`);
  for (const n in PEDIA[f]) assert(names.includes(n), `${f}: "${n}" oyunda yok`);
}
console.log('TAMAM');
