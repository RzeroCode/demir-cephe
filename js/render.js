// Çizim: kamera, birlik sprite'ları, efektler, uçaklar ve bayrak.
import { S } from './state.js';
import { W, H, T, V, ST } from './units.js';
import { F } from './factions.js';
import { dc } from './terrain.js';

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
  } else if (e === 'roundel') {
    [['#1f3f8a', 3.3], ['#f2efe4', 2.2], ['#c8282c', 1.1]].forEach(([c, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); });
  } else {
    ctx.fillStyle = e === 'red' ? '#d8322a' : '#f2efe4'; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.3 : 3.3, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.fill();
  }
  ctx.restore();
}

function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// o.big: ağır tank, o.open: üstü açık taretli tank avcısı
function tank(f, o) {
  const [c, d] = f.c;
  if (o.big) ctx.scale(1.2, 1.2);
  ctx.fillStyle = d; ctx.fillRect(-13, -10.5, 26, 5); ctx.fillRect(-13, 5.5, 26, 5);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let x = -12; x < 13; x += 3) { ctx.fillRect(x, -10.5, 1, 5); ctx.fillRect(x, 5.5, 1, 5); }
  ctx.fillStyle = c; ctx.strokeStyle = d; ctx.lineWidth = 1;
  if (f.sh === 'slope' || o.open) {
    ctx.beginPath(); ctx.moveTo(-11, -7); ctx.lineTo(8, -6.5); ctx.lineTo(13, -3); ctx.lineTo(13, 3); ctx.lineTo(8, 6.5); ctx.lineTo(-11, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (f.sh === 'round') { rr(-11, -7, 23, 14, 4); ctx.fill(); ctx.stroke(); }
  else {
    ctx.fillRect(-11, -7, 23, 14); ctx.strokeRect(-11, -7, 23, 14);
    if (f.sk) { ctx.globalAlpha = .85; ctx.fillRect(-12, -11.5, 22, 2.5); ctx.fillRect(-12, 9, 22, 2.5); ctx.globalAlpha = 1; }
  }
  ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(-10, -6, 20, 3);
  const gx = f.sh === 'slope' ? 6 : 3, gl = (f.sh === 'box' ? 17 : 14) + (o.big ? 5 : 0) + (o.open ? 4 : 0);
  ctx.fillStyle = d; ctx.fillRect(gx, -1.5, gl, 3);
  if (f.sh === 'box' || o.big) ctx.fillRect(gx + gl - 2, -2.3, 3, 4.6);
  ctx.fillStyle = c;
  if (o.open) {
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ctx.lineTo(1 + Math.cos(a) * 6.5, Math.sin(a) * 6.5); } ctx.closePath();
    ctx.fillStyle = d; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke(); ctx.lineWidth = 1;
  } else if (f.sh === 'slope') {
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(2 + Math.cos(a) * (o.big ? 7 : 6), Math.sin(a) * (o.big ? 6.5 : 5.5)); } ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (f.sh === 'round') { ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); ctx.stroke(); }
  else { const tw = o.big ? 13 : 11; ctx.fillRect(-7, -tw / 2, tw, tw); ctx.strokeRect(-7, -tw / 2, tw, tw); }
  if (!o.open) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(-1.5, -2, 2, 0, 7); ctx.fill(); }
  if (f.em === 'cross' || f.em === 'roundel' || o.open) { ctx.translate(-9, 0); emblem(f.em, .7); }
  else if (f.em === 'red') { ctx.translate(2, 0); emblem('red', .75); }
  else emblem('white', .85);
}

