// Arayüz: menüler, üst bilgi, butonlar ve dokunma girişi.
import { S, toast } from './state.js';
import { W, H } from './units.js';
import { F } from './factions.js';
import { MAPS } from './maps.js';
import { setMap } from './terrain.js';
import { newGame, useAb } from './game.js';
import { cv } from './render.js';

const $ = i => document.getElementById(i);
const ov = $('ov'), box = $('box'), bP = $('bPause'), bAb = $('bAb');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const uname = u => S.MP.nm?.[u.f]?.[u.t] || F[u.f].u[u.t];

/* üst bilgi */
export function hud() {
  const G = S.G, MP = S.MP;
  if (G.st === 'menu') {
    $('stats').textContent = 'Taraf ve cephe seç'; $('info').textContent = '';
    $('capl').textContent = 'Hedef'; $('capf').style.width = '0'; $('capn').textContent = '%0'; bAb.hidden = true;
    return;
  }
  const P = G.U.filter(u => u.s === 'p').length, E = G.U.filter(u => u.s === 'e').length, s = Math.round(G.t);
  $('stats').innerHTML = `${esc(F[G.pf].n)} <b>${P}</b> · ${esc(F[G.ef].n)} <b>${E}</b> · <b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>`;
  $('capl').textContent = MP.obj; $('capf').style.width = G.cap * 100 + '%'; $('capn').textContent = '%' + Math.round(G.cap * 100);

  const ab = F[G.pf].ab, cd = Math.ceil(G.ab.p);
  bAb.hidden = false;
  bAb.textContent = S.aim ? 'Hedefe dokun · iptal için bas' : ab.n + (cd > 0 ? ` · ${cd} sn` : ' · hazır');
  bAb.disabled = cd > 0 && !S.aim; bAb.classList.toggle('pri', cd <= 0 && !S.aim); bAb.classList.toggle('on', S.aim);

  const cnt = {};
  G.U.forEach(u => { if (S.sel.has(u.id)) { const n = uname(u); cnt[n] = (cnt[n] || 0) + 1; } });
  const e = Object.entries(cnt);
  $('info').textContent = e.length ? 'Seçili: ' + e.map(([n, c]) => c + ' × ' + n).join(' · ')
    : 'Seçmek için birliğe dokun; sonra yürümek için haritaya, saldırmak için düşmana dokun.';
}

