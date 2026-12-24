// Arazi: konum sorguları ve haritanın bir kez çizilen (bake) zemini.
// tc: temiz zemin, dc: zemin + kalıcı izler (krater, palet izi). Her karede dc çizilir.
import { S } from './state.js';
import { W, H } from './units.js';
import { MAPS } from './maps.js';

export const tc = document.createElement('canvas'), dc = document.createElement('canvas');
tc.width = dc.width = W * 2; tc.height = dc.height = H * 2;
export const dg = dc.getContext('2d');

/* geometri */
export const segD = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy,
    t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
const lineD = (x, y, p) => { let m = 1e9; for (let i = 1; i < p.length; i++) m = Math.min(m, segD(x, y, ...p[i - 1], ...p[i])); return m; };
export const riverY = x => {
  const p = S.MP.river.p;
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const t = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t; }
  return p[p.length - 1][1];
};

/* arazi sorguları */
export const inForest = (x, y) => S.MP.forests.some(f => (x - f[0]) ** 2 + (y - f[1]) ** 2 < f[2] ** 2);
export const inHouse = (x, y) => S.MP.houses.some(h => x > h[0] - 4 && x < h[0] + h[2] + 4 && y > h[1] - 4 && y < h[1] + h[3] + 4);
export const inRiver = (x, y) => {
  const R = S.MP.river;
  return R && lineD(x, y, R.p) < R.w / 2 + 2 && !R.br.some(b => Math.abs(x - b) < 20 && Math.abs(y - riverY(b)) < R.w / 2 + 12);
};
export const inHedge = (x, y) => S.MP.hedges.some(h => segD(x, y, ...h) < 8);
export const inMine = (x, y) => S.MP.mines && S.MP.mines.some(m => x > m[0] && x < m[0] + m[2] && y > m[1] && y < m[1] + m[3]);
export const inSmoke = v => S.G.zones && S.G.zones.some(z => Math.hypot(v.x - z.x, v.y - z.y) < z.r);
export const onHill = u => { const h = S.MP.hill; return h && Math.hypot(u.x - h.x, u.y - h.y) < h.r; };

/* zemin çizimi: ışık kuzeybatıdan gelir, gölgeler sağ alta düşer */
// Rengi beyaza (k > 0) ya da siyaha (k < 0) doğru kaydırır.
export const tone = (c, k) => '#' + [1, 3, 5].map(i => {
  const v = parseInt(c.slice(i, i + 2), 16);
  return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0');
}).join('');

function smooth(g, p) {
  g.beginPath(); g.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  g.lineTo(...p[p.length - 1]);
}
const line = (g, ...p) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.stroke(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// Kenarı yumuşak leke; c saydamlığı yazılmamış 'r,g,b'.
function blot(g, x, y, r, c, a) {
  const k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Kum torbalı mevzi
function bunker(g, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, n = Math.round((a + b) * 1.05);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx + 3, cy + 4, a + 3, b + 3, 0, 0, 7); g.fill();
  g.fillStyle = '#3d3122'; g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, 7); g.fill();
  g.fillStyle = '#5f4d34'; g.beginPath(); g.ellipse(cx + 1.5, cy + 2, a * .72, b * .66, 0, 0, 7); g.fill();
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, px = cx + Math.cos(t) * a, py = cy + Math.sin(t) * b, r = Math.atan2(Math.cos(t) * b, -Math.sin(t) * a);
    g.fillStyle = '#6e5d3f'; g.beginPath(); g.ellipse(px + .7, py + .9, 3.1, 2.3, r, 0, 7); g.fill();
    g.fillStyle = i % 2 ? '#cdb88c' : '#bfa97b'; g.beginPath(); g.ellipse(px, py, 2.9, 2, r, 0, 7); g.fill();
  }
}

