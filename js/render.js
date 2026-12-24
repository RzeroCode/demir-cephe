// Çizim: kamera, birlik sprite'ları, efektler, uçaklar ve bayrak.
import { S } from './state.js';
import { W, H, V, ST } from './units.js';
import { F } from './factions.js';
import { LOOK, WING } from './looks.js';
import { PLANES } from './air.js';
import { dc, tone } from './terrain.js';
import { flags } from './maps.js';

export const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
let dpr = 1, cw = 1, ch = 1;

// Harita ekranı doldurur, taşan yanı kaydırılarak görülür; geniş ekranda genişliğe göre en çok 1,2 kat büyür.
export function resize() {
  dpr = devicePixelRatio || 1; cw = cv.clientWidth || 1; ch = cv.clientHeight || 1;
  const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  S.cam.z = Math.max(.6, ch / H, Math.min(1.2, cw / W));
  panCam(0, 0);
}
new ResizeObserver(resize).observe(cv);

export const PAD = 64;
/* kamera: px, py ve dx, dy tuvale göre CSS pikseli */
export const toMap = (px, py) => [S.cam.x + (px - cw / 2) / S.cam.z, S.cam.y + (py - ch / 2) / S.cam.z];
const clamp = (v, half, max) => half * 2 >= max ? max / 2 : Math.max(half, Math.min(max - half, v));
// pad: haritanın güneyinde açılabilen boşluk; alttaki düğmelerin örttüğü birlikler böyle ortaya çıkar
export function panCam(dx, dy, pad = 0) {
  const c = S.cam;
  c.x = clamp(c.x - dx / c.z, cw / 2 / c.z, W); c.y = clamp(c.y - dy / c.z, ch / 2 / c.z, H + pad / c.z);
}
export function zoomCam(k, px, py) {
  const c = S.cam, [x, y] = toMap(px, py);
  c.z = Math.max(Math.min(cw / W, ch / H), Math.min(2.5, c.z * k));
  c.x = x - (px - cw / 2) / c.z; c.y = y - (py - ch / 2) / c.z;
  panCam(0, 0, PAD);
}

/* amblemler ve sprite'lar */
export function emblem(e, s) {
  ctx.save(); ctx.scale(s, s);
  if (e === 'cross') {
    ctx.fillStyle = '#f2efe4'; ctx.fillRect(-3.4, -1.4, 6.8, 2.8); ctx.fillRect(-1.4, -3.4, 2.8, 6.8);
    ctx.fillStyle = '#151515'; ctx.fillRect(-2.6, -.7, 5.2, 1.4); ctx.fillRect(-.7, -2.6, 1.4, 5.2);
  } else if (e === 'tri') {
    ['#3f7d3c', '#f2efe4', '#b8322c'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-3.3 + i * 2.2, -2.2, 2.2, 4.4); });
  } else if (e === 'disc') {
    ctx.fillStyle = '#f2efe4'; ctx.fillRect(-3.6, -2.5, 7.2, 5); ctx.fillStyle = '#b8221f'; ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, 7); ctx.fill();
  } else if (e === 'roundel') {
    [['#1f3f8a', 3.3], ['#f2efe4', 2.2], ['#c8282c', 1.1]].forEach(([c, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); });
  } else {
    ctx.fillStyle = e === 'red' ? '#d8322a' : '#f2efe4'; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.3 : 3.3, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.fill();
  }
  ctx.restore();
}

