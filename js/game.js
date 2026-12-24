// Oyun mantığı: birlikler, yapay zekâ, atış, yetenekler, ele geçirme.
// DOM'a dokunmaz; oyun bitince S.G.st = 'end' olur, ekranı ui.js gösterir.
import { S, toast } from './state.js';
import { W, H, T, V, M, DEF, ST, typ } from './units.js';
import { F } from './factions.js';
import { MAPS, flags } from './maps.js';
import { PLANES, SQ } from './air.js';
import { dg, stamp, inForest, inHouse, inRiver, inHedge, inMine, inSmoke, onHill } from './terrain.js';
import { snd } from './sound.js';

export const RNG = u => ST(u.f, u.t, u.n).rng * (onHill(u) ? 1.2 : 1);
export const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const name = (mp, f, t, n) => F[f].k[n] ? n : mp.nm[f]?.[t] || F[f].u[t]; // n: dizilişte yazılan model, öbür orduda yoksa sayılmaz
const dug = mp => mp.hold ? 'p' : 'e'; // mevzideki taraf
const flagD = (u, mp) => mp.exit?.trk ? Infinity : Math.min(...flags(mp).map(f => d2(u, f))); // konvoyun hedefi zaten dost elinde
const byId = id => S.G.U.find(u => u.id === id);

// Yeni birlik. e: dizilişteki [tür, x, y, model]; model müttefikin (F.al) birliğiyse o ordudan sayılır. o: farklı alanlar.
function mk(G, s, f0, [t0, x, y, n0], o) {
  const mp = MAPS[G.m], al = F[f0].al, f = al && F[al].k[n0] ? al : f0, t = typ(f, t0, mp.nm), n = name(mp, f, t, n0), hp = ST(f, t, n).hp;
  return { id: G.nid++, s, f, t, n, x, y, hp, mh: hp, a: s === 'p' ? -Math.PI / 2 : Math.PI / 2, tx: x, ty: y, px: x, py: y, tg: 0, cd: 1, ag: false, ...o };
}

export function newGame(m, pf) {
  const mp = MAPS[m], ef = mp.s.find(s => s !== pf), no = flags(mp).map(() => 0);
  const G = { m, pf, ef, U: [], nid: 1, t: 0, cap: [...no], own: [...no], out: 0, wave: 0, wn: mp.wt, ai: 0, wr: [], zones: [], ab: { p: 15, e: 30 }, ur: { p: 0, e: 0 }, st: 'play',
    air: { p: { n: SQ(m, pf).n, cd: 10, pt: 0 }, e: { n: SQ(m, ef).n, cd: 40, pt: 0 }, q: [] } }; // n: kalan sorti, pt: av devriyesinin kalan süresi (pn: uçağı), q: yoldaki saldırılar
  const add = (s, f, L) => L.forEach(e => { const u = mk(G, s, f, e, { cd: Math.random() }); if (s === dug(mp)) u.hp = u.mh *= DEF.hp; G.U.push(u); });
  add('p', pf, [...mp.A, ...mp.xs?.[pf] || [], ...!mp.hold && F[pf].ex?.A || []]);
  add('e', ef, [...mp.D, ...mp.xd?.[pf] || [], ...!mp.hold && F[ef].ex?.D || []]);
  return G;
}

function nearestFoe(u, maxd, useMin) {
  const mn = ST(u.f, u.t, u.n).min;
  let best = null, bd = maxd;
  for (const v of S.G.U) {
    if (v.s === u.s) continue;
    const d = d2(u, v);
    if (useMin && mn && d < mn) continue;
    if (d < bd) { bd = d; best = v; }
  }
  return best;
}

export function cover(v) {
  const foot = !V[v.t];
  let c = 1;
  if (inForest(v.x, v.y)) c = foot ? .55 : .8;
  else if (inHouse(v.x, v.y)) c = .5;
  else if (inHedge(v.x, v.y)) c = foot ? .5 : .8;
  if (v.t === 'at') c *= .75;
  if (inSmoke(v)) c *= .35;
  return c;
}