function soldier(x, y, c, d) {
  ctx.fillStyle = d; ctx.beginPath(); ctx.ellipse(x, y, 3, 3.9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(x - .6, y - .6, 1, 0, 7); ctx.fill();
}

function unit(u) {
  const f = F[u.f], [c, d] = f.c, st = ST(u.f, u.t);
  ctx.save(); ctx.translate(u.x, u.y);
  if (S.sel.has(u.id)) { ctx.strokeStyle = '#f2e6b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, st.r + 4, 0, 7); ctx.stroke(); }
  else if (u.s === 'e') { ctx.strokeStyle = 'rgba(226,88,58,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, st.r + 3, 0, 7); ctx.stroke(); }
  if (!V[u.t] && S.G.ur[u.s] > 0) { ctx.strokeStyle = 'rgba(255,210,90,.8)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, st.r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  ctx.rotate(u.a);
  if (u.t === 'tank') tank(f, {});
  else if (u.t === 'hvy') tank(f, { big: 1 });
  else if (u.t === 'td') tank(f, { open: 1 });
  else if (u.t === 'inf') [[-4, -5], [-4, 5], [4, 0]].forEach(([x, y]) => { soldier(x, y, c, d); ctx.fillStyle = d; ctx.fillRect(x + 1.5, y + 1.2, 5, 1.1); });
  else if (u.t === 'mg') {
    ctx.strokeStyle = d; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-1, -4); ctx.moveTo(3, 0); ctx.lineTo(-1, 4); ctx.stroke();
    ctx.fillStyle = d; ctx.fillRect(0, -1.2, 13, 2.4); ctx.fillRect(1, -2.4, 4, 4.8);
    soldier(-5, -5, c, d); soldier(-5, 5, c, d);
  } else if (u.t === 'art' && u.f === 'su') { // Katyuşa kamyonu
    ctx.fillStyle = d; ctx.fillRect(-12, -7, 4, 2.5); ctx.fillRect(-12, 4.5, 4, 2.5); ctx.fillRect(5, -7, 4, 2.5); ctx.fillRect(5, 4.5, 4, 2.5);
    ctx.fillStyle = c; ctx.fillRect(4, -5, 9, 10); ctx.fillStyle = 'rgba(30,40,50,.6)'; ctx.fillRect(10, -4, 2, 8);
    ctx.fillStyle = d; ctx.fillRect(-13, -6, 16, 12); ctx.strokeStyle = c; ctx.lineWidth = 1.2;
    for (const y of [-4, -1.3, 1.3, 4]) { ctx.beginPath(); ctx.moveTo(-12, y); ctx.lineTo(3, y); ctx.stroke(); }
  } else if (u.t === 'art') {
    ctx.strokeStyle = d; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-14, -6); ctx.moveTo(-2, 0); ctx.lineTo(-14, 6); ctx.stroke();
    ctx.fillStyle = d; ctx.fillRect(-3, -8, 5, 4); ctx.fillRect(-3, 4, 5, 4); ctx.fillStyle = c; ctx.fillRect(-4, -4.5, 9, 9); ctx.fillStyle = d; ctx.fillRect(4, -1.6, 16, 3.2);
  } else { // tanksavar topu
    ctx.fillStyle = d; ctx.fillRect(0, -1.5, 15, 3); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-2, 0, 9, -1.2, 1.2); ctx.lineTo(-2, 0); ctx.fill();
    ctx.strokeStyle = d; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = d; ctx.fillRect(-9, -7, 4, 14);
  }
  ctx.restore();
  const mh = u.mh || st.hp;
  if (u.hp < mh) {
    ctx.fillStyle = '#0009'; ctx.fillRect(u.x - 10, u.y - st.r - 8, 20, 3);
    ctx.fillStyle = u.s === 'p' ? (u.hp / mh > .4 ? '#9fd36b' : '#e2b43a') : '#e2583a';
    ctx.fillRect(u.x - 10, u.y - st.r - 8, 20 * u.hp / mh, 3);
  }
}

// Ansiklopedi resmi: birliği oyundaki çizimiyle verilen tuvale çizer.
export function portrait(c, f, t) {
  const g = ctx; ctx = c.getContext('2d');
  ctx.scale(c.width / 64, c.width / 64);
  unit({ f, t, s: 'p', x: 28, y: 20, a: 0, hp: 1, mh: 1 });
  ctx = g;
}

function plane(f, x, y, a, sh) {
  const [c, d] = F[f.f].c;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1.5, 1.5);
  ctx.fillStyle = sh ? 'rgba(20,18,10,.25)' : d;
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 3, 0, 0, 7); ctx.fill(); ctx.fillRect(-3, -15, 7, 30); ctx.fillRect(-14, -6, 3, 12);
  if (!sh) {
    ctx.fillStyle = c; ctx.fillRect(-2, -14, 5, 28); ctx.fillStyle = d; ctx.fillRect(-2, -1, 5, 2);
    ctx.fillStyle = 'rgba(200,200,200,.6)'; ctx.beginPath(); ctx.arc(13.5, 0, 2.5, 0, 7); ctx.fill();
  }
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
    ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.a); const k = w.t === 'hvy' ? 1.2 : 1; ctx.scale(k, k);
    ctx.fillStyle = '#2b2620'; ctx.fillRect(-12, -9, 24, 18); ctx.fillStyle = '#3a332b'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1c1814'; ctx.fillRect(3, -1.4, 12, 2.8); ctx.restore();
  }

  // hedef bayrağı
  const fl = MP.flag;
  ctx.strokeStyle = '#f2e6b866'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(fl.x, fl.y, 45, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fl.x, fl.y - 30); ctx.stroke();
  const own = G.st === 'menu' ? null : G.cap >= .5 ? G.pf : G.ef;
  ctx.fillStyle = own ? F[own].c[0] : '#d9d2bc';
  ctx.beginPath(); ctx.moveTo(fl.x, fl.y - 30); ctx.lineTo(fl.x + 20, fl.y - 24); ctx.lineTo(fl.x, fl.y - 18); ctx.fill();
  if (own) { ctx.save(); ctx.translate(fl.x + 7, fl.y - 24); emblem(F[own].em, .55); ctx.restore(); }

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

  // uçaklar
  for (const f of S.fx) if (f.k === 'pl') {
    const p = f.t / f.d, x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p, a = Math.atan2(f.y1 - f.y0, f.x1 - f.x0);
    plane(f, x + 22, y + 30, a, 1); plane(f, x, y, a, 0);
  }

  // kenar karartması, hedefleme çerçevesi
  if (!vig) { vig = ctx.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .78); vig.addColorStop(0, 'rgba(20,18,10,0)'); vig.addColorStop(1, 'rgba(20,18,10,.42)'); }
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  if (S.aim) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = 'rgba(255,220,120,.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.strokeRect(4, 4, cw - 8, ch - 8); ctx.setLineDash([]); }
}