// Yarısı verilen şeklin öbür yarısını aynalayıp yolunu çizer.
function half(p) {
  ctx.beginPath(); p.forEach(([x, y]) => ctx.lineTo(x, y)); [...p].reverse().forEach(([x, y]) => ctx.lineTo(x, -y)); ctx.closePath();
}
const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const disc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const oval = (x, y, a, b, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); };
const ring = (x, y, r, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
// Enine ışık: ortası açık, kenarları koyu; araç dönünce de doğru görünür. w: yarım en
function sheen(w, c, k = .1) {
  const g = ctx.createLinearGradient(0, -w, 0, w);
  [[0, -k * 1.6], [.28, k], [.5, k * .35], [.72, k], [1, -k * 1.6]].forEach(([p, t]) => g.addColorStop(p, tone(c, t)));
  return g;
}
// Üstteki parçanın alttakine düşen gölgesi; b: yayılma, 0 kapatır
let flat = false; // doğrudan çizimde bulanık gölge yok, telefonda yavaş
const drop = b => { if (flat) return; ctx.shadowColor = b ? 'rgba(0,0,0,.65)' : 'transparent'; ctx.shadowBlur = b * ctx.getTransform().a; };

function barrel(x, gl, L, c) {
  const w = L.gw / 2;
  ctx.fillStyle = sheen(w, tone(c, -.2), .3); ctx.strokeStyle = tone(c, -.72); ctx.lineWidth = .7;
  for (const y of L.nb || [0]) {
    ctx.save(); ctx.translate(0, y); ctx.beginPath(); ctx.rect(x, -w, gl - x, 2 * w); if (L.mb) ctx.rect(gl - 3, -w - 1, 3, 2 * w + 2); ctx.stroke(); ctx.fill(); ctx.restore();
  }
}

function tank(f, L, gl) {
  const [c, d] = f.c, [l, w, tw] = L.trk, hw = L.hull[0][1], edge = tone(d, -.3);
  const spots = (L.camo ? [[-.75, hw], [-.2, hw], [.35, hw]] : []);
  for (const y of [-w, w - tw]) { // palet baklaları
    box(-l, y, 2 * l, tw, '#181612');
    for (let x = .5 - l; x < l - .8; x += 1.9) box(x, y + .4, 1.1, tw - .8, '#514b40');
    box(-l, y + tw * .4, 2 * l, .8, 'rgba(0,0,0,.4)');
  }
  ctx.lineWidth = .8; ctx.strokeStyle = edge;
  if (L.sk) for (const y of [-w - 1, w - 1.2]) { box(1 - l, y, 2 * l - 5, 2.2, tone(c, -.08)); box(1 - l, y, 2 * l - 5, .7, tone(c, .3)); for (let x = 5 - l; x < l - 5; x += 4.6) box(x, y, .5, 2.2, edge); }
  drop(1.2); half(L.hull); ctx.fillStyle = sheen(hw, c); ctx.fill(); drop(0); ctx.stroke();
  for (const [x, y, a, b] of L.add || []) for (const q of [y, -y - b]) { box(x, q, a, b, tone(c, -.1)); ctx.strokeRect(x, q, a, b); }
  if (L.camo) { ctx.save(); half(L.hull); ctx.clip(); for (const [x, h] of spots) { ctx.fillStyle = L.camo; ctx.beginPath(); ctx.ellipse(x * l, 0, 2.2, h + 1, .5, 0, 7); ctx.fill(); } ctx.restore(); }
  for (let x = 1.3 - l; x < 5.2 - l; x += 1.3) box(x, -hw * .6, .6, hw * 1.2, 'rgba(0,0,0,.34)'); // motor ızgarası
  for (const q of [-1, 1]) disc(l - 2.6, q * (hw - 1.6), .6, '#d9cda2'); // farlar
  drop(1.6); barrel(2, gl, L, c);
  if (L.tsk) { ctx.strokeStyle = tone(c, -.05); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-1, 0, 7.4, .9, Math.PI * 2 - .9); ctx.stroke(); }
  half(L.tur); ctx.fillStyle = L.open ? '#17150f' : sheen(L.tur.reduce((a, p) => Math.max(a, p[1]), 0), tone(c, .07), .17); ctx.fill(); drop(0);
  if (L.open) { ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = tone(c, .1); ctx.lineWidth = 1.9; ctx.stroke(); }
  else {
    if (L.camo) { ctx.save(); ctx.clip(); ctx.fillStyle = L.camo; ctx.beginPath(); ctx.ellipse(1.5, 0, 1.7, 7, .5, 0, 7); ctx.fill(); ctx.restore(); half(L.tur); }
    ctx.strokeStyle = edge; ctx.lineWidth = .9; ctx.stroke();
  }
  for (const [x, y, r] of L.cup || []) { disc(x, y, r, edge); disc(x, y, r - .6, tone(c, .16)); box(x - r * .5, y - .25, r, .5, 'rgba(0,0,0,.4)'); }
  if (f.em) { ctx.translate(L.em[0], 0); emblem(f.em, L.em[1]); }
}

// w: tüfeğin boyu
function soldier(x, y, c, d, w = 0) {
  const u = tone(d, .16);
  oval(x - .4, y, 2.9, 4.3, 'rgba(0,0,0,.42)'); oval(x - .4, y, 2.3, 3.8, u); oval(x - .1, y, 1.2, 3.1, tone(u, .16));
  box(x - 3.2, y - 1.4, 1.7, 2.8, tone(d, -.25));
  if (w) { box(x, y + 1.2, w, 1, '#1d1814'); box(x, y + 1.2, w * .5, 1.2, '#6d4a2a'); }
  disc(x, y, 2.5, tone(c, -.55)); disc(x, y, 2.1, c); disc(x, y, 1.1, tone(c, .24));
}