const army = s => s === 'p' ? S.G.pf : S.G.ef;
const buff = (s, k) => S.G.ur[s] > 0 && F[army(s)].ab.k === k;

function hurt(v, dmg) {
  if (!V[v.t] && buff(v.s, 'urra')) dmg *= .6;
  v.hp -= dmg;
  if (v.s === 'e') v.ag = true;
}

/* efektler */
export function boom(x, y, n, c) {
  if (n > 12) S.fx.push({ k: 'gl', x, y, l: .3, m: .3, r: n * 1.5 }); // parlama
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = 20 + Math.random() * 60; S.fx.push({ k: 'p', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: .5, m: .5, c, r: 2 + Math.random() * 3 }); }
}
function puff(x, y, c, l) { S.fx.push({ k: 'sm', x: x + (Math.random() - .5) * 6, y, vx: 8 + Math.random() * 6, vy: -12 - Math.random() * 8, l, m: l, c, r: 3 + Math.random() * 2 }); }
const bomb = (x, y, delay, s, p) => ({ k: 'sh', x0: x, y0: y, x1: x, y1: y, t: -delay, d: .01, s, dmg: p.dmg, sp: p.sp, mt: p.r === 'cas' ? 'strafe' : 'bomb', nd: 1, big: p.r !== 'cas' });
const rnd = a => (Math.random() - .5) * a; // -a/2 ile a/2 arası

const SHOT = { inf: 'rifle', mg: 'mg', tank: 'gun', td: 'gun', at: 'gun', hvy: 'heavy' };

function fire(u, v) {
  const st = ST(u.f, u.t, u.n);
  u.cd = st.rof * (.85 + Math.random() * .3);
  u.a = Math.atan2(v.y - u.y, v.x - u.x);
  const gx = u.x + Math.cos(u.a) * st.gl, gy = u.y + Math.sin(u.a) * st.gl, ed = u.s === dug(S.MP) ? DEF.dmg : 1;
  S.fx.push({ k: 'mf', x: gx, y: gy, a: u.a, l: .09, m: .09, r: u.t === 'inf' || u.t === 'mg' ? 3 : u.t === 'art' ? 9 : 7 });
  if (u.t === 'art') {
    const rk = st.salvo > 1, sp = rk ? 70 : st.spr;
    for (let i = 0; i < st.salvo; i++) {
      snd(rk ? 'rocket' : 'how', gx, gy, i * .2);
      S.fx.push({ k: 'sh', x0: gx, y0: gy, x1: v.x + (Math.random() - .5) * sp, y1: v.y + (Math.random() - .5) * sp, t: -i * .2, d: .4 + d2(u, v) / (rk ? 420 : 500), s: u.s, dmg: st.dmg * ed, rk, sp: st.bl, big: st.bl > 50 });
    }
    if (!rk) boom(gx, gy, 4, '#cfc6b0');
  } else {
    snd(SHOT[u.t], gx, gy);
    const mvp = u.mv ? (F[u.f].mv?.[u.t] ?? (V[u.t] ? .6 : .8)) : 1;
    hurt(v, st.dmg * ed * mvp * M[u.t][v.t] * cover(v) * (.75 + Math.random() * .5));
    const light = u.t === 'inf' || u.t === 'mg';
    S.fx.push({ k: 'tr', x0: gx, y0: gy, x1: v.x + (Math.random() - .5) * 8, y1: v.y + (Math.random() - .5) * 8, l: .12, m: .12, c: light ? '#fff3b0' : '#ffd27a', w: light ? 1 : 2 });
    if (!light) boom(v.x, v.y, 5, '#ffb347');
  }
}

