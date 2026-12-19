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

/* zemin çizimi */
function smooth(g, p) {
  g.beginPath(); g.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  g.lineTo(...p[p.length - 1]);
}

function house(g, hs, rnd, [x, y, w, h, k]) {
  const st = k || hs || 'roof';
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 4, y + 4, w, h);
  if (st === 'bunker') {
    g.fillStyle = '#5a4a33'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill();
    g.strokeStyle = '#c9b287'; g.lineWidth = 4; g.setLineDash([4, 2]); g.stroke(); g.setLineDash([]);
    return;
  }
  if (st === 'ruin' || st === 'dome') {
    g.fillStyle = '#5f584e'; g.fillRect(x, y, w, h); g.fillStyle = '#8f877a'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    for (let i = 0; i < w * h / 220; i++) { g.fillStyle = 'rgba(40,36,30,.55)'; g.fillRect(x + 2 + rnd() * (w - 10), y + 2 + rnd() * (h - 10), 4 + rnd() * 6, 3 + rnd() * 5); }
    for (let i = 0; i < 10; i++) { g.fillStyle = rnd() < .5 ? '#a39a8a' : '#5f584e'; g.fillRect(x - 5 + rnd() * (w + 10), y - 5 + rnd() * (h + 10), 2 + rnd() * 3, 2 + rnd() * 3); }
    if (st === 'dome') {
      const cx = x + w / 2, cy = y + h / 2, r = h * .36;
      g.fillStyle = '#6f685c'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.strokeStyle = '#3e3a33'; g.lineWidth = 1.5; g.stroke();
      for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a * Math.PI / 4) * r, cy + Math.sin(a * Math.PI / 4) * r); g.stroke(); }
    }
    return;
  }
  const snow = st === 'snow', hut = st === 'hut';
  g.fillStyle = snow ? '#6b5444' : hut ? '#7d6636' : '#8c4b38'; g.fillRect(x, y, w, h);
  g.fillStyle = snow ? '#f2f4f4' : hut ? '#b49a58' : '#a95f45'; g.fillRect(x, y, w, h / 2);
  if (snow) { g.fillStyle = '#dde2e2'; g.fillRect(x, y + h / 2, w, h / 2 - 2); }
  g.strokeStyle = snow ? '#8d8a86' : hut ? '#4f4022' : '#5c3024'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
  g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
  g.fillStyle = '#6b5a4a'; g.fillRect(x + w * .7, y + 2, 4, 5);
}