// Tanksavar topu, obüs ve uçaksavar; yanında iki kişilik mürettebat
function gun(f, L, gl) {
  const [c, d] = f.c, leg = tone(d, .1), edge = tone(d, -.35);
  if (L.base) { // ahşap tabana oturan dev havan; mermisi borunun üstüne geçer
    drop(1.2); box(-11, -9, 16, 18, '#80643f'); drop(0); ctx.strokeStyle = edge; ctx.lineWidth = .9; ctx.strokeRect(-11, -9, 16, 18);
    for (let y = -6; y < 9; y += 3) box(-11, y, 16, .6, 'rgba(0,0,0,.35)');
    drop(1.6); ctx.fillStyle = sheen(5, c, .22); half([[-7, 2.5], [-5, 5], [4, 5], [gl, 1]]); ctx.fill(); drop(0); ctx.stroke();
    soldier(-12, -12, c, d); soldier(-12, 12, c, d);
    return;
  }
  if (f.em) { soldier(-9.5, -7.8, c, d); soldier(-9.5, 7.8, c, d); }
  ctx.strokeStyle = leg; ctx.lineWidth = 2;
  if (L.ring) { ring(-1, 0, 10, edge, 2.4); ring(-1, 0, 10, tone(c, -.1), 1.1); ctx.strokeStyle = leg; ctx.lineWidth = 2; }
  if (L.cross) { for (const [k, e] of [[edge, .5], [leg, 0]]) { box(-14 - e, -1.5 - e, 26 + 2 * e, 3 + 2 * e, k); box(-2.5 - e, -12 - e, 3 + 2 * e, 24 + 2 * e, k); } disc(-1, 0, 5.8, edge); disc(-1, 0, 5, tone(c, -.15)); }
  else {
    ctx.beginPath(); if (L.box) ctx.rect(-13, -2, 11, 4); else { ctx.moveTo(-2, 0); ctx.lineTo(-14, -6); ctx.moveTo(-2, 0); ctx.lineTo(-14, 6); } ctx.stroke();
    for (const y of [-9, 6]) { box(-4.4, y, 6.8, 3, '#181612'); box(-3.6, y + .7, 5.2, 1.6, '#4d473c'); } // tekerlekler
  }
  drop(1); box(-5, -2.8, 9, 5.6, tone(c, -.12)); barrel(0, gl, L, c);
  half(L.shd); ctx.fillStyle = tone(c, .08); ctx.fill(); drop(0); ctx.strokeStyle = edge; ctx.lineWidth = .9; ctx.stroke();
}

// Katyuşa ya da brandalı konvoy kamyonu (load: branda rengi)
function truck(f, L) {
  const [c, d] = f.c, edge = tone(d, -.3), b = L.load || tone(d, .12);
  for (const x of [-12, -7.4, 5]) for (const y of [-7.2, 4.6]) box(x, y, 4, 2.6, '#181612');
  drop(1.2); ctx.fillStyle = sheen(5, c); ctx.fillRect(3.4, -5, 10, 10); box(-13, -6, 16, 12, b); drop(0);
  ctx.strokeStyle = edge; ctx.lineWidth = .8; ctx.strokeRect(3.4, -5, 10, 10); ctx.strokeRect(-13, -6, 16, 12);
  box(8.6, -4.2, 1.8, 8.4, '#26333c'); box(8.8, -3.8, .6, 7.6, '#7f98a6'); // ön cam
  if (L.load) { ctx.fillStyle = sheen(6, b, .2); ctx.fillRect(-12.6, -5.6, 15.2, 11.2); for (const x of [-9, -5, -1]) box(x, -6, .8, 12, 'rgba(0,0,0,.3)'); }
  else for (const y of [-4.6, -2.3, 0, 2.3, 4.6]) { box(-12.4, y - .6, 15.4, 1.2, tone(c, .12)); box(1, y - .5, 2.4, 1, '#c9c2ad'); } // raylar ve roketler
}

// Birliği (0, 0) noktasına, sağa bakar biçimde çizer.
function paint(f, t, L, gl) {
  const [c, d] = f.c;
  if (L?.trk) tank(f, L, gl);
  else if (L?.truck) truck(f, L);
  else if (t === 'inf') [[-4, -5], [-4, 5], [4, 0]].forEach(([x, y]) => { soldier(x, y, L?.h || c, L?.b || d, 6.5); if (L?.mk) box(x - 2, y - .9, 1.8, 1.8, L.mk); });
  else if (t === 'mg' && !L.shd) {
    ctx.strokeStyle = tone(d, -.3); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-1, -4); ctx.moveTo(3, 0); ctx.lineTo(-1, 4); ctx.stroke();
    if (L.whl) for (const y of [-6.5, 4.5]) box(0, y, 5, 2, '#1c1914');
    barrel(0, gl, L, tone(d, .25)); box(1, -2.2, 4, 4.4, tone(d, .12));
    if (L.whl) box(5, -4.5, 1.8, 9, tone(c, .1));
    soldier(-5, -5, c, d); soldier(-5, 5, c, d);
  } else gun(f, L, gl);
}