// Yıkık bina: kırık duvarlar, içi moloz dolu odalar
function ruin(g, rnd, x, y, w, h, dome) {
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 4, y + 5, w, h);
  g.fillStyle = '#4b453c'; g.fillRect(x, y, w, h);
  for (let i = 0; i < w * h / 70; i++) { g.fillStyle = ['#6d665a', '#5a5348', '#39342d', '#7f7768'][i % 4]; g.fillRect(x + 2 + rnd() * (w - 7), y + 2 + rnd() * (h - 6), 2 + rnd() * 4, 1.5 + rnd() * 3); }
  blot(g, x + w * (.3 + rnd() * .4), y + h * (.3 + rnd() * .4), h * .55, '18,15,12', .6);
  const mx = x + w * (.35 + rnd() * .3), my = y + h * (.4 + rnd() * .2);
  const wall = (q, dx, dy, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; q.forEach(([x1, y1, x2, y2]) => line(g, [x1 + dx, y1 + dy], [x2 + dx, y2 + dy])); };
  const L = [[mx, y, mx, y + h * (.4 + rnd() * .5)], [x, my, x + w * (.3 + rnd() * .6), my]]; // iç duvarlar
  for (const [x1, y1, x2, y2] of [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]]) { // dış duvarlarda gedikler
    const s = .25 + rnd() * .5, e = Math.min(1, s + .08 + rnd() * .16), at = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    L.push([...at(0), ...at(s)], [...at(e), ...at(1)]);
  }
  g.lineCap = 'butt';
  wall(L, 1, 1.4, 'rgba(0,0,0,.45)', 3); wall(L, 0, 0, '#8d8576', 2.8); wall(L, -.5, -.6, '#b3aa98', 1.1);
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const px = x - 5 + rnd() * (w + 10), py = y - 5 + rnd() * (h + 10), r = 1 + rnd() * 1.8; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px + .8, py + 1, r * 1.5, r); g.fillStyle = rnd() < .5 ? '#a89f8e' : '#6b6458'; g.fillRect(px, py, r * 1.5, r); }
  if (!dome) return;
  const cx = x + w / 2, cy = y + h / 2, r = h * .36;
  disc(g, cx + 3, cy + 4, r, 'rgba(0,0,0,.4)'); disc(g, cx, cy, r, '#6f685c'); blot(g, cx - r * .3, cy - r * .35, r * .8, '225,218,200', .5);
  g.strokeStyle = '#37322b'; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  for (let a = 0; a < 12; a++) line(g, [cx + Math.cos(a * Math.PI / 6) * r * .2, cy + Math.sin(a * Math.PI / 6) * r * .2], [cx + Math.cos(a * Math.PI / 6) * r, cy + Math.sin(a * Math.PI / 6) * r]);
}

function house(g, hs, rnd, [x, y, w, h, k]) {
  const st = k || hs || 'roof';
  if (st === 'bunker') return bunker(g, x, y, w, h);
  if (st === 'ruin' || st === 'dome') return ruin(g, rnd, x, y, w, h, st === 'dome');
  const snow = st === 'snow', hut = st === 'hut', wide = w >= h, i = Math.min(w, h) * (hut ? .5 : .34);
  const c = snow ? '#e4e9ec' : hut ? '#b0955a' : ['#a5563d', '#96503f', '#8f6247', '#a8623f'][rnd() * 4 | 0];
  if (!snow) blot(g, x + w / 2, y + h / 2, Math.max(w, h) * .95, '92,76,48', .3); // avlu toprağı
  g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); // duvar yüksekliği kadar uzayan gölge
  [[x, y + h], [x + 6, y + h + 7], [x + w + 6, y + h + 7], [x + w + 6, y + 7], [x + w, y]].forEach(q => g.lineTo(...q)); g.fill();
  // kırma çatı: ışığı alan ve almayan dört yüz
  const a = wide ? [x + i, y + h / 2] : [x + w / 2, y + i], b = wide ? [x + w - i, y + h / 2] : [x + w / 2, y + h - i];
  const A = [x, y], B = [x + w, y], C = [x + w, y + h], D = [x, y + h];
  const face = (t, ...p) => { g.fillStyle = tone(c, t); g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); };
  const d = snow ? .45 : 1;
  face(.16 * d, A, B, ...wide ? [b, a] : [a]); face(-.3 * d, D, C, ...wide ? [b, a] : [b]);
  face(.04 * d, A, D, ...wide ? [a] : [b, a]); face(-.18 * d, B, C, ...wide ? [b] : [b, a]);
  // kiremit ya da saz sıraları
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = snow ? 'rgba(90,110,130,.16)' : 'rgba(30,14,6,.2)'; g.lineWidth = .7;
  for (let t = hut ? 2 : 3; t < (wide ? w : h); t += hut ? 2 : 3) wide ? line(g, [x + t, y], [x + t, y + h]) : line(g, [x, y + t], [x + w, y + t]);
  g.restore();
  g.strokeStyle = snow ? '#fff' : tone(c, .38); g.lineWidth = 1.2; line(g, a, b);
  g.strokeStyle = snow ? 'rgba(110,125,140,.5)' : tone(c, -.45); g.lineWidth = .8; for (const [p, q] of wide ? [[A, a], [D, a], [B, b], [C, b]] : [[A, a], [B, a], [D, b], [C, b]]) line(g, p, q);
  g.strokeRect(x + .4, y + .4, w - .8, h - .8);
  if (hut) return;
  const px = wide ? x + w * .68 : x + w * .28, py = wide ? y + h * .2 : y + h * .66; // baca
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px + 1.5, py + 2, 4.5, 5); g.fillStyle = '#6e5b4c'; g.fillRect(px, py, 4, 4.5); g.fillStyle = '#2a211b'; g.fillRect(px + 1, py + 1, 2, 2.5);
}

