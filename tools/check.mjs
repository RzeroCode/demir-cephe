// Ansiklopedi ile birlik adları uyuşuyor mu, her modelin değeri ve çizimi kendine özgü mü, marşların ölçüleri tam mı, zorluklar yazılı mı, düşman bekleyen oyuncuya saldırıyor mu, birlikler geçilir yerde mi başlıyor? Çalıştırma: node tools/check.mjs
import assert from 'node:assert';
import { PEDIA, roster } from '../js/pedia.js';
import { F } from '../js/factions.js';
import { MAPS, LVL, fronts, flags, task } from '../js/maps.js';
import { LOOK } from '../js/looks.js';
import { ST } from '../js/units.js';
import { SONGS, notes, bars } from '../js/music.js';
import { S } from '../js/state.js';
const g = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : g, apply: () => g, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => g }) };
const { newGame, update, useAb } = await import('../js/game.js'), { inMine, inRiver } = await import('../js/terrain.js');
for (const f in F) {
  const names = roster(f).map(u => u.n);
  for (const n of names) assert(PEDIA[f][n]?.y && PEDIA[f][n].s && PEDIA[f][n].d, `${f}: "${n}" ansiklopedide yok`);
  for (const n in PEDIA[f]) assert(names.includes(n), `${f}: "${n}" oyunda yok`);
}
const all = Object.keys(F).flatMap(f => roster(f).map(u => ({ ...u, f }))), seen = {};
for (const f in F) for (const n in F[f].k) assert(all.some(u => u.f === f && u.n === n), `${f}: "${n}" değerleri var ama birlik yok`);
for (const [m, p] of Object.entries(MAPS)) for (const [,,, n] of [p.A, p.D, p.wave || [], ...p.waves || [], ...Object.values(p.xs || {}), ...Object.values(p.xd || {})].flat())
  assert(!n || p.s.some(f => F[f].k[n] || F[F[f].al]?.k[n]), `${m}: dizilişteki "${n}" modeli yok`);