export function bake() {
  const MP = S.MP, g = tc.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
  let s = MP.seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  // zemin ve tarlalar
  g.globalAlpha = 1; g.fillStyle = MP.g; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    g.save(); g.translate(rnd() * W, rnd() * H); g.rotate((rnd() - .5) * MP.rot);
    const w = 90 + rnd() * 100, h = 60 + rnd() * 70;
    g.globalAlpha = .75; g.fillStyle = MP.fc[i % 5]; g.fillRect(-w / 2, -h / 2, w, h);
    g.globalAlpha = .1; g.strokeStyle = '#3d4a28'; g.lineWidth = 1;
    for (let k = -h / 2 + 3; k < h / 2; k += 6) { g.beginPath(); g.moveTo(-w / 2, k); g.lineTo(w / 2, k); g.stroke(); }
    g.restore();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(40,40,20,.1)' : 'rgba(255,250,220,.08)'; g.fillRect(rnd() * W, rnd() * H, 1.6, 1.6); }

  // tepe
  if (MP.hill) {
    const { x, y, r } = MP.hill, gr = g.createRadialGradient(x, y - 10, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,245,200,.28)'); gr.addColorStop(1, 'rgba(255,245,200,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(80,66,38,.35)'; g.lineWidth = 1.2;
    for (let k = 1; k <= 4; k++) { g.beginPath(); g.ellipse(x, y + k * 2, r * k / 4, r * k / 4 * .82, 0, 0, 7); g.stroke(); }
  }

  // yollar
  g.lineCap = g.lineJoin = 'round';
  const rc = MP.rc || ['#857552', '#c4b089'];
  MP.roads.forEach(p => {
    g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q));
    g.strokeStyle = rc[0]; g.lineWidth = 19; g.stroke(); g.strokeStyle = rc[1]; g.lineWidth = 14; g.stroke();
    g.strokeStyle = 'rgba(60,50,35,.3)'; g.lineWidth = 1.5; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]);
  });

  // düz açıklıklar: pist, kort [x, y, w, h, renk]
  (MP.strip || []).forEach(([x, y, w, h, c]) => {
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = c; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(250,245,225,.55)'; g.lineWidth = 1.5; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
    g.setLineDash([12, 9]); g.beginPath(); g.moveTo(x + 8, y + h / 2); g.lineTo(x + w - 8, y + h / 2); g.stroke(); g.setLineDash([]);
  });

  // nehir ve köprüler (ice: donmuş)
  if (MP.river) {
    const R = MP.river; smooth(g, R.p);
    g.strokeStyle = MP.bank || (MP.hs === 'ruin' ? '#6f6a60' : '#5d7646'); g.lineWidth = R.w + 12; g.stroke();
    g.strokeStyle = R.ice ? '#b3c8d2' : '#4a7698'; g.lineWidth = R.w; g.stroke();
    g.strokeStyle = R.ice ? '#d3e0e6' : '#6f9dbd'; g.lineWidth = R.w * .5; g.stroke();
    g.strokeStyle = 'rgba(220,235,245,.35)'; g.lineWidth = 1.5; g.setLineDash([10, 14]); g.stroke(); g.setLineDash([]);
    R.br.forEach(x => {
      const y = riverY(x), L = R.w + 28;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 16, y - L / 2 + 4, 38, L);
      g.fillStyle = '#6d5a43'; g.fillRect(x - 20, y - L / 2, 40, L);
      g.fillStyle = MP.hs === 'ruin' ? '#9a9284' : '#a08866'; g.fillRect(x - 16, y - L / 2, 32, L);
      g.strokeStyle = 'rgba(60,50,40,.6)'; g.lineWidth = 1;
      for (let k = -L / 2 + 2; k < L / 2; k += 4) { g.beginPath(); g.moveTo(x - 16, y + k); g.lineTo(x + 16, y + k); g.stroke(); }
    });
  }

  // mayın tarlaları
  (MP.mines || []).forEach(([x, y, w, h]) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = 'rgba(140,100,50,.2)'; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(90,60,30,.28)'; g.lineWidth = 1;
    for (let k = -h; k < w; k += 9) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h, y); g.stroke(); }
    g.restore();
    g.strokeStyle = '#6b4e2a'; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.strokeRect(x + .5, y + .5, w - 1, h - 1); g.setLineDash([]);
    for (let k = x + 12; k < x + w - 6; k += 40) {
      g.fillStyle = '#e0c040'; g.beginPath(); g.moveTo(k, y - 7); g.lineTo(k + 5, y + 2); g.lineTo(k - 5, y + 2); g.closePath(); g.fill();
      g.strokeStyle = '#3a2a14'; g.stroke();
    }
  });

  // çitler (bocage)
  MP.hedges.forEach(([x1, y1, x2, y2]) => {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 5);
    g.strokeStyle = '#5d5236'; g.lineWidth = 12; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t + (rnd() - .5) * 3, y = y1 + (y2 - y1) * t + (rnd() - .5) * 3, r = 4.5 + rnd() * 2.5;
      g.fillStyle = '#253a1c'; g.beginPath(); g.arc(x + 2, y + 2, r, 0, 7); g.fill();
      g.fillStyle = ['#46672f', '#507436', '#3f5f2b'][i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (rnd() < .45) { g.fillStyle = '#6d9146'; g.beginPath(); g.arc(x - 1.5, y - 1.5, r * .4, 0, 7); g.fill(); }
    }
  });

  // ormanlar
  const tcol = MP.palm ? ['#3f6b34', '#4a7a3a', '#35602e'] : MP.pine ? ['#2f4a3a', '#355443', '#29412f'] : ['#4f7040', '#5a7c46', '#46663a'],
    thl = MP.hs === 'snow' ? 'rgba(255,255,255,.55)' : MP.pine ? 'rgba(150,190,150,.25)' : 'rgba(190,210,140,.25)';
  MP.forests.forEach(([fx, fy, fr]) => {
    g.fillStyle = 'rgba(30,45,20,.45)'; g.beginPath(); g.arc(fx + 4, fy + 5, fr, 0, 7); g.fill();
    g.fillStyle = MP.pine ? '#263d2f' : '#3a5530'; g.beginPath(); g.arc(fx, fy, fr, 0, 7); g.fill();
    for (let i = 0; i < fr * 1.7; i++) {
      const a = rnd() * 7, d = Math.sqrt(rnd()) * fr * .95, x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d, r = 5 + rnd() * 6;
      g.fillStyle = '#1d3022'; g.beginPath(); g.arc(x + 2, y + 2, r, 0, 7); g.fill();
      g.fillStyle = tcol[i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (MP.palm && i % 3 === 0) { // palmiye: yıldız biçimli yapraklar
        g.strokeStyle = '#8fb45a'; g.lineWidth = 1.6;
        for (let k = 0; k < 7; k++) { const b = a + k * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * r * 1.15, y + Math.sin(b) * r * 1.15); g.stroke(); }
        continue;
      }
      g.fillStyle = thl; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .45, 0, 7); g.fill();
    }
  });

  // binalar ve etiketler
  MP.houses.forEach(h => house(g, MP.hs, rnd, h));
  g.font = 'italic 600 17px Saira, sans-serif'; g.textAlign = 'center';
  MP.labels.forEach(([t, x, y]) => {
    g.fillStyle = 'rgba(240,235,220,.45)'; g.fillText(t, x + 1, y + 1);
    g.fillStyle = 'rgba(43,38,32,.75)'; g.fillText(t, x, y);
  });
}

export function resetDecals() { dg.setTransform(1, 0, 0, 1, 0, 0); dg.drawImage(tc, 0, 0); dg.setTransform(2, 0, 0, 2, 0, 0); }
export function setMap(m) { S.MP = MAPS[m]; bake(); resetDecals(); }
export function stamp(x, y, r, c) { dg.fillStyle = c; dg.beginPath(); dg.arc(x, y, r, 0, 7); dg.fill(); }