/* özel yetenekler */
const blocked = (x, y) => inMine(x, y) || S.MP.river?.deep && inRiver(x, y);
// Yetenek o noktada kullanılamazsa false döner, bekleme süresi başlamaz.
export function useAb(side, x, y) {
  const G = S.G, f = army(side), ab = F[f].ab, me = side === 'p', sq = ab.k === 'nade' ? squads(side, x, y) : [];
  if (ab.k === 'nade' && !sq.length) {
    if (me) toast('Yakında piyade mangası yok. Mangalarının önünde bir nokta seç.');
    return false;
  }
  G.ab[side] = ab.cd * (me ? 1 : 1.25);
  if (ab.k === 'urra') {
    G.ur[side] = 12; snd('urra');
    toast(me ? 'Urra! Piyade hücuma kalkıyor.' : 'Düşman piyadesi hücuma kalkıyor!');
  } else if (ab.k === 'gegen') {
    G.ur[side] = 15; snd('gegen');
    toast(me ? 'Karşı taarruz! Zırhlılar ileri atılıyor.' : 'Düşman karşı taarruza geçti!');
  } else if (ab.k === 'nade') {
    for (const u of sq) for (let i = 0; i < 3; i++) {
      snd('nade', u.x, u.y, i * .35);
      S.fx.push({ k: 'sh', x0: u.x, y0: u.y, x1: x + rnd(64), y1: y + rnd(64), t: -i * .35 - Math.random() * .3, d: .5 + d2(u, { x, y }) / 260, s: side, dmg: 24, sp: 28, sm: 1 });
    }
    toast(me ? `Bomba atarlar ateş ediyor: ${sq.length} manga.` : 'Düşman mangaları bomba atarla yükleniyor!');
  } else if (ab.k === 'smoke') {
    G.zones.push({ x, y, r: 75, l: 25 }); snd('smoke', x, y);
    toast(me ? 'Sis perdesi atıldı.' : 'Düşman sis perdesi attı.');
  } else { // tot: bütün mermiler aynı anda düşer
    snd('how', x, me ? H : 0); snd('rocket', x, y, .5);
    for (let i = 0; i < 11; i++) S.fx.push({ k: 'sh', x0: x + rnd(300), y0: me ? y + 420 : y - 420, x1: x + rnd(95), y1: y + rnd(95), t: 0, d: 1.7, s: side, dmg: 24, sp: 32, nc: 1 });
    toast(me ? 'Bütün bataryalar aynı anda ateşledi!' : 'Düşman topçusunun bütün mermileri aynı anda geliyor!');
  }
}
const squads = (side, x, y) => S.G.U.filter(u => u.s === side && u.t === 'inf' && d2(u, { x, y }) < 190); // bomba atar menzilindeki mangalar

/* hava kuvvetleri: sayılı sorti. Saldırı uçağı uyarıdan 4 saniye sonra gelir; av devriyesi 25 saniye boyunca gelen düşman uçağını önler. */
export function callAir(side, n, x, y) {
  const G = S.G, A = G.air[side], p = PLANES[n], me = side === 'p';
  if (A.n <= 0 || p.r !== 'ftr' && A.cd > 0) return false;
  A.n--;
  if (p.r === 'ftr') {
    A.pt = 25; A.pn = n; snd('plane', W / 2, H / 2);
    toast(me ? `${n} devriyede: 25 saniye boyunca düşman uçaklarını önler.` : `Düşman avcısı havalandı: ${n}`);
  } else {
    A.cd = 35; G.air.q.push({ s: side, n, x, y, t: 4 });
    if (!me) snd('alarm');
    toast(me ? `${n} yolda, 4 saniye sonra hedefte.` : `Hava saldırısı geliyor: ${n}! İşaretli yerden çekil.`);
  }
}