// Ağaç: gölge, taç ve ışık alan yaprak öbekleri. k: 'leaf' | 'pine' | 'palm'
function tree(g, rnd, x, y, r, k, c, snow) {
  g.fillStyle = 'rgba(14,22,12,.38)'; g.beginPath(); g.ellipse(x + r * .4, y + r * .5, r, r * .92, 0, 0, 7); g.fill();
  const a0 = rnd() * 7;
  if (k === 'palm') {
    for (const [t, q, lw] of [[-.35, 1.18, 2.6], [.12, 1.1, 1.7]]) { // palmiye: kıvrık yapraklar
      g.strokeStyle = tone(c, t); g.lineWidth = lw; g.beginPath();
      for (let i = 0; i < 9; i++) { const b = a0 + i * .7; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(b) * r * .7, y + Math.sin(b) * r * .7, x + Math.cos(b + .35) * r * q, y + Math.sin(b + .35) * r * q); }
      g.stroke();
    }
    return disc(g, x, y, 1.5, tone(c, .4));
  }
  if (k === 'pine') {
    for (const [q, t, o] of [[1, -.42, 0], [.76, -.12, .5], [.48, .14, .9]]) { // çam: üst üste dallar
      g.fillStyle = tone(c, t); g.beginPath();
      for (let i = 0; i < 18; i++) { const b = a0 + o + i * Math.PI / 9, d = r * q * (i % 2 ? .72 : 1.06); g.lineTo(x - r * (1 - q) * .28 + Math.cos(b) * d, y - r * (1 - q) * .34 + Math.sin(b) * d); }
      g.fill();
    }
    if (snow) { blot(g, x - r * .3, y - r * .35, r * .85, '250,252,255', .85); for (let i = 0; i < 4; i++) disc(g, x + (rnd() - .6) * r * 1.2, y + (rnd() - .6) * r * 1.2, r * .16, 'rgba(248,251,255,.8)'); }
    return;
  }
  for (const [t, q, o] of [[-.4, .58, 0], [0, .47, -.12], [.2, .27, -.3]]) { // yapraklı ağaç: üç ton
    g.fillStyle = tone(c, t); g.beginPath();
    for (let i = 0; i < 6; i++) { const b = a0 + i * 1.05, px = x + r * o + Math.cos(b) * r * (.52 + t * .3), py = y + r * o * 1.1 + Math.sin(b) * r * (.52 + t * .3); g.moveTo(px + r * q, py); g.arc(px, py, r * q, 0, 7); }
    g.fill();
  }
}