const BURNT = { c: ['#4d443a', '#241e18'] };
// Birliği (0, 0)'a çizer. v: '' kendisi, 's' gölgesi, 'w' yanmış enkazı
function model(u, v) {
  if (v === 'w') { paint(BURNT, 'art', { ...LOOK[u.n], camo: 0, load: 0 }, 14); ctx.globalCompositeOperation = 'source-atop'; disc(-3, 1, 9, 'rgba(10,8,6,.5)'); disc(5, -3, 5, 'rgba(120,62,30,.3)'); return; }
  ctx.save(); paint(F[u.f], u.t, LOOK[u.n], ST(u.f, u.t, u.n).gl); ctx.restore();
  if (v === 's') { ctx.globalCompositeOperation = 'source-atop'; box(-CX, -CY, CW, CH, '#12100a'); }
}

/* resim levhası: bütün birlik ve duman resimleri tek tuvalde durur. Telefonlar tuval belleğini sınırlar;
   model başına ayrı tuval açılınca sonrakiler boş kalıyor, birlikler görünmüyordu. */
const CX = 20, CY = 18, CW = 57, CH = 36, SIDE = 2048; // hücre: birliğin merkezi (CX, CY), boyu CW × CH harita birimi
const sheet = document.createElement('canvas'); sheet.width = sheet.height = SIDE;
const sg = sheet.getContext('2d');
let cells = {}, px = 0, py = 0, rowH = 0, sq = 0, plain = false, battle = null; // plain: levha boş çıktı, birlikler doğrudan çizilir
function wipe() { cells = {}; px = py = rowH = 0; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, SIDE, SIDE); }
function cell(k, w, h, f) {
  if (cells[k]) return cells[k];
  if (px + w > SIDE) { px = 0; py += rowH + 2; rowH = 0; }
  if (py + h > SIDE) wipe();
  const c = cells[k] = [px, py, w, h], g = ctx;
  px += w + 2; rowH = Math.max(rowH, h);
  ctx = sg; ctx.save(); ctx.setTransform(1, 0, 0, 1, c[0], c[1]); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); f(); ctx.restore(); ctx = g;
  return c;
}
const key = (u, v) => [u.f, u.t, u.n, v].join('|');
// Karede gereken resimleri çizimden önce hazırlar; yakınlık ya da savaş değişince levha baştan kurulur.
function prepare() {
  const G = S.G, q = Math.max(2, Math.min(5, Math.ceil(dpr * S.cam.z))), fresh = [];
  if (q !== sq || G.nid && battle !== G.m + G.pf) { sq = q; battle = G.m + G.pf; plain = false; wipe(); }
  if (plain) return;
  const need = (u, v) => { const k = key(u, v); if (!cells[k]) fresh.push(cell(k, Math.ceil(CW * q), Math.ceil(CH * q), () => { ctx.scale(q, q); ctx.translate(CX, CY); model(u, v); })); };
  GLOWS.forEach(glow);
  for (const u of G.U) { need(u, 's'); need(u, ''); }
  for (const w of G.wr) need({ n: w.n }, 'w');
  // her modelin (4, 0) noktası doludur; saydamsa tuval bellek yüzünden boş kalmıştır
  if (fresh.length) plain = fresh.some(([x, y]) => !sg.getImageData(x + Math.round((CX + 4) * q), y + Math.round(CY * q), 1, 1).data[3]);
}
function put(u, v, x, y, a, z) {
  const c = !plain && cells[key(u, v)];
  if (!c && v === 's') return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(z, z);
  if (c) ctx.drawImage(sheet, ...c, -CX, -CY, c[2] / sq, c[3] / sq);
  else { flat = true; paint(v ? BURNT : F[u.f], v ? 'art' : u.t, LOOK[u.n], v ? 14 : ST(u.f, u.t, u.n).gl); flat = false; }
  ctx.restore();
}
document.addEventListener('visibilitychange', () => { sq = 0; }); // arka planda tuval içeriği silinebilir: dönüşte yeniden kur