function strike(z) {
  const G = S.G, p = PLANES[z.n], me = z.s === 'p', foe = G.air[me ? 'e' : 'p'], dir = me ? -1 : 1, d = p.r === 'bmb' ? 2.6 : 1.9;
  const aa = G.U.filter(u => u.s !== z.s && d2(u, z) < ST(u.f, u.t, u.n).aa?.[1]);
  const met = foe.pt > 0 && Math.random() < (G.air[z.s].pt > 0 ? .4 : .8), shot = !met && aa.some(u => Math.random() < ST(u.f, u.t, u.n).aa[0]); // kendi avcın refakat ederse önlemek zorlaşır
  const dx = p.r === 'dive' ? 300 : 0, y0 = z.y - dir * 460, at = t => [z.x - dx + 2 * dx * t, y0 + dir * 920 * t]; // hedefin üstünden yolun yarısında geçer
  snd(p.snd || 'plane', z.x, z.y);
  const down = met || shot, path = (o, t1) => { const [x0, a] = at(0), [x1, b] = at(t1); S.fx.push({ k: 'pl', x0, y0: a, x1, y1: b, t: 0, d: d * t1, ...o }); };
  for (let i = 0; i < p.q; i++) path({ n: z.n, ox: i ? (i % 2 ? -46 : 46) : 0, oy: i * 18, dn: down && !i ? 1 : 0 }, down && !i ? .42 : 1);
  if (met) path({ n: foe.pn, t: -.25, gun: 1, ox: 8, oy: 0 }, 1);
  for (const u of aa) { u.a = Math.atan2(y0 - u.y, z.x - u.x); for (let i = 0; i < 4; i++) S.fx.push({ k: 'fl', x: z.x - dx * .5 + rnd(120), y: z.y - dir * (90 + i * 45) + rnd(40), l: 1.2 + i * .15, m: 1.1 }); snd('gun', u.x, u.y); snd('pop', z.x, z.y, .3); }
  if (met) return toast(me ? `Düşman avcıları saldırımızı önledi: ${z.n}` : `Avcılarımız saldırıyı önledi: ${z.n}`);
  if (shot) toast(me ? `Uçaksavar bir uçağımızı düşürdü: ${z.n}` : `Uçaksavarımız bir uçak düşürdü: ${z.n}`);
  for (let i = 0; i < p.n; i++) {
    if (shot && p.n > 1 && i % 2) continue; // düşen uçağın bombaları
    const o = p.n > 1 ? (i / (p.n - 1) - .5) * p.l : 0;
    S.fx.push(bomb(z.x + rnd(p.w), z.y + dir * o + rnd(p.w / 3), d * (.5 + o / 920), z.s, shot && p.n === 1 ? { ...p, dmg: p.dmg / 2 } : p));
  }
}

// hedefin yarıçap içindeki oyuncu birliklerine vereceği toplam hasar oranı (topçu ve uçak kalabalığı arar)
const crowd = (v, P, r, m, dmg) => P.reduce((a, p) => d2(p, v) < r ? a + Math.min(1, dmg * m[p.t] * cover(p) / p.hp) : a, 0);
const best = (L, f) => L.reduce((b, v) => { const q = f(v); return q > b[1] ? [v, q] : b; }, [null, -Infinity])[0];

function aiAb(P, E) {
  const ab = F[S.G.ef].ab, near = P.filter(p => E.some(e => d2(e, p) < 230));
  if (!near.length) return;
  if (ab.k === 'urra' || ab.k === 'gegen') useAb('e');
  else if (ab.k === 'smoke') { const e = best(E.filter(e => P.some(p => d2(e, p) < RNG(p))), e => E.filter(v => d2(e, v) < 75).length); if (e) useAb('e', e.x, e.y); }
  else { const L = ab.k === 'nade' ? near.filter(v => squads('e', v.x, v.y).length > 1) : near, t = best(L, v => crowd(v, P, 45, M.art, 50)); if (t) useAb('e', t.x, t.y); }
}