for (const n in LOOK) assert(all.some(u => u.n === n), `looks.js: "${n}" oyunda yok`);
for (const { f, t, n } of all) {
  if (t !== 'inf') assert(LOOK[n], `${f}: "${n}" çizimi looks.js içinde yok`);
  if (t !== 'tank' && t !== 'hvy' && t !== 'td') continue;
  for (const k of ['ST', 'LOOK']) { // iki araç aynı değerde ya da aynı görünüşte olmasın
    const j = k + JSON.stringify(k === 'ST' ? ST(f, t, n) : LOOK[n]);
    assert(!seen[j], `${n} ile ${seen[j]} aynı (${k})`); seen[j] = n;
  }
}
const armies = Object.keys(F).filter(f => !F[f].ally);
for (const f of armies) { // marşın notaları ölçü sayısını tam doldurmalı, yoksa eşlik kayar
  const s = SONGS[f];
  assert.equal(notes(s).reduce((a, n) => a + n.l, 0), bars(s).length * s.b * s.u, `${f}: marşın süresi ölçülere uymuyor`);
}
for (const [m, p] of Object.entries(MAPS)) for (const f of p.only ? [p.only] : p.s) {
  assert(LVL[p.z[f]], `${m} ${f}: zorluk (z) yazılmamış`);
  // oyuncu hiç kıpırdamasa da düşman en geç 5 dakikada gelip birlik düşürmeli
  const G = S.G = newGame(m, f), cnt = () => G.U.filter(u => u.s === 'p').length; S.MP = p; S.fx = [];
  assert(task(p)[1], `${m}: görev cümlesi yok`);
  for (const u of G.U) assert(!inMine(u.x, u.y) && !(p.river?.deep && inRiver(u.x, u.y)), `${m} ${f}: ${u.n} (${u.x}, ${u.y}) mayında ya da derin suda başlıyor`);
  for (const q of flags(p)) assert(!inMine(q.x, q.y) && !(p.river?.deep && inRiver(q.x, q.y)), `${m}: bayrak geçilmez yerde`);
  if (p.exit) assert(p.exit.n <= G.U.filter(u => u.s === 'p' && (u.t === 'trk') === !!p.exit.trk).length, `${m}: çıkış için yeterli birlik yok`);
  for (let top = 0; G.t < 300 && G.st === 'play' && cnt() >= top; update(.05)) top = cnt(); // ikinci kademe sayıyı artırır
  assert(G.t < 300, `${m} ${f}: düşman pasif, bekleyen oyuncuya saldırmadı`);
}
// savunmada hiç emir verilmezse düşman bayrağı alabilmeli; iki bayrakta tek bayrak yetmemeli, süre dolunca oyun bitmeli
const run = (m, f, go) => { const G = S.G = newGame(m, f); S.MP = MAPS[m]; S.fx = []; go(G); for (let i = 0; i < 12000 && G.st === 'play'; i++) update(.05); return G; };
{
  const only = (G, s) => { G.U = G.U.filter(u => u.s === s); G.wave = 99; G.wn = 1e9; };
  let G = run('pav', 'su', G => { only(G, 'e'); G.U.push({ ...G.U[0], id: 999, s: 'p', f: 'su', n: 'Piyade mangası', x: 20, y: 880, tx: 20, ty: 880, hp: 1e6 }); });
  assert(!G.win && G.own[0], 'savunma: boş bayrak düşmana geçmedi');
  G = run('pav', 'su', G => { only(G, 'p'); G.U.push({ ...G.U[0], id: 999, s: 'e', f: 'de', n: 'Pak 40 tanksavarı', t: 'at', x: 590, y: 10, hp: 1e6 }); });
  assert(G.win && G.t >= MAPS.pav.hold, 'savunma: süre dolunca kazanılmadı');
  G = run('rem', 'us', G => { G.U = G.U.filter(u => u.s === 'p' ? u.y > 700 : u.t === 'art'); G.U.forEach(u => u.hp = 1e6); G.wave = 99; });
  assert(!G.win && Math.abs(G.t - MAPS.rem.lim) < 1, 'süreli taarruz: süre dolunca bitmedi');
  const two = k => run('tob', 'uk', G => { only(G, 'p'); G.U.push({ ...G.U[0], id: 999, s: 'e', f: 'de', n: '88 mm Flak', t: 'at', x: 10, y: 10, hp: 1e9, cd: 1e9 }); flags(MAPS.tob).slice(0, k).forEach((q, i) => Object.assign(G.U[i], { x: q.x, y: q.y, tx: q.x, ty: q.y, hp: 1e9 })); });
  assert(!two(1).win && two(2).win, 'çifte hedef: kazanma koşulu yanlış');
  G = run('kor', 'us', G => only(G, 'p')); assert(G.win, 'konvoy: yol boşken kazanılmadı');
  G = run('kor', 'us', G => { only(G, 'p'); G.U.push({ ...G.U[0], id: 999, s: 'e', f: 'de', n: 'Pak 40 tanksavarı', t: 'at', x: 10, y: 10, hp: 1e9, cd: 1e9 }); });
  assert(G.win && G.out >= MAPS.kor.exit.n, 'konvoy: kamyonlar kendiliğinden ulaşmadı');
  G = run('kor', 'us', G => { let k = 0; G.U = G.U.filter(u => u.t !== 'trk' || k++ < 2); }); assert(!G.win, 'konvoy: kamyon yetmezken kaybedilmedi');
}
{ // müttefik birlikler kendi ordusundan sayılmalı, az olmalı ve yalnızca Kuzey Afrika'da görünmeli
  const AFR = ['ala', 'tob', 'hal', 'kid', 'kas'];
  for (const [m, p] of Object.entries(MAPS)) {
    const n = [p.A, p.D, p.wave || [], ...p.waves || [], ...Object.values(p.xs || {}), ...Object.values(p.xd || {})].flat().filter(e => F.it.k[e[3]]).length;
    assert(AFR.includes(m) ? n > 0 && n <= 3 : !n, `${m}: ${n} İtalyan birliği var`);
  }
  assert(newGame('tob', 'uk').U.filter(u => u.f === 'it' && u.s === 'e' && F.it.k[u.n]).length, 'İtalyan birliği yanlış orduda kuruldu');
  // sızma bayrağın dibinde kullanılamamalı (bekleme süresi de başlamamalı), uzakta iki manga getirmeli
  const G = S.G = newGame('gua', 'jp'), n = G.U.length, q = MAPS.gua.flag; S.MP = MAPS.gua; S.fx = [];
  assert(useAb('p', q.x, q.y + 50) === false && G.ab.p === 15 && G.U.length === n, 'sızma bayrağın dibinde engellenmedi');
  assert(useAb('p', 300, 500) !== false && G.ab.p === F.jp.ab.cd && G.U.length === n + 2, 'sızma birlik getirmedi');
}
const cnt = f => fronts(f).length;
assert(cnt('su') === cnt('de') && armies.every(f => cnt(f) >= 8), 'cephe sayıları dengesiz');
for (const f of armies) assert(fronts(f).some(([, p]) => p.hold), `${f}: savunma cephesi yok`);
for (const f of armies) assert(fronts(f).some(([, p]) => p.z[f] === 1), `${f}: kolay cephesi yok`);
console.log('TAMAM');