// Birliğin altındaki halka: düşman kırmızı, seçili birlik sarı, özel güçle hızlanan kesik çizgili.
function base(u, z) {
  const r = ST(u.f, u.t, u.n).r * z;
  if (S.sel.has(u.id)) { disc(u.x, u.y, r + 4, 'rgba(255,232,150,.24)'); ring(u.x, u.y, r + 4, 'rgba(24,20,8,.6)', 3.8); ring(u.x, u.y, r + 4, '#ffe9a0', 2); }
  else if (u.s === 'e') { disc(u.x, u.y, r + 2, 'rgba(206,46,26,.2)'); ring(u.x, u.y, r + 2, 'rgba(236,78,48,.85)', 1.5); }
  if (S.G.ur[u.s] > 0 && (F[u.s === 'p' ? S.G.pf : S.G.ef].ab.k === 'urra' ? !V[u.t] : u.t !== 'art')) { ctx.setLineDash([4, 3]); ctx.lineDashOffset = S.G.t * -14; ring(u.x, u.y, r + 7, '#ffc83d', 1.8); ctx.setLineDash([]); }
}
function health(u, z) {
  const st = ST(u.f, u.t, u.n), p = u.hp / (u.mh || st.hp), w = 22 * z, h = 3.2 * z, x = u.x - w / 2, y = u.y - (st.r + 9) * z;
  if (p >= 1 && !S.sel.has(u.id)) return;
  box(x - 1, y - 1, w + 2, h + 2, 'rgba(14,12,8,.8)');
  box(x, y, w * Math.min(1, p), h, u.s === 'e' ? '#ee5a38' : p > .4 ? '#a5dc6c' : '#f0bd3c');
}

export function badge(c, e) { // ordu amblemi
  const g = ctx; ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2); emblem(e, c.height / 8);
  ctx = g;
}

// Birliği oyundaki çizimiyle verilen tuvale çizer (menü ve ansiklopedi).
export function portrait(c, f, t, n) {
  const g = ctx, q = c.width / 64, u = { f, t, n }, w = c.width, h = c.height; ctx = c.getContext('2d');
  ctx.save(); ctx.scale(q, q); ctx.translate(28.5, 23.5); model(u, 's'); ctx.restore();
  ctx.globalCompositeOperation = 'destination-in'; box(0, 0, w, h, 'rgba(0,0,0,.36)'); ctx.globalCompositeOperation = 'source-over';
  ctx.scale(q, q); ctx.translate(26, 20); model(u, '');
  ctx = g;
}

// Uçak: WING'deki görünüşüyle, sh verilirse yere düşen gölgesi.
function plane(n, x, y, a, sh, z = 1) {
  const L = WING[n], { s, r, t, k, b } = L, c = sh ? 'rgba(20,18,10,.22)' : L.c, d = sh ? c : L.d;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1.35 * z, 1.35 * z); ctx.lineWidth = .8; ctx.strokeStyle = d; ctx.fillStyle = c;
  const fin = p => { ctx.beginPath(); p.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); if (!sh) ctx.stroke(); };
  for (const q of [1, -1]) {
    if (L.gear) { ctx.fillStyle = d; ctx.fillRect(1, q * 5 - 1.2, 6, 2.4); ctx.fillStyle = c; }
    if (L.el) { ctx.beginPath(); ctx.moveTo(r[0], 0); ctx.bezierCurveTo(r[0] + .5, q * s * .7, r[0] - 1.5, q * s, r[0] - r[1] * .45, q * s); ctx.bezierCurveTo(r[0] - r[1] * .9, q * s * .9, r[0] - r[1], q * s * .5, r[0] - r[1], 0); ctx.fill(); if (!sh) ctx.stroke(); }
    else fin([[r[0], 0], ...k ? [[k[1], q * k[0]]] : [], [t[0], q * (s - 1)], [t[0] - t[1] * .4, q * s], [t[0] - t[1], q * (s - .6)], ...k ? [[k[1] - k[2], q * k[0]]] : [], [r[0] - r[1], 0]]);
    const [h, w] = L.tl, e = b[1] + w + .6;
    fin([[e, 0], [e - w * .4, q * h], [e - w, q * h], [e - w, 0]]);
    if (L.twin) ctx.fillRect(e - w - 1, q * h - .8, w + 1.6, 1.6);
    for (const [y, x0, l, g] of L.e || []) {
      ctx.fillStyle = sh ? c : d; ctx.beginPath(); ctx.ellipse(x0 - l / 2, q * y, l / 2, g / 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = c;
      if (!sh && g > 2.5) { ctx.fillStyle = 'rgba(210,210,205,.45)'; ctx.beginPath(); ctx.ellipse(x0 + .4, q * y, .7, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = c; }
    }
  }
  half([[b[0], b[2] * .45], [b[0] - 2, b[2]], [0, b[2]], [b[1], .5]]); ctx.fill(); if (!sh) ctx.stroke();
  if (!sh) {
    ctx.fillStyle = 'rgba(190,215,225,.85)'; ctx.beginPath(); ctx.ellipse(L.can[0] - L.can[1] / 2 + 1, 0, L.can[1] / 2, b[2] * .55, 0, 0, 7); ctx.fill();
    if (L.gl) { ctx.beginPath(); ctx.ellipse(b[0] - 1.4, 0, 1.6, b[2] * .6, 0, 0, 7); ctx.fill(); }
    if (!(L.e?.some(e => e[3] > 2.5))) { ctx.fillStyle = 'rgba(210,210,205,.45)'; ctx.beginPath(); ctx.ellipse(b[0] + .6, 0, .7, 5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = d; ctx.fillRect(b[1], -.4, 5, .8);
    const em = F[PLANES[n].f].em, mid = (r[0] + t[0] - (r[1] + t[1]) / 2) / 2;
    for (const q of [1, -1]) { ctx.save(); ctx.translate(mid, q * s * .68); ctx.rotate(Math.PI / 2); emblem(em, s > 18 ? .8 : .55); ctx.restore(); }
  }
  ctx.restore();
}
// Ansiklopedi resmi; z: tuvale sığan ölçek
export function planePic(c, n, z = 1) {
  const g = ctx; ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2); ctx.scale(c.width / 64, c.width / 64); plane(n, 0, 0, -Math.PI / 2, 0, z);
  ctx = g;
}

// Yoldaki saldırının vuracağı yer: düşmanınki kırmızı, seninki sarı.
function target(z) {
  const p = PLANES[z.n], w = Math.max(p.sp, p.w / 2 + p.sp * .6), h = Math.max(p.sp, p.l / 2 + p.sp * .6);
  ctx.save(); ctx.translate(z.x, z.y); ctx.lineWidth = 2.5; ctx.strokeStyle = z.s === 'e' ? '#ff5a3c' : '#ffdc78'; ctx.fillStyle = z.s === 'e' ? 'rgba(226,60,40,.2)' : 'rgba(255,220,120,.12)';
  ctx.setLineDash([8, 6]); ctx.lineDashOffset = z.t * 20; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(0, 0, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, z.t / 4)); ctx.stroke();
  ctx.restore();
}

/* efektler: yumuşak kenarlı duman, alev ve parıltı bir kez çizilip boyutlandırılarak basılır */
const FIRE = { '#ff9a3c': 1, '#ffb347': 1, '#ff7b2e': 1 };
const GLOWS = [...Object.keys(FIRE), '#fff0c0', '#ffc766', '#ffb35c', '#e6e3da', '#c7c3b8', '#6b655c', '#3a3630', '#e8762c', '#4e4a44']; // game.js ve effects'in renkleri; eksik olan ilk kullanımda eklenir
const glow = c => cell(c, 64, 64, () => {
  const q = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, c); q.addColorStop(.4, c + 'b0'); q.addColorStop(1, c + '00'); ctx.fillStyle = q; ctx.fillRect(0, 0, 64, 64);
});
const soft = (c, x, y, r) => ctx.drawImage(sheet, ...glow(c), x - r, y - r, r * 2, r * 2);