// Düşman havacılığı: oyuncunun uçağı yoldaysa yarı olasılıkla avcı kaldırır, temas varsa en kalabalık yere saldırır.
function aiAir(P, E) {
  const G = S.G, A = G.air.e, L = SQ(G.m, G.ef).l, ftr = L.find(n => PLANES[n].r === 'ftr'), hits = L.filter(n => n !== ftr), z = G.air.q.find(z => z.s === 'p' && !z.seen);
  if (z) { z.seen = 1; if (ftr && A.pt <= 0 && Math.random() < .5) return callAir('e', ftr); }
  if (A.cd > 0 || !hits.length) return;
  const n = hits[Math.random() * hits.length | 0], p = PLANES[n];
  const t = best(P.filter(p => E.some(e => d2(e, p) < 230)), v => crowd(v, P, Math.max(p.sp, 50), M[p.r === 'cas' ? 'strafe' : 'bomb'], p.dmg));
  if (t) callAir('e', n, t.x, t.y);
}

// Düşman yapay zekâsı: hedefleri ve yürüyüşü belirler; atış ve hareket update içinde, oyuncununkiyle aynı yoldan işler.
function think() {
  const G = S.G, MP = S.MP, fl = MP.flag, P = G.U.filter(u => u.s === 'p'), E = G.U.filter(u => u.s === 'e');
  if (!P.length) return;
  if (G.ab.e <= 0) aiAb(P, E);
  if (G.air.e.n > 0) aiAir(P, E);
  const raider = best(P.filter(p => flagD(p, MP) < 120), p => -flagD(p, MP)); // bayrağa giren birlik: herkes ona yüklenir
  const all = MP.hold || G.wave >= waves(G) && G.t > G.wn; // takviyeler bitti ya da oyuncu savunuyor: genel taarruz
  for (const u of E) {
    const st = ST(u.f, u.t, u.n), rg = RNG(u), foe = nearestFoe(u, all ? 2000 : 340), d = foe ? d2(u, foe) : Infinity;
    if (d < 220 || raider || all) u.ag = true;
    if (!u.ag) continue;
    if (d < 240) for (const v of E) if (d2(u, v) < 150) v.ag = true; // çatışan birlik komşularını uyarır
    const t = best(P.filter(p => { const q = d2(u, p); return q <= rg && !(q < st.min); }),
      v => u.t === 'art' ? crowd(v, P, st.bl || 30, M.art, st.dmg) : Math.min(1, st.dmg * M[u.t][v.t] * cover(v) / v.hp) - d2(u, v) / 1e4);
    u.tg = t ? t.id : 0;
    if (t || st.aa) continue; // uçaksavar yerinden ayrılmaz, yanındakileri korur
    // oyuncu savunurken kimi bayrağa, kimi yakınındaki birliğe yürür
    const c = MP.hold ? (u.id % 2 && d < 260 ? foe : fl) : u.t === 'art' ? null : raider || foe;
    [u.tx, u.ty] = route(u, c || { x: u.px, y: u.py }); // temas yoksa mevziye döner
  }
}

// Yol mayına ya da derin suya giriyorsa en yakın geçide ya da köprüye yana kayar, sonra düz geçer.
function route(u, c) {
  const D = d2(u, c), s = c.y < u.y ? -1 : 1, K = [15, 30, 45, 60, 75, 90];
  if (!K.some(k => k < D && blocked(u.x + (c.x - u.x) / D * k, u.y + (c.y - u.y) / D * k))) return [c.x, c.y];
  for (let i = 0; i < 240; i++) {
    const x = u.x + (i % 2 ? -5 : 5) * Math.ceil(i / 2);
    if (x > 8 && x < W - 8 && !K.some(k => blocked(x, u.y + s * k))) return Math.abs(x - u.x) > 6 ? [x, u.y] : [x, u.y + s * 40];
  }
  return [u.x, u.y];
}

