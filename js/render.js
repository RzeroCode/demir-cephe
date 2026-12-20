// Çizim: kamera, birlik sprite'ları, efektler, uçaklar ve bayrak.
import { S } from './state.js';
import { W, H, T, V, ST } from './units.js';
import { F } from './factions.js';
import { LOOK, WING } from './looks.js';
import { PLANES } from './air.js';
import { dc } from './terrain.js';
import { flags } from './maps.js';

export const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
let dpr = 1, cw = 1, ch = 1, vig = null;

// Harita ekran yüksekliğini doldurur; dar ekranda yanları kaydırılarak görülür.
export function resize() {
  dpr = devicePixelRatio || 1; cw = cv.clientWidth || 1; ch = cv.clientHeight || 1;
  const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  S.cam.z = Math.max(.6, ch / H);
  panCam(0, 0);
}
new ResizeObserver(resize).observe(cv);

/* kamera: px, py ve dx, dy tuvale göre CSS pikseli */
export const toMap = (px, py) => [S.cam.x + (px - cw / 2) / S.cam.z, S.cam.y + (py - ch / 2) / S.cam.z];
const clamp = (v, half, max) => half * 2 >= max ? max / 2 : Math.max(half, Math.min(max - half, v));
export function panCam(dx, dy) {
  const c = S.cam;
  c.x = clamp(c.x - dx / c.z, cw / 2 / c.z, W); c.y = clamp(c.y - dy / c.z, ch / 2 / c.z, H);
}
export function zoomCam(k, px, py) {
  const c = S.cam, [x, y] = toMap(px, py);
  c.z = Math.max(Math.min(cw / W, ch / H), Math.min(2.5, c.z * k));
  c.x = x - (px - cw / 2) / c.z; c.y = y - (py - ch / 2) / c.z;
  panCam(0, 0);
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
function barrel(x, gl, L) {
  ctx.fillRect(x, -L.gw / 2, gl - x, L.gw);
  if (L.mb) ctx.fillRect(gl - 3, -L.gw / 2 - 1, 3, L.gw + 2);
}

function tank(f, L, gl) {
  const [c, d] = f.c, [l, w, tw] = L.trk;
  ctx.lineWidth = 1;
  ctx.fillStyle = d; ctx.fillRect(-l, -w, 2 * l, tw); ctx.fillRect(-l, w - tw, 2 * l, tw);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 1 - l; x < l; x += 3) { ctx.fillRect(x, -w, 1, tw); ctx.fillRect(x, w - tw, 1, tw); }
  ctx.fillStyle = c; ctx.strokeStyle = d;
  if (L.sk) { ctx.fillRect(1 - l, -w - 1, 2 * l - 5, 2.2); ctx.fillRect(1 - l, w - 1.2, 2 * l - 5, 2.2); }
  half(L.hull); ctx.fill(); ctx.stroke();
  for (const [x, y, a, b] of L.add || []) for (const q of [y, -y - b]) { ctx.fillRect(x, q, a, b); ctx.strokeRect(x, q, a, b); }
  ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(2 - l, -L.hull[0][1] + .5, 2 * l - 8, 2.5);
  if (L.camo) { ctx.fillStyle = L.camo; for (const x of [-.75, -.2, .35]) { ctx.beginPath(); ctx.ellipse(x * l, 0, 2, L.hull[0][1] - .5, .5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = d; barrel(2, gl, L);
  if (L.tsk) { ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-1, 0, 7.4, .9, Math.PI * 2 - .9); ctx.stroke(); ctx.strokeStyle = d; ctx.lineWidth = 1; }
  half(L.tur);
  if (L.open) { ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke(); }
  else { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }
  if (L.camo) { ctx.fillStyle = L.camo; ctx.beginPath(); ctx.ellipse(1.5, 0, 1.6, 4, .5, 0, 7); ctx.fill(); }
  ctx.lineWidth = .7; ctx.fillStyle = 'rgba(255,255,255,.2)';
  for (const [x, y, r] of L.cup || []) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.translate(L.em[0], 0); emblem(f.em, L.em[1]);
}

// Tanksavar topu ve obüs
function gun(f, L, gl) {
  const [c, d] = f.c;
  if (L.base) { // ahşap tabana oturan dev havan; mermisi borunun üstüne geçer
    ctx.fillStyle = '#7a5f3c'; ctx.strokeStyle = d; ctx.lineWidth = 1; ctx.fillRect(-11, -9, 16, 18); ctx.strokeRect(-11, -9, 16, 18);
    for (const y of [-3, 3]) { ctx.beginPath(); ctx.moveTo(-11, y); ctx.lineTo(5, y); ctx.stroke(); }
    ctx.fillStyle = c; half([[-7, 2.5], [-5, 5], [4, 5], [gl, 1]]); ctx.fill(); ctx.stroke();
    return;
  }
  ctx.strokeStyle = d; ctx.fillStyle = d; ctx.lineWidth = 2;
  if (L.ring) { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-1, 0, 10, 0, 7); ctx.stroke(); }
  if (L.cross) { ctx.fillRect(-14, -1.5, 26, 3); ctx.fillRect(-2.5, -12, 3, 24); ctx.beginPath(); ctx.arc(-1, 0, 5.5, 0, 7); ctx.fill(); }
  else {
    ctx.beginPath();
    if (L.box) ctx.rect(-13, -2, 11, 4); else { ctx.moveTo(-2, 0); ctx.lineTo(-14, -6); ctx.moveTo(-2, 0); ctx.lineTo(-14, 6); }
    ctx.stroke(); ctx.fillRect(-4, -9, 6, 3); ctx.fillRect(-4, 6, 6, 3);
  }
  ctx.fillStyle = c; ctx.fillRect(-5, -2.6, 8, 5.2);
  ctx.fillStyle = d; if (L.nb) for (const y of L.nb) ctx.fillRect(0, y - L.gw / 2, gl, L.gw); else barrel(0, gl, L);
  ctx.fillStyle = c; ctx.lineWidth = 1; half(L.shd); ctx.fill(); ctx.stroke();
}

function soldier(x, y, c, d) {
  ctx.fillStyle = d; ctx.beginPath(); ctx.ellipse(x, y, 3, 3.9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(x - .6, y - .6, 1, 0, 7); ctx.fill();
}

function unit(u) {
  const f = F[u.f], [c, d] = f.c, st = ST(u.f, u.t, u.n), L = LOOK[u.n];
  ctx.save(); ctx.translate(u.x, u.y);
  if (S.sel.has(u.id)) { ctx.strokeStyle = '#f2e6b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, st.r + 4, 0, 7); ctx.stroke(); }
  else if (u.s === 'e') { ctx.strokeStyle = 'rgba(226,88,58,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, st.r + 3, 0, 7); ctx.stroke(); }
  if (S.G.ur[u.s] > 0 && (F[u.s === 'p' ? S.G.pf : S.G.ef].ab.k === 'urra' ? !V[u.t] : u.t !== 'art')) { ctx.strokeStyle = 'rgba(255,210,90,.8)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, st.r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  ctx.rotate(u.a);
  if (L?.trk) tank(f, L, st.gl);
  else if (u.t === 'inf') [[-4, -5], [-4, 5], [4, 0]].forEach(([x, y]) => {
    soldier(x, y, L?.h || c, L?.b || d); ctx.fillStyle = d; ctx.fillRect(x + 1.5, y + 1.2, 5, 1.1);
    if (L?.mk) { ctx.fillStyle = L.mk; ctx.fillRect(x - 2, y - .9, 1.8, 1.8); }
  });
  else if (u.t === 'mg' && !L.shd) {
    ctx.strokeStyle = d; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-1, -4); ctx.moveTo(3, 0); ctx.lineTo(-1, 4); ctx.stroke();
    ctx.fillStyle = d; barrel(0, st.gl, L); ctx.fillRect(1, -2.4, 4, 4.8);
    if (L.whl) { ctx.fillRect(0, -6.5, 5, 2); ctx.fillRect(0, 4.5, 5, 2); ctx.fillStyle = c; ctx.fillRect(5, -4.5, 2, 9); }
    soldier(-5, -5, c, d); soldier(-5, 5, c, d);
  } else if (L.truck) { // Katyuşa ya da brandalı konvoy kamyonu (load: branda rengi)
    ctx.fillStyle = d; ctx.fillRect(-12, -7, 4, 2.5); ctx.fillRect(-12, 4.5, 4, 2.5); ctx.fillRect(5, -7, 4, 2.5); ctx.fillRect(5, 4.5, 4, 2.5);
    ctx.fillStyle = c; ctx.fillRect(4, -5, 9, 10); ctx.fillStyle = 'rgba(30,40,50,.6)'; ctx.fillRect(10, -4, 2, 8);
    ctx.fillStyle = L.load || d; ctx.fillRect(-13, -6, 16, 12); ctx.strokeStyle = L.load ? d : c; ctx.lineWidth = 1.2;
    if (L.load) for (const x of [-12.4, -7.5, -2.5, 2.4]) { ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x, 6); ctx.stroke(); }
    else for (const y of [-4, -1.3, 1.3, 4]) { ctx.beginPath(); ctx.moveTo(-12, y); ctx.lineTo(3, y); ctx.stroke(); }
  } else gun(f, L, st.gl);
  ctx.restore();
  const mh = u.mh || st.hp;
  if (u.hp < mh) {
    ctx.fillStyle = '#0009'; ctx.fillRect(u.x - 10, u.y - st.r - 8, 20, 3);
    ctx.fillStyle = u.s === 'p' ? (u.hp / mh > .4 ? '#9fd36b' : '#e2b43a') : '#e2583a';
    ctx.fillRect(u.x - 10, u.y - st.r - 8, 20 * u.hp / mh, 3);
  }
}

// Ansiklopedi resmi: birliği oyundaki çizimiyle verilen tuvale çizer.
export function badge(c, e) { // ansiklopedi sekmesindeki ordu amblemi
  const g = ctx; ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2); emblem(e, c.height / 8);
  ctx = g;
}

export function portrait(c, f, t, n) {
  const g = ctx; ctx = c.getContext('2d');
  ctx.scale(c.width / 64, c.width / 64);
  unit({ f, t, n, s: 'p', x: 26, y: 20, a: 0, hp: 1, mh: 1 });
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

/* kare çizimi */
export function draw() {
  const G = S.G, MP = S.MP;
  const k = dpr * S.cam.z;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1d2218'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.save();
  ctx.setTransform(k, 0, 0, k, cv.width / 2 - S.cam.x * k, cv.height / 2 - S.cam.y * k);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.drawImage(dc, 0, 0, W, H);

  // enkazlar
  for (const w of G.wr) {
    ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.a);
    const [l, h] = LOOK[w.n]?.trk || [10, 7];
    ctx.fillStyle = '#2b2620'; ctx.fillRect(-l, -h, 2 * l, 2 * h); ctx.fillStyle = '#3a332b'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1c1814'; ctx.fillRect(3, -1.4, 12, 2.8); ctx.restore();
  }

  // hedef bayrağı
  flags(MP).forEach((fl, i) => {
  ctx.strokeStyle = '#f2e6b866'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(fl.x, fl.y, 45, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  if (MP.exit) { // çıkış noktası: ileri okları
    ctx.strokeStyle = '#f2e6b8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const y of [-12, 2, 16]) { ctx.beginPath(); ctx.moveTo(fl.x - 12, fl.y + y + 8); ctx.lineTo(fl.x, fl.y + y - 4); ctx.lineTo(fl.x + 12, fl.y + y + 8); ctx.stroke(); }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    return;
  }
  ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fl.x, fl.y - 30); ctx.stroke();
  const own = G.st === 'menu' ? null : G.cap[i] >= .5 === !MP.hold ? G.pf : G.ef;
  ctx.fillStyle = own ? F[own].c[0] : '#d9d2bc';
  ctx.beginPath(); ctx.moveTo(fl.x, fl.y - 30); ctx.lineTo(fl.x + 20, fl.y - 24); ctx.lineTo(fl.x, fl.y - 18); ctx.fill();
  if (own) { ctx.save(); ctx.translate(fl.x + 7, fl.y - 24); emblem(F[own].em, .55); ctx.restore(); }
  });

  // birlikler
  for (const u of G.U) if (S.sel.has(u.id) && u.mv && !u.tg) { ctx.strokeStyle = '#f2e6b866'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(u.tx, u.ty); ctx.stroke(); }
  ctx.fillStyle = 'rgba(20,18,10,.28)';
  for (const u of G.U) { const r = T[u.t].r; ctx.beginPath(); ctx.ellipse(u.x + 3, u.y + 4, r * .95, r * .8, 0, 0, 7); ctx.fill(); }
  for (const u of G.U) unit(u);

  // efektler
  for (const f of S.fx) {
    if (f.k === 'tr') { ctx.globalAlpha = f.l / f.m; ctx.strokeStyle = f.c; ctx.lineWidth = f.w; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x1, f.y1); ctx.stroke(); }
    else if (f.k === 'p') { ctx.globalAlpha = f.l / f.m; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    else if (f.k === 'mf') {
      ctx.globalAlpha = f.l / f.m; ctx.fillStyle = '#fff0a8'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .55, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffb347'; ctx.beginPath();
      ctx.moveTo(f.x + Math.cos(f.a) * f.r * 1.6, f.y + Math.sin(f.a) * f.r * 1.6);
      ctx.lineTo(f.x + Math.cos(f.a + 1.6) * f.r * .6, f.y + Math.sin(f.a + 1.6) * f.r * .6);
      ctx.lineTo(f.x + Math.cos(f.a - 1.6) * f.r * .6, f.y + Math.sin(f.a - 1.6) * f.r * .6); ctx.fill();
    } else if (f.k === 'sh' && f.t >= 0 && !f.nd) {
      const p = f.t / f.d, h = Math.sin(p * Math.PI) * (f.rk ? 90 : 60), x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p - h;
      ctx.globalAlpha = 1;
      if (f.rk) {
        const q = Math.max(0, p - .06), x2 = f.x0 + (f.x1 - f.x0) * q, y2 = f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 90;
        ctx.strokeStyle = 'rgba(255,170,80,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.fillStyle = '#2b2620'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
    }
  }
  for (const f of S.fx) if (f.k === 'sm') { const p = 1 - f.l / f.m; ctx.globalAlpha = (1 - p) * .45; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r + p * 12, 0, 7); ctx.fill(); }

  // sis perdeleri
  if (G.zones) for (const z of G.zones) {
    const a = Math.min(1, z.l / 3) * .5;
    for (let i = 0; i < 10; i++) {
      const an = i * .63 + G.t * .05, rad = z.r * (.35 + (i % 3) * .22);
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? '#dcdad2' : '#c4c1b8';
      ctx.beginPath(); ctx.arc(z.x + Math.cos(an) * rad, z.y + Math.sin(an) * rad * .8, z.r * .42, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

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

  // kenar karartması, hedefleme çerçevesi
  if (!vig) { vig = ctx.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .78); vig.addColorStop(0, 'rgba(20,18,10,0)'); vig.addColorStop(1, 'rgba(20,18,10,.42)'); }
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  if (S.aim) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = 'rgba(255,220,120,.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.strokeRect(4, 4, cw - 8, ch - 8); ctx.setLineDash([]); }
}