function effects(z) {
  const G = S.G;
  for (const f of S.fx) {
    const a = f.l / f.m; ctx.globalAlpha = Math.max(0, Math.min(1, a));
    if (f.k === 'tr') { ctx.strokeStyle = f.c; for (const [w, o] of [[f.w * 3.4, .28], [f.w * 1.2, 1]]) { ctx.globalAlpha = a * o; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x1, f.y1); ctx.stroke(); } }
    else if (f.k === 'p') { if (FIRE[f.c]) { soft(f.c, f.x, f.y, f.r * 2.6); disc(f.x, f.y, f.r * .5, '#fff1c4'); } else disc(f.x, f.y, f.r * .75, f.c); }
    else if (f.k === 'gl') { const p = 1 - a; soft('#fff0c0', f.x, f.y, f.r * (.7 + p * .5)); ctx.globalAlpha = a * .7; ring(f.x, f.y, f.r * (.4 + p * .9), '#fff3d0', 2.4 * a); } // patlama parlaması
    else if (f.k === 'mk') { // emir işareti: hedefe kapanan halka
      const r = f.r * (1 + a * .9); ring(f.x, f.y, r, 'rgba(20,16,6,.6)', 4); ring(f.x, f.y, r, f.c, 2.2);
      for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(q) * r * .55, f.y + Math.sin(q) * r * .55); ctx.lineTo(f.x + Math.cos(q) * r * 1.35, f.y + Math.sin(q) * r * 1.35); ctx.stroke(); }
    } else if (f.k === 'mf') {
      const c = Math.cos(f.a), s = Math.sin(f.a), x = f.x + c * 17 * (z - 1), y = f.y + s * 17 * (z - 1), r = f.r; // namlu, büyütülen çizimde biraz daha ileride biter
      soft('#ffc766', x + c * r * .6, y + s * r * .6, r * 2.6); ctx.fillStyle = '#fff3c0'; ctx.beginPath();
      ctx.moveTo(x + c * r * 2, y + s * r * 2); ctx.lineTo(x - s * r * .5, y + c * r * .5); ctx.lineTo(x + s * r * .5, y - c * r * .5); ctx.fill();
    } else if (f.k === 'sh' && f.t >= 0 && !f.nd) {
      const at = p => [f.x0 + (f.x1 - f.x0) * p, f.y0 + (f.y1 - f.y0) * p, Math.sin(p * Math.PI) * (f.rk ? 90 : 60)], p = f.t / f.d, [x, y, h] = at(p);
      ctx.globalAlpha = .3; oval(x + h * .2, y + h * .1, 3, 2, '#000'); ctx.globalAlpha = 1; // yerdeki gölgesi
      const [x2, y2, h2] = at(Math.max(0, p - .06)); ctx.strokeStyle = f.rk ? 'rgba(255,170,80,.85)' : 'rgba(240,232,210,.35)'; ctx.lineWidth = f.rk ? 2.4 : 1.6; ctx.beginPath(); ctx.moveTo(x2, y2 - h2); ctx.lineTo(x, y - h); ctx.stroke();
      if (f.rk) soft('#ffb35c', x2, y2 - h2, 6);
      disc(x, y - h, 2.4, '#221d17');
    }
  }
  for (const f of S.fx) if (f.k === 'sm') { const p = 1 - f.l / f.m; ctx.globalAlpha = (1 - p) * .7 * Math.min(1, p * 9); soft(f.c, f.x, f.y, (f.r + p * 13) * 1.8); }

  // sis perdeleri
  for (const q of G.zones || []) for (let i = 0; i < 16; i++) {
    const an = i * 2.4 + G.t * .05, d = q.r * Math.sqrt((i + .5) / 16) * .82;
    ctx.globalAlpha = Math.min(1, q.l / 3) * .5; soft(i % 2 ? '#e6e3da' : '#c7c3b8', q.x + Math.cos(an) * d, q.y + Math.sin(an) * d, q.r * .56);
  }
  ctx.globalAlpha = 1;
}