export function bake() {
  const MP = S.MP, g = tc.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
  let s = MP.seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, mid = a => (rnd() - .5) * a;
  const city = MP.hs === 'ruin', snow = MP.hs === 'snow', sand = MP.hs === 'bunker', soft = snow || sand;
  g.lineCap = g.lineJoin = 'round';

  // zemin, tarlalar ve arsalar: köşeleri eğri büğrü, sürülmüş
  g.globalAlpha = 1; g.fillStyle = MP.g; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    g.save(); g.translate(rnd() * W, rnd() * H); g.rotate((rnd() - .5) * MP.rot);
    const w = 90 + rnd() * 100, h = 60 + rnd() * 70, c = MP.fc[i % 5];
    if (soft) { g.scale(1, h / w); g.globalAlpha = .9; const k = g.createRadialGradient(0, 0, 0, 0, 0, w * .8); k.addColorStop(0, c); k.addColorStop(.5, c + 'aa'); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); continue; }
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * w / 2 + mid(16), b * h / 2 + mid(12)]);
    g.beginPath(); q.forEach(p => g.lineTo(...p)); g.closePath();
    g.globalAlpha = .72; g.fillStyle = c; g.fill();
    g.globalAlpha = .3; g.strokeStyle = tone(c, -.45); g.lineWidth = 1.6; g.stroke(); // tarla sınırı
    if (!city) {
      g.clip(); g.lineWidth = 1.7;
      for (const [t, o] of [[-.3, 0], [.3, 2.4]]) { g.globalAlpha = .17; g.strokeStyle = tone(c, t); g.beginPath(); for (let k = -h / 2 - 6 + o; k < h / 2 + 8; k += 5.5) { g.moveTo(-w / 2 - 9, k); g.quadraticCurveTo(0, k + (i % 3 - 1) * 4, w / 2 + 9, k); } g.stroke(); }
    }
    g.restore();
  }
  // geniş ton lekeleri ve doku
  for (let i = 0; i < 60; i++) blot(g, rnd() * W, rnd() * H, 50 + rnd() * 110, i % 2 ? (snow ? '120,145,170' : '38,42,18') : '255,248,214', snow ? .13 : city || sand ? .07 : .1);
  for (const [c, n, l] of snow ? [['rgba(120,145,165,.35)', 900, 5], ['rgba(255,255,255,.8)', 900, 5]] : city || sand ? [['rgba(40,32,20,.22)', 1700, 1.4], ['rgba(255,244,214,.24)', 1500, 1.4]] : [[tone(MP.g, -.36) + '78', 2100, 3], [tone(MP.g, .32) + '88', 1700, 3]]) {
    g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); // kar dalgası, çakıl ya da ot
    for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); snow ? g.lineTo(x + l + rnd() * 5, y + mid(2)) : g.lineTo(x + mid(l), y - l * (.4 + rnd() * .6)); }
    g.stroke();
  }

  // tepe: ışık alan ve gölgede kalan yamaç, eteğinde harita taraması
  if (MP.hill) {
    const { x, y, r } = MP.hill;
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
    blot(g, x + r * .55, y + r * .6, r * 1.05, '38,30,12', .34); blot(g, x - r * .3, y - r * .36, r * .95, '255,248,216', .42); g.restore();
    g.strokeStyle = 'rgba(70,54,26,.32)'; g.lineWidth = 1.1;
    for (let k = 1; k <= 3; k++) { g.beginPath(); g.ellipse(x - 3 + k, y - 4 + k * 1.6, r * k / 4, r * k / 4 * .86, .2, 0, 7); g.stroke(); }
    g.beginPath(); for (let a = 0; a < Math.PI * 2; a += .085) { const l = r - 6 - (a * 100 % 7); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.stroke();
  }

  // yollar: bütün yollar kat kat çizilir ki kavşaklar birbirine karışsın
  const rc = MP.rc || ['#857552', '#c4b089'], paths = f => MP.roads.forEach(p => { g.beginPath(); p.forEach(q => g.lineTo(...q)); f(); g.stroke(); });
  for (const [c, w, a] of [[rc[0], 24, .22], [rc[0], 19, .85], [rc[1], 15, 1], ...city ? [[tone(rc[1], .14), 10, .5]] : [[tone(rc[1], -.26), 9.5, .55], [tone(rc[1], .1), 5.5, .9]]]) paths(() => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; });
  g.globalAlpha = 1;
  for (const p of MP.roads) for (let i = 1; i < p.length; i++) { // taş, çamur ve parke izleri
    const [x1, y1] = p[i - 1], [x2, y2] = p[i], n = Math.hypot(x2 - x1, y2 - y1) * (city ? 1.1 : .7);
    for (let k = 0; k < n; k++) { const t = rnd(); g.fillStyle = k % 2 ? 'rgba(35,26,14,.24)' : 'rgba(255,246,222,.26)'; g.fillRect(x1 + (x2 - x1) * t + mid(14), y1 + (y2 - y1) * t + mid(14), 1.8, 1.2); }
  }

  // düz açıklıklar: pist, kort [x, y, w, h, renk]
  (MP.strip || []).forEach(([x, y, w, h, c]) => {
    g.fillStyle = tone(c, -.35); g.globalAlpha = .5; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.globalAlpha = 1; g.fillStyle = c; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < 14; i++) blot(g, x + rnd() * w, y + rnd() * h, 14 + rnd() * 26, i % 2 ? '60,48,28' : '255,250,230', .2);
    g.restore();
    g.strokeStyle = 'rgba(250,245,225,.6)'; g.lineWidth = 1.5; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
    g.setLineDash([12, 9]); line(g, [x + 8, y + h / 2], [x + w - 8, y + h / 2]); g.setLineDash([]);
  });

  // nehir ve köprüler (ice: donmuş): kıyıda sığ, ortada derin
  if (MP.river) {
    const R = MP.river, bank = MP.bank || (city ? '#6f6a60' : '#6f7446'), y0 = Math.min(...R.p.map(p => p[1]));
    for (const [c, w, a] of [[tone(bank, -.25), 17, .35], [bank, 11, 1], [tone(bank, .22), 5, .8], ...R.ice ? [['#e9f1f5', 1, 1], ['#bccfd9', -5, 1], ['#a9c1ce', -R.w * .4, .7]] : [['#a9c4c4', 1, .9], ['#6d9aa8', -3, 1], ['#4f8098', -8, 1], ['#3f6d88', -R.w * .42, .85], ['#34607c', -R.w * .7, .7]]]) {
      if (R.w + w <= 0) continue;
      smooth(g, R.p); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = R.w + w; g.stroke();
    }
    g.globalAlpha = 1; g.lineWidth = 1.1;
    for (let i = 0; i < R.w * 2.6; i++) { // dalgacıklar ya da buz çatlakları
      const x = rnd() * W, o = mid(R.w - 9), y = riverY(x) + o, l = R.ice ? 6 + rnd() * 16 : 5 + rnd() * 11, x2 = Math.min(W, x + l);
      if (y < y0 - R.w) continue;
      g.strokeStyle = R.ice ? (i % 3 ? 'rgba(255,255,255,.6)' : 'rgba(80,115,140,.45)') : i % 3 ? 'rgba(220,238,242,.3)' : 'rgba(18,44,62,.3)';
      g.beginPath(); g.moveTo(x, y); R.ice ? g.lineTo(x2, y + mid(14)) : g.quadraticCurveTo(x + l / 2, y - 1.8, x2, riverY(x2) + o); g.stroke();
    }
    R.br.forEach(x => {
      const y = riverY(x), L = R.w + 28, t = y - L / 2, c = city ? '#99917f' : '#9c8058';
      g.fillStyle = 'rgba(8,16,22,.42)'; g.fillRect(x - 13, t + 6, 41, L - 4);
      g.fillStyle = tone(c, -.5); g.fillRect(x - 20, t, 40, L);
      for (let k = 0; k < L; k += 4) { g.fillStyle = tone(c, mid(.26)); g.fillRect(x - 17, t + k, 34, Math.min(3.4, L - k)); } // döşeme tahtaları
      for (const q of [-19, 16]) { g.fillStyle = tone(c, -.3); g.fillRect(x + q, t - 2, 3.4, L + 4); g.fillStyle = tone(c, .3); g.fillRect(x + q, t - 2, 1.2, L + 4); }
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x - 9, t, 4, L); g.fillRect(x + 5, t, 4, L);
    });
  }

  // mayın tarlaları
  (MP.mines || []).forEach(([x, y, w, h]) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = 'rgba(150,84,34,.2)'; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(96,46,18,.26)'; g.lineWidth = 2.4;
    for (let k = -h; k < w; k += 11) line(g, [x + k, y + h], [x + k + h, y]);
    for (let i = 0; i < w * h / 420; i++) { const px = x + 4 + rnd() * (w - 8), py = y + 4 + rnd() * (h - 8); disc(g, px + .8, py + 1, 2.3, 'rgba(0,0,0,.22)'); disc(g, px, py, 2.1, 'rgba(92,72,44,.75)'); }
    g.restore();
    g.strokeStyle = '#4a3620'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); // dikenli tel
    g.beginPath(); for (let k = 5; k < w; k += 8) for (const q of [y, y + h]) { g.moveTo(x + k - 2, q - 2); g.lineTo(x + k + 2, q + 2); g.moveTo(x + k + 2, q - 2); g.lineTo(x + k - 2, q + 2); } g.stroke();
    for (let k = x + 14; k < x + w - 6; k += 44) { // uyarı levhası
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(k - 3.5, y - 7, 11, 10); g.fillStyle = '#d9b93a'; g.fillRect(k - 5, y - 9, 11, 9.5); g.strokeStyle = '#2c2010'; g.lineWidth = .9; g.strokeRect(k - 5, y - 9, 11, 9.5);
      g.fillStyle = '#2c2010'; g.fillRect(k - .2, y - 7.4, 1.5, 3.8); g.fillRect(k - .2, y - 2.6, 1.5, 1.4);
    }
  });

  // çitler (bocage): toprak set üstünde çalı
  MP.hedges.forEach(([x1, y1, x2, y2]) => {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 5), at = i => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n];
    g.strokeStyle = 'rgba(12,20,8,.34)'; g.lineWidth = 13; line(g, [x1 + 3, y1 + 4], [x2 + 3, y2 + 4]);
    g.strokeStyle = '#5a5034'; g.lineWidth = 12; line(g, [x1, y1], [x2, y2]);
    for (const [t, r, o, l] of [['#22371a', 5.6, 0, 1], ['', 4.7, -.7, 1], ['#6f9448', 1.9, -2.2, .7]]) for (let i = 0; i <= n; i++) {
      if (rnd() > l) continue;
      const [x, y] = at(i); disc(g, x + mid(3.4) + o, y + mid(3.4) + o, r + mid(1.6), t || ['#44662e', '#4e7335', '#3c5c29'][i % 3]);
    }
  });

  // ormanlar: gölgeli zemin, sonra kuzeyden güneye ağaçlar
  const kind = MP.palm ? 'palm' : MP.pine ? 'pine' : 'leaf', tcol = { palm: ['#4f8038', '#5c8c3e', '#447433'], pine: ['#35563f', '#3d6048', '#2e4b38'], leaf: ['#557a3e', '#618746', '#4a6d38'] }[kind];
  MP.forests.forEach(([fx, fy, fr]) => {
    const k = g.createRadialGradient(fx, fy, fr * .55, fx + 2, fy + 3, fr + 7);
    k.addColorStop(0, 'rgba(24,38,18,.82)'); k.addColorStop(.75, 'rgba(24,38,18,.6)'); k.addColorStop(1, 'rgba(24,38,18,0)'); g.fillStyle = k; g.beginPath(); g.arc(fx + 2, fy + 3, fr + 7, 0, 7); g.fill();
    const L = [];
    for (let i = 0; i < fr * 1.35; i++) { const a = rnd() * 7, d = Math.sqrt(rnd()) * fr * .93; L.push([fx + Math.cos(a) * d, fy + Math.sin(a) * d, 5.5 + rnd() * 5.5, i]); }
    L.sort((a, b) => a[1] - b[1]).forEach(([x, y, r, i]) => tree(g, rnd, x, y, r, kind === 'palm' && i % 3 ? 'leaf' : kind, tcol[i % 3], snow));
  });

  MP.houses.forEach(h => house(g, MP.hs, rnd, h));

  // harita yazıları
  g.font = 'italic 600 16px Saira, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.4;
  MP.labels.forEach(([t, x, y]) => { g.strokeStyle = snow ? 'rgba(255,255,255,.7)' : 'rgba(247,240,216,.62)'; g.strokeText(t, x, y); g.fillStyle = '#2a241b'; g.fillText(t, x, y); });

  // ışık: kuzeybatı sıcak, kenarlar koyu
  const sun = g.createLinearGradient(0, 0, W, H); sun.addColorStop(0, 'rgba(255,238,190,.13)'); sun.addColorStop(.5, 'rgba(255,238,190,0)'); sun.addColorStop(1, 'rgba(16,22,44,.15)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
  const vig = g.createRadialGradient(W / 2, H / 2, H * .34, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(20,18,10,0)'); vig.addColorStop(1, 'rgba(20,18,10,.3)'); g.fillStyle = vig; g.fillRect(0, 0, W, H);
}

export function resetDecals() { dg.setTransform(1, 0, 0, 1, 0, 0); dg.drawImage(tc, 0, 0); dg.setTransform(2, 0, 0, 2, 0, 0); }
export function setMap(m) { S.MP = MAPS[m]; bake(); resetDecals(); }
// Kalıcı yanık izi: ortası koyu, kenarı yumuşak. c: 'rgba(…)'
export function stamp(x, y, r, c) {
  const k = dg.createRadialGradient(x, y, 0, x, y, r * 1.25);
  k.addColorStop(0, c); k.addColorStop(.6, c); k.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
  dg.fillStyle = k; dg.beginPath(); dg.arc(x, y, r * 1.25, 0, 7); dg.fill();
}