const waves = G => MAPS[G.m].waves?.length ?? Math.min(3, MAPS[G.m].z[G.pf]); // takviye sayısı: yazılmadıysa cephenin zorluğu kadar

// Konvoy kendiliğinden hedefe gider, yakınında düşman varken bekler.
function convoy() {
  for (const u of S.G.U) if (u.t === 'trk') {
    const c = S.G.U.some(e => e.s === 'e' && d2(u, e) < 150) ? u : S.MP.flag;
    u.tx = c.x; u.ty = c.y;
  }
}

/* ana güncelleme */
export function update(dt) {
  const G = S.G, MP = S.MP;
  if (G.ab.p > 0 && G.ab.p <= dt) snd('ready');
  G.t += dt; G.ab.p -= dt; G.ab.e -= dt; G.ur.p -= dt; G.ur.e -= dt;
  if ((G.ai -= dt) <= 0) { G.ai = .4; think(); if (MP.exit?.trk) convoy(); }
  for (const s of ['p', 'e']) { G.air[s].cd -= dt; G.air[s].pt -= dt; }
  for (const z of G.air.q) if ((z.t -= dt) <= 0) strike(z);
  G.air.q = G.air.q.filter(z => z.t > 0);
  for (const z of G.zones) z.l -= dt;
  G.zones = G.zones.filter(z => z.l > 0);

  // takviye dalgası: süresi dolunca ya da oyuncu bayrağa yaklaşınca gelir
  if (G.wave < waves(G) && (G.t > G.wn || !G.wave && !MP.hold && G.U.some(u => u.s === 'p' && flagD(u, MP) < 170))) {
    const L = MP.waves?.[G.wave] || MP.wave, [, x0, y0] = L[0];
    G.wave++; G.wn = G.t + (MP.wi || 30); snd('alarm');
    L.forEach(([t, x, y, n], i) => G.U.push(mk(G, 'e', G.ef, [t, x, y ?? -20 - i * 10, n],
      { a: y > H / 2 ? -Math.PI / 2 : Math.PI / 2, ty: y ?? 140, px: MP.flag.x + (i % 3 - 1) * 30, py: MP.flag.y + 20, ag: true, wv: 1 })));
    toast(y0 ? `Düşman ${x0 < 50 || x0 > W - 50 ? 'yandan' : 'arkadan'} saldırıyor!` : MP.hold ? 'Düşman yeni bir dalgayla saldırıyor!' : F[G.ef].n + ' takviyesi kuzeyden geliyor!');
  }

  // oyuncunun ikinci kademesi
  const ex = F[G.pf].ex;
  if (ex?.W && !G.w2 && G.t > ex.WT) {
    G.w2 = 1; snd('urra');
    ex.W.forEach(([t, x]) => G.U.push(mk(G, 'p', G.pf, [t, x, H - 10], { ty: H - 50 })));
    toast('İkinci kademe geldi! Taze birlikler güneyde.');
  }

  for (const u of G.U) {
    const st = ST(u.f, u.t, u.n), rg = RNG(u), foot = !V[u.t];
    u.cd -= dt * (u.t !== 'art' && buff(u.s, 'gegen') ? 1.6 : 1);
    let tg = u.tg ? byId(u.tg) : null;
    if (u.tg && !tg) u.tg = 0;

    if (tg) { const d = d2(u, tg); if (d > rg * .95 && st.spd) { u.tx = tg.x; u.ty = tg.y; } else if (d <= rg) { u.tx = u.x; u.ty = u.y; } }

    // hareket
    const dx = u.tx - u.x, dy = u.ty - u.y, dist = Math.hypot(dx, dy);
    u.mv = dist > 2 && st.spd > 0;
    if (u.mv) {
      let m = MP.slow || 1;
      if (inForest(u.x, u.y)) m *= foot ? .8 : .5;
      if (inHedge(u.x, u.y)) m *= foot ? .65 : .3;
      if (!foot && inHouse(u.x, u.y)) m *= .4;
      if (inRiver(u.x, u.y)) m *= MP.river.deep ? (foot ? .3 : .08) : (foot ? .5 : .3);
      if (foot && buff(u.s, 'urra')) m *= 1.6;
      if ((u.t === 'tank' || u.t === 'hvy' || u.t === 'td') && buff(u.s, 'gegen')) m *= 1.5;
      const s = Math.min(dist, st.spd * m * dt);
      u.x += dx / dist * s; u.y += dy / dist * s;
      const ta = Math.atan2(dy, dx), da = ((ta - u.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      u.a += da * Math.min(1, dt * 6);
      if (!foot) {
        u.tr = (u.tr || 0) + s;
        if (u.tr > 5) {
          u.tr = 0; dg.save(); dg.translate(u.x, u.y); dg.rotate(u.a);
          dg.fillStyle = MP.slow ? 'rgba(120,120,115,.2)' : 'rgba(60,48,30,.16)';
          dg.fillRect(-2, -10, 4, 3); dg.fillRect(-2, 7, 4, 3); dg.restore();
        }
      }
    }
    if (inMine(u.x, u.y)) {
      u.hp -= (foot ? 4 : 12) * dt;
      if (Math.random() < dt * 1.2) { boom(u.x, u.y, 8, '#ff9a3c'); snd('pop', u.x, u.y); stamp(u.x, u.y, 6, 'rgba(40,30,20,.35)'); }
    }

    // atış
    if (u.cd <= 0 && !(u.mv && (u.t === 'art' || st.aa))) {
      const v = tg && d2(u, tg) <= rg && !(st.min && d2(u, tg) < st.min) ? tg : nearestFoe(u, rg, true);
      if (v) fire(u, v);
    }
  }

  // aynı taraftaki birlikler üst üste binmesin
  for (let i = 0; i < G.U.length; i++) for (let j = i + 1; j < G.U.length; j++) {
    const a = G.U[i], b = G.U[j];
    if (a.s !== b.s) continue;
    const d = d2(a, b), r = (T[a.t].r + T[b.t].r) * .8;
    if (d < r && d > 0) {
      const p = (r - d) / 2, ux = (a.x - b.x) / d, uy = (a.y - b.y) / d, ta = a.t === 'trk', tb = b.t === 'trk'; // konvoya yol verilir
      if (T[a.t].spd && (!ta || tb)) { a.x += ux * p; a.y += uy * p; }
      if (T[b.t].spd && (!tb || ta)) { b.x -= ux * p; b.y -= uy * p; }
    }
  }
  for (const u of G.U) { u.x = Math.max(8, Math.min(W - 8, u.x)); if (!u.wv || u.y > 0) u.y = Math.max(8, Math.min(H - 8, u.y)); }

  // mermi, uçak ve parçacıklar
  for (const f of S.fx) {
    if (f.k === 'sh') {
      f.t += dt;
      if (f.t >= f.d && !f.done) {
        f.done = 1; snd(f.big ? 'bomb' : f.rk || f.sm ? 'pop' : 'hit', f.x1, f.y1);
        const sp = f.sp || (f.rk ? 24 : 30), mt = M[f.mt || 'art'];
        boom(f.x1, f.y1, f.big ? 26 : f.rk || f.sm ? 8 : 14, '#ff9a3c'); boom(f.x1, f.y1, f.big ? 14 : 8, '#5a5248'); puff(f.x1, f.y1, '#6b655c', f.big ? 2.4 : 1.4);
        for (const v of G.U) if (v.s !== f.s) { const d = Math.hypot(v.x - f.x1, v.y - f.y1); if (d < sp) hurt(v, f.dmg * (1 - d / sp * .6) * mt[v.t] * (f.nc ? 1 : cover(v))); }
        stamp(f.x1, f.y1, f.big ? 12 : 7, 'rgba(50,42,32,.35)'); stamp(f.x1, f.y1, f.big ? 6 : 3.5, 'rgba(30,25,20,.45)');
      }
    } else if (f.k === 'pl') {
      f.t += dt;
      if (f.dn) { const q = f.t / f.d, x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q; if (Math.random() < dt * 40) puff(x, y, '#3a3630', 1.8); if (q >= 1) { boom(x, y, 24, '#ff7b2e'); stamp(x, y, 13, 'rgba(30,25,18,.4)'); snd('wreck', x, y); } }
    }
    else {
      f.l -= dt;
      if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .92; f.vy *= .92; }
      else if (f.k === 'sm') { f.x += f.vx * dt; f.y += f.vy * dt; }
    }
  }
  S.fx = S.fx.filter(f => f.k === 'sh' ? !f.done : f.k === 'pl' ? f.t < f.d : f.l > 0);
  for (const w of G.wr) if (w.sm > 0) { w.sm -= dt; if (Math.random() < dt * 5) puff(w.x, w.y - 4, w.sm > 21 ? '#e8762c' : '#4e4a44', 2.6); }

  // kayıplar
  for (const u of G.U) if (u.hp <= 0) {
    S.sel.delete(u.id);
    if (!V[u.t]) { boom(u.x, u.y, 6, '#c9b48a'); [[-4, -5], [-4, 5], [4, 0]].forEach(([x, y]) => stamp(u.x + x, u.y + y, 2.5, 'rgba(40,32,24,.4)')); }
    else { snd('wreck', u.x, u.y); boom(u.x, u.y, 22, '#ff7b2e'); stamp(u.x, u.y, 15, 'rgba(30,25,18,.35)'); G.wr.push({ x: u.x, y: u.y, a: u.a, n: u.n, sm: 25 }); }
  }
  G.U = G.U.filter(u => u.hp > 0);
  if (G.wr.length > 40) G.wr.splice(0, G.wr.length - 40);

  // çıkış noktasına ulaşanlar: kuşatmadan çıkan birlikler ya da konvoy kamyonları
  const X = MP.exit, goes = u => u.s === 'p' && (u.t === 'trk') === !!X.trk;
  if (X) G.U = G.U.filter(u => {
    if (!goes(u) || d2(u, MP.flag) > 45) return true;
    S.sel.delete(u.id); G.out++; toast(`${X.trk ? 'Hedefe ulaşan kamyon' : 'Kuşatmadan çıkan birlik'}: ${G.out}/${X.n}`);
  });

  // ele geçirme: cap saldıranın payı; 1 olunca bayrak onundur, yarının altına inince geri gider
  const at = MP.hold ? 'e' : 'p';
  if (!X) flags(MP).forEach((f, i) => {
    const a = G.U.some(u => u.s === at && d2(u, f) < 45), b = G.U.some(u => u.s !== at && d2(u, f) < 90);
    if (a && !b) G.cap[i] = Math.min(1, G.cap[i] + dt / 20);
    else if (b && !a) G.cap[i] = Math.max(0, G.cap[i] - dt / 8);
    if (G.cap[i] >= 1) G.own[i] = 1; else if (G.cap[i] < .5) G.own[i] = 0;
  });

  // oyun sonu
  const P = G.U.some(u => u.s === 'p' && u.t !== 'trk'), E = G.U.some(u => u.s === 'e');
  const won = X ? G.out >= X.n : MP.hold ? G.t >= MP.hold && !G.own[0] : G.own.every(Boolean);
  if (won || (!E && G.wave >= waves(G))) finish(true);
  else if (!P || G.t >= MP.lim || MP.hold && G.own[0] || X && G.out + G.U.filter(goes).length < X.n) finish(false);
}

function finish(win) { S.G.st = 'end'; S.G.win = win; S.paused = true; S.aim = false; snd(win ? 'win' : 'lose'); }