// Hedef bayrakları: ele geçirme alanı, alınma payını gösteren yay ve dalgalanan bayrak; kuşatmada çıkış okları.
function goals() {
  const G = S.G, MP = S.MP, now = performance.now() / 1000;
  flags(MP).forEach((fl, i) => {
    disc(fl.x, fl.y, 45, 'rgba(255,240,190,.08)'); ctx.setLineDash([5, 5]); ring(fl.x, fl.y, 45, 'rgba(20,16,8,.5)', 3); ring(fl.x, fl.y, 45, '#f7ecc4', 1.5); ctx.setLineDash([]);
    ctx.lineCap = ctx.lineJoin = 'round';
    if (MP.exit) for (const [c, w] of [['rgba(20,16,8,.55)', 8], ['#f7ecc4', 4.5]]) for (const y of [-12, 2, 16]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(fl.x - 12, fl.y + y + 8); ctx.lineTo(fl.x, fl.y + y - 4); ctx.lineTo(fl.x + 12, fl.y + y + 8); ctx.stroke(); }
    else {
      if (G.cap[i] > 0) { ctx.strokeStyle = MP.hold ? '#ee5a38' : '#ffd95e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(fl.x, fl.y, 45, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * G.cap[i]); ctx.stroke(); }
      const own = G.st === 'menu' ? null : G.cap[i] >= .5 === !MP.hold ? G.pf : G.ef, c = own ? F[own].c[0] : '#d9d2bc', y0 = fl.y - 38;
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fl.x + 17, fl.y + 9); ctx.stroke();
      oval(fl.x, fl.y, 5, 3.4, '#4a3f30');
      ctx.strokeStyle = '#241d14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fl.x, y0); ctx.stroke(); ctx.strokeStyle = '#a58a5c'; ctx.lineWidth = 1.2; ctx.stroke();
      const wave = q => Math.sin(now * 4.5 - q * .8) * q * .34;
      ctx.beginPath(); for (let q = 0; q <= 7; q++) ctx.lineTo(fl.x + q * 4, y0 + 1 + wave(q)); for (let q = 7; q >= 0; q--) ctx.lineTo(fl.x + q * 4, y0 + 17 + wave(q)); ctx.closePath();
      ctx.fillStyle = tone(c, .12); ctx.fill(); ctx.strokeStyle = 'rgba(20,16,8,.75)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (own) { ctx.save(); ctx.translate(fl.x + 13, y0 + 9 + wave(3.2)); emblem(F[own].em, 1.35); ctx.restore(); }
    }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  });
}