/* katman ekranları */
export function show(h, p, btns) {
  box.innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="btns">${btns.map(([l, a, pri]) => `<button data-a="${a}"${pri ? ' class="pri"' : ''}>${esc(l)}</button>`).join('')}</div>`;
  ov.hidden = false; box.scrollTop = 0;
}

function blank(m) {
  S.G = { m, U: [], wr: [], zones: [], st: 'menu', t: 0, cap: 0, ur: { p: 0, e: 0 } };
  S.paused = true; S.aim = false; S.sel.clear(); S.fx = []; S.msg.l = 0;
  setMap(m);
}

export function menu() {
  blank(S.G?.m || 'pro');
  box.innerHTML = '<h2>Tarafını seç</h2><p>Her ordunun kendine özgü birlikleri, güçlü yanları ve bir özel yeteneği var.</p>' +
    Object.entries(F).map(([k, f]) => {
      const nm = Object.values(MAPS).filter(m => m.s.includes(k)).length;
      return `<section class="mc" style="--c:${f.c[0]}"><h3>${esc(f.n)}<small>${nm} cephe</small></h3>` +
        `<ul>${f.tr.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p><b>${esc(f.ab.n)}:</b> ${esc(f.ab.d)}</p>` +
        `<div class="btns"><button data-pf="${k}">${esc(f.n)} ile oyna</button></div></section>`;
    }).join('');
  ov.hidden = false; box.scrollTop = 0; S.hudT = 0;
}

function maps(f) {
  const list = Object.entries(MAPS).filter(([, m]) => m.s.includes(f));
  blank(list[0][0]);
  box.innerHTML = `<h2>${esc(F[f].n)}: cephe seç</h2><p>Görev her haritada aynı: kuzeydeki hedefi ele geçir ve bayrağın çevresini tut.</p>` +
    list.map(([k, m]) => {
      const ef = m.s.find(s => s !== f);
      return `<section class="mc" data-m="${k}" style="--c:${F[ef].c[0]}"><h3>${esc(m.n)}<small>${esc(m.y)}</small></h3><p>${esc(m.b)}</p>` +
        `<p><b>Karşı taraf:</b> ${esc(F[ef].n)} · <b>Hedef:</b> ${esc(m.obj)}</p>` +
        `<div class="btns"><button class="pri" data-m="${k}" data-f="${f}">Savaşa başla</button></div></section>`;
    }).join('') +
    '<div class="btns"><button data-a="menu">Geri</button></div>';
  ov.hidden = false; box.scrollTop = 0;
}

function play(m, f) {
  S.G = newGame(m, f); setMap(m); S.sel.clear(); S.fx = []; S.aim = false; S.paused = false;
  ov.hidden = true; bP.textContent = 'Duraklat'; bP.classList.remove('on');
  toast(`Hedef: ${S.MP.obj}. Bayrağın çevresini temizle ve tut.`); S.hudT = 0;
}

export function endScreen() {
  const G = S.G, s = Math.round(G.t), left = G.U.filter(u => u.s === 'p').length;
  show(G.win ? 'Hedef ele geçirildi!' : 'Cephe çöktü',
    G.win ? `${S.MP.obj} artık ${F[G.pf].n} elinde. Süre: ${Math.floor(s / 60)} dk ${s % 60} sn. Ayakta kalan birlik: ${left}.`
      : 'Bütün birlikler kaybedildi. Topçuyu geride tut, tanksavar toplarını önce piyadeyle temizle ve özel yeteneği doğru anda kullan.',
    [['Tekrar oyna', 'again', 1], ['Menü', 'menu']]);
}

/* menüde haritayı önizle */
function preview(e) {
  const s = e.target.closest('[data-m]');
  if (s && S.G.st === 'menu' && S.MP !== MAPS[s.dataset.m]) { S.G.m = s.dataset.m; setMap(S.G.m); }
}
box.addEventListener('pointerover', preview);
box.addEventListener('focusin', preview);

box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pf) return maps(b.dataset.pf);
  if (b.dataset.f) return play(b.dataset.m, b.dataset.f);
  const a = b.dataset.a;
  if (a === 'go') { S.paused = false; ov.hidden = true; bP.textContent = 'Duraklat'; bP.classList.remove('on'); }
  else if (a === 'again') play(S.G.m, S.G.pf);
  else if (a === 'menu') menu();
});

/* butonlar */
bP.onclick = () => {
  if (S.G.st !== 'play' || !ov.hidden) return;
  S.paused = !S.paused; S.aim = false;
  bP.textContent = S.paused ? 'Devam' : 'Duraklat'; bP.classList.toggle('on', S.paused); S.hudT = 0;
};
bAb.onclick = () => {
  if (S.G.st !== 'play' || S.paused) return;
  if (S.aim) S.aim = false;
  else if (S.G.ab.p <= 0) {
    if (F[S.G.pf].ab.aim) { S.aim = true; toast('Yeteneği kullanmak için haritaya dokun.'); }
    else useAb('p');
  }
  S.hudT = 0;
};
$('bAll').onclick = () => { S.G.U.forEach(u => u.s === 'p' && S.sel.add(u.id)); S.hudT = 0; };
$('bClr').onclick = () => { S.sel.clear(); S.hudT = 0; };
$('bMenu').onclick = () => menu();

/* dokunma: seç, yürü, saldır, yetenek hedefi */
cv.addEventListener('pointerdown', e => {
  const G = S.G;
  if (G.st !== 'play' || S.paused) return;
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (S.aim) { S.aim = false; useAb('p', x, y); S.hudT = 0; return; }

  let best = null, bd = 30;
  for (const u of G.U) { const d = Math.hypot(u.x - x, u.y - y); if (d < bd) { bd = d; best = u; } }
  if (best && best.s === 'p') { S.sel.has(best.id) ? S.sel.delete(best.id) : S.sel.add(best.id); S.hudT = 0; return; }

  const sel = G.U.filter(u => S.sel.has(u.id));
  if (!sel.length) return;
  if (best && best.s === 'e') {
    sel.forEach(u => u.tg = best.id);
    S.fx.push({ k: 'p', x: best.x, y: best.y, vx: 0, vy: 0, l: .4, m: .4, c: '#e2583a', r: 14 });
    return;
  }
  // seçili birlikleri hedef noktanın çevresine dizilişle gönder
  const n = sel.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
  sel.sort((a, b) => a.x - b.x).forEach((u, i) => {
    u.tg = 0;
    u.tx = Math.max(10, Math.min(W - 10, x + ((i % cols) - (cols - 1) / 2) * 24));
    u.ty = Math.max(10, Math.min(H - 10, y + (Math.floor(i / cols) - (rows - 1) / 2) * 24));
  });
  S.fx.push({ k: 'p', x, y, vx: 0, vy: 0, l: .4, m: .4, c: '#f2e6b8', r: 6 });
});