/* kare çizimi */
export function draw() {
  const G = S.G;
  const k = dpr * S.cam.z, z = Math.max(1, Math.min(1.25, .9 / S.cam.z)); // z: uzaktan bakınca birlikler okunaklı kalsın diye biraz büyük çizilir
  prepare();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#12150e'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.save();
  ctx.setTransform(k, 0, 0, k, cv.width / 2 - S.cam.x * k, cv.height / 2 - S.cam.y * k);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.drawImage(dc, 0, 0, W, H);

  for (const w of G.wr) put({ n: w.n }, 'w', w.x, w.y, w.a, z); // enkazlar
  goals();

  // seçili birliklerin yolu ve hedefi
  const aims = new Set();
  ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
  for (const u of G.U) if (S.sel.has(u.id)) {
    const v = u.tg && G.U.find(q => q.id === u.tg); if (v) aims.add(v); else if (!u.mv) continue;
    const [x, y] = v ? [v.x, v.y] : [u.tx, u.ty];
    ctx.strokeStyle = v ? 'rgba(255,96,64,.6)' : 'rgba(255,240,190,.6)'; ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(x, y); ctx.stroke(); if (!v) disc(x, y, 2.2, '#fff0be');
  }
  ctx.setLineDash([]);

  // birlikler: önce bütün halkalar ve gölgeler, en üstte can çubukları
  for (const u of G.U) base(u, z);
  ctx.globalAlpha = .36; for (const u of G.U) put(u, 's', u.x + 3, u.y + 4, u.a, z); ctx.globalAlpha = 1;
  for (const u of G.U) put(u, '', u.x, u.y, u.a, z);
  for (const u of G.U) health(u, z);
  for (const v of aims) { const r = ST(v.f, v.t, v.n).r * z + 6; ctx.strokeStyle = '#ff6a48'; ctx.lineWidth = 2.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(v.x, v.y, r, i * Math.PI / 2 + .45, i * Math.PI / 2 + 1.12); ctx.stroke(); } }

  effects(z);

  // uçaklar: hedef işaretleri, uçaksavar bulutları, saldıranlar ve devriye gezen avcılar
  for (const z of G.air?.q || []) target(z);
  if (typeof S.aim === 'string') for (const u of G.U) { // hedef seçerken düşman uçaksavarlarının menzili görünür
    const aa = u.s === 'e' && ST(u.f, u.t, u.n).aa; if (!aa) continue;
    ctx.strokeStyle = '#ff5a3c'; ctx.fillStyle = 'rgba(226,60,40,.08)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 7]); ctx.beginPath(); ctx.arc(u.x, u.y, aa[1], 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const f of S.fx) if (f.k === 'fl' && f.l < f.m) { const p = 1 - f.l / f.m; ctx.globalAlpha = (1 - p) * .8; ctx.fillStyle = p < .12 ? '#ffd27a' : '#2e2a26'; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + p * 8, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const f of S.fx) if (f.k === 'pl' && f.t >= 0) {
    const p = f.t / f.d, x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p, a = Math.atan2(f.y1 - f.y0, f.x1 - f.x0), z = f.dn ? 1 - p * .35 : 1;
    const X = x - Math.sin(a) * f.ox - Math.cos(a) * f.oy, Y = y + Math.cos(a) * f.ox - Math.sin(a) * f.oy, up = f.dn ? 1 - p : 1;
    plane(f.n, X + 22 * up, Y + 30 * up, a, 1, z); plane(f.n, X, Y, a + (f.dn ? Math.sin(p * 9) * .25 : 0), 0, z);
    if (f.gun && Math.floor(f.t * 20) % 2) { ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 1.5; for (const q of [-5, 5]) { ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * 18 - Math.sin(a) * q, Y + Math.sin(a) * 18 + Math.cos(a) * q); ctx.lineTo(X + Math.cos(a) * 80 - Math.sin(a) * q, Y + Math.sin(a) * 80 + Math.cos(a) * q); ctx.stroke(); } }
  }
  for (const s of ['p', 'e']) { const A = G.air?.[s]; if (A?.pt > 0) for (const o of [0, .35]) { // çift halinde devriye
    const q = (s === 'p' ? 1 : -1) * (25 - A.pt) * .75 - o * (s === 'p' ? 1 : -1), x = W / 2 + Math.cos(q) * 215, y = H / 2 + (s === 'p' ? 130 : -130) + Math.sin(q) * 190;
    const a = Math.atan2(Math.cos(q) * 190, -Math.sin(q) * 215) + (s === 'p' ? 0 : Math.PI);
    plane(A.pn, x + 22, y + 30, a, 1); plane(A.pn, x, y, a, 0);
  } }

  if (S.box) { // basılı tutup sürükleyerek seçme
    const [x, y, x2, y2] = S.box;
    box(x, y, x2 - x, y2 - y, 'rgba(255,232,150,.16)'); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2 / S.cam.z; ctx.strokeRect(x, y, x2 - x, y2 - y); ring(x, y, 7 / S.cam.z, '#ffe9a0', 2 / S.cam.z);
  }
  ctx.restore();
  if (S.aim) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = 'rgba(255,220,120,.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.strokeRect(4, 4, cw - 8, ch - 8); ctx.setLineDash([]); }
}
