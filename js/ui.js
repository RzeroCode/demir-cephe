// Arayüz: menüler, üst bilgi, butonlar ve dokunma girişi.
import { S, toast } from './state.js';
import { W, H, ST } from './units.js';
import { F } from './factions.js';
import { MAPS, LVL, fronts, task } from './maps.js';
import { setMap } from './terrain.js';
import { newGame, useAb } from './game.js';
import { PEDIA, roster } from './pedia.js';
import { cv, portrait, badge, resize, toMap, panCam, zoomCam } from './render.js';
import { snd, unlock, power, muted, toggleMute } from './sound.js';
import { music } from './music.js';

const $ = i => document.getElementById(i);
const ov = $('ov'), box = $('box'), bP = $('bPause'), bAb = $('bAb'), tst = $('toast');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dec = x => String(+x.toFixed(1)).replace('.', ',');
const GR = { inf: ['inf', 'mg'], arm: ['tank', 'hvy', 'td'], art: ['art', 'at'] };
const group = k => S.G.U.filter(u => u.s === 'p' && u.t !== 'trk' && (k === 'all' || GR[k].includes(u.t)));
const isSel = g => g.length > 0 && g.length === S.sel.size && g.every(u => S.sel.has(u.id));
const sndL = () => 'Ses: ' + (muted() ? 'kapalı' : 'açık');

/* üst bilgi */
export function hud() {
  const G = S.G, MP = S.MP;
  tst.hidden = S.msg.l <= 0;
  if (tst.textContent !== S.msg.t) tst.textContent = S.msg.t;
  if (G.st === 'menu') return;
  const P = G.U.filter(u => u.s === 'p' && u.t !== 'trk').length, E = G.U.filter(u => u.s === 'e').length;
  const end = MP.hold || MP.lim, s = end ? Math.max(0, Math.ceil(end - G.t)) : Math.round(G.t), X = MP.exit, two = MP.flag2;
  $('stats').innerHTML = `${esc(F[G.pf].n)} <b>${P}</b> · ${esc(F[G.ef].n)} <b>${E}</b> · ${end ? 'Kalan ' : ''}<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>`;
  // çubuk: bayrağı alma payı (savunmada düşmanın payı, kırmızı), iki bayrakta ortalaması, çıkışta ulaşan birlik
  const q = X ? G.out / X.n : G.cap.reduce((a, c) => a + c, 0) / G.cap.length;
  $('capl').textContent = X ? (X.trk ? 'Ulaşan kamyon' : 'Çıkan birlik') : two ? `${two.n} ve ${MP.obj}` : MP.hold ? `${MP.obj}: düşman payı` : MP.obj;
  $('capf').style.width = Math.min(1, q) * 100 + '%'; $('capf').classList.toggle('foe', !!MP.hold);
  $('capn').textContent = X ? `${G.out}/${X.n}` : two ? `${G.own.filter(Boolean).length}/2` : '%' + Math.round(q * 100);

  const ab = F[G.pf].ab, cd = Math.ceil(G.ab.p);
  bAb.textContent = S.aim ? 'Hedefe dokun\nya da vazgeç' : ab.n + (cd > 0 ? `\n${cd} sn` : '\nhazır');
  bAb.disabled = cd > 0 && !S.aim; bAb.classList.toggle('pri', cd <= 0 && !S.aim); bAb.classList.toggle('on', S.aim);

  document.querySelectorAll('[data-g]').forEach(b => {
    const g = group(b.dataset.g), on = isSel(g);
    b.disabled = !g.length; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  });

  const cnt = {};
  G.U.forEach(u => { if (S.sel.has(u.id)) { cnt[u.n] = (cnt[u.n] || 0) + 1; } });
  const e = Object.entries(cnt);
  $('info').textContent = e.length ? 'Seçili: ' + e.map(([n, c]) => c + ' × ' + n).join(' · ')
    : 'Birlik ya da grup seç, sonra haritaya veya düşmana dokun.';
}

/* katman ekranları */
export function show(h, p, btns) {
  ov.className = '';
  box.innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="btns">${btns.map(([l, a, pri]) => `<button data-a="${a}"${pri ? ' class="pri"' : ''}>${esc(l)}</button>`).join('')}</div>`;
  ov.hidden = false; box.scrollTop = 0;
}

function blank(m) {
  S.G = { m, U: [], wr: [], zones: [], st: 'menu', t: 0, cap: [], ur: { p: 0, e: 0 } };
  S.paused = true; S.aim = false; S.sel.clear(); S.fx = []; S.msg.l = 0;
  setMap(m);
  document.body.classList.add('inmenu'); S.cam.x = W / 2; S.cam.y = 0; resize();
  if (S.MP.hold) S.cam.y = S.MP.flag.y + 270; // güneydeki bayrak, alttaki panelin üstünde görünsün
}

let army = null; // son seçilen ordu: menü müziği onun marşı
export function menu() {
  music(army);
  blank(S.G?.m || 'pro');
  box.innerHTML = '<div class="top"><h1>Demir Cephe</h1><button data-a="help">Nasıl oynanır?</button></div><div class="top"><h2>Tarafını seç</h2><button data-a="pedia" data-f="su">Ansiklopedi</button><button data-a="snd">' + sndL() + '</button></div><div class="armies">' +
    Object.entries(F).filter(([, f]) => !f.ally).map(([k, f]) => `<button class="army" data-f="${k}" style="--c:${f.c[0]}"><b>${esc(f.n)}</b><em>${esc(f.ab.n)}</em><span>${esc(f.tr)}</span></button>`).join('') + '</div>';
  ov.className = 'full'; ov.hidden = false; box.scrollTop = 0; S.hudT = 0;
}

function help() {
  box.innerHTML = '<h2>Nasıl oynanır?</h2>' + [
    ['Kontroller', 'Birliğe dokun ya da alttaki düğmelerle grup seç. Yürümek için haritaya, saldırmak için düşmana dokun. Seçili gruba yeniden basarsan seçim kalkar.'],
    ['Harita', 'Kaydırmak için tek parmağınla sürükle, yakınlaştırmak için iki parmağını aç.'],
    ['Birlikler', 'Tank piyadeyi ezer; tanksavar ve tank avcısı tankı deler. Makineli tüfek piyadeyi biçer ama zırha işlemez. Topçu uzağa atar, yakına ateş edemez.'],
    ['Görevler', 'Çoğu cephede bayrağı alırsın. Savunmada bayrağı süre bitene kadar korur, konvoyda kamyonların yolunu açar, kuşatmada birliklerini kuzeye çıkarırsın.'],
    ['Arazi', 'Orman, çit ve binalar korur ama araçları yavaşlatır. Tepedeki birliğin menzili %20 artar. Karda herkes yavaşlar; mayın tarlalarına girme, geçitleri kullan.']
  ].map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('') + '<div class="btns"><button class="pri" data-a="menu">Geri</button></div>';
  box.scrollTop = 0;
}

// Ansiklopedi: ordu, birlik ve seçilen birliğin tarihi bilgisi.
function pedia(f, name) {
  if (!F[f].ally) music(army = f);
  const list = roster(f), u = list.find(q => q.n === name) || list[0], p = PEDIA[f][u.n], st = ST(f, u.t, u.n);
  const tab = (a, on, l) => `<button data-a="pedia" ${a} aria-pressed="${on}"${on ? ' class="on"' : ''}>${l}</button>`;
  // üstte ordu sekmeleri; seçilen ordunun birlikleri sekmeye bağlı kutuda, sınıfına göre ayrılmış
  box.innerHTML = `<div class="top"><h2><small>Ansiklopedi</small>${esc(F[f].n)}</h2><button data-a="menu">Geri</button></div>` +
    `<div class="tabs" style="--c:${F[f].c[0]}">` + Object.entries(F).map(([k, x]) => tab(`data-f="${k}" aria-label="${esc(x.n)}"`, k === f, `<canvas width="72" height="48" aria-hidden="true"></canvas>${esc(x.sh)}`)).join('') + '</div><div class="roster">' +
    [['Piyade', GR.inf], ['Zırhlı araçlar', GR.arm], ['Toplar ve kamyon', [...GR.art, 'trk']]].map(([h, ts]) => [h, list.filter(q => ts.includes(q.t))]).filter(([, l]) => l.length).map(([h, l]) =>
      `<h4>${l.some(q => q.t === 'trk') || h[0] !== 'T' ? h : 'Toplar'}</h4><div class="units">` + l.map(q => tab(`data-f="${f}" data-u="${esc(q.n)}"`, q === u, esc(q.n))).join('') + '</div>').join('') + '</div>' +
    `<div class="unit" style="--c:${F[f].c[0]}"><canvas width="288" height="180" aria-hidden="true"></canvas><div><h3>${esc(u.n)}</h3><p>${esc(p.y)}${u.m ? ' · ' + esc(u.m) + ' cephesinde' : ''}</p><p>${esc(p.s)}</p></div></div>` +
    `<p class="txt">${esc(p.d)}</p>` +
    `<p><b>Oyunda:</b> can ${Math.round(st.hp)} · ${st.dmg ? `hasar ${st.salvo > 1 ? st.salvo + ' × ' : ''}${Math.round(st.dmg)} · menzil ${Math.round(st.rng)} · ${dec(st.rof)} saniyede bir atış` : 'silahsız'} · ${st.spd ? 'hız ' + Math.round(st.spd) : 'yerinden oynamaz'}</p>`;
  box.querySelectorAll('.tabs canvas').forEach((c, i) => badge(c, Object.values(F)[i].em));
  portrait(box.querySelector('.unit canvas'), f, u.t, u.n);
  box.querySelector(name ? '.units .on' : '.tabs .on').focus({ preventScroll: true });
}

// Cephe seçimi: seçilen harita arkada önizlenir, ayrıntısı alttaki panelde durur.
function maps(f, sel) {
  music(army = f);
  const list = fronts(f), k = sel || list[0][0], m = MAPS[k], ab = F[f].ab;
  blank(k);
  box.innerHTML = `<h2>${esc(F[f].n)}: cephe seç</h2><div class="chips">` +
    list.map(([q, x]) => `<button data-f="${f}" data-m="${q}" aria-pressed="${q === k}"${q === k ? ' class="on"' : ''}>${esc(x.n)}${task(x)[0] === 'Taarruz' ? '' : `<small>${esc(task(x)[0])}</small>`}</button>`).join('') + '</div>' +
    `<p><b>${esc(m.y)}.</b> ${esc(m.b)}</p><p><b>Karşı taraf:</b> ${esc(F[m.s.find(s => s !== f)].n)} · <b>Zorluk:</b> ${esc(LVL[m.z[f]])}</p><p><b>${esc(task(m)[0])}:</b> ${esc(task(m)[1])}</p>` +
    `<p><b>${esc(ab.n)}:</b> ${esc(ab.d)}</p>` +
    `<div class="btns"><button data-a="menu">Geri</button><button class="pri" data-a="play" data-m="${k}" data-f="${f}">Savaşa başla</button></div>`;
  ov.className = 'sheet'; ov.hidden = false; box.scrollTop = 0;
  if (sel) box.querySelector('.chips .on').focus({ preventScroll: true });
}

function play(m, f) {
  music(null);
  S.G = newGame(m, f); setMap(m); S.sel.clear(); S.fx = []; S.aim = false; S.paused = false;
  ov.hidden = true;
  document.body.classList.remove('inmenu'); S.cam.x = W / 2; S.cam.y = S.MP.hold ? S.MP.flag.y : H; resize();
  if (matchMedia('(pointer:coarse)').matches && !document.fullscreenElement) document.documentElement.requestFullscreen?.()?.catch(() => {}); // iPhone desteklemez
  toast(task(S.MP)[1]); S.hudT = 0;
}

export function endScreen() {
  const G = S.G, MP = S.MP, X = MP.exit, s = Math.round(G.t), left = G.U.filter(u => u.s === 'p' && u.t !== 'trk').length;
  const time = `Süre: ${Math.floor(s / 60)} dk ${s % 60} sn. Ayakta kalan birlik: ${left}.`;
  const [h, p] = G.win
    ? MP.hold ? ['Hat tutuldu!', `${MP.obj} hâlâ ${F[G.pf].n} elinde. ${time}`]
      : X?.trk ? ['Konvoy ulaştı!', `${MP.obj} ikmale kavuştu. ${time}`]
      : X ? ['Kuşatma yarıldı!', `Birliklerin kuzeye çıkmayı başardı. Süre: ${Math.floor(s / 60)} dk ${s % 60} sn.`]
      : ['Hedef ele geçirildi!', `${MP.flag2 ? `${MP.flag2.n} ve ${MP.obj}` : MP.obj} artık ${F[G.pf].n} elinde. ${time}`]
    : G.own[0] && MP.hold ? ['Bayrak düştü', 'Düşman mevziyi ele geçirdi. Bayrağın yanında her zaman birkaç birlik bırak ve yaklaşan düşmana ateşi topla.']
      : G.t >= MP.lim ? ['Süre doldu', 'Hedef zamanında alınamadı. Yan mevzilerle oyalanma; bayrağa giden yolu aç ve oraya yüklen.']
      : X?.trk && left ? ['Konvoy dağıldı', 'Çok fazla kamyon kaybettin. Yolun iki yanını temizle ve birkaç birliği kamyonların yanında tut.']
      : X && left ? ['Kuşatma kapandı', 'Çıkışa yetecek kadar birlik kalmadı. Köprüyü hızlı aç, sonra herkesi birlikte kuzeye yürüt.']
      : ['Cephe çöktü', MP.hold ? 'Bütün birlikler kaybedildi. Siperlerden çıkma; düşmanı tanksavar ve makineli tüfeklerin önüne çek.'
        : 'Bütün birlikler kaybedildi. Topçuyu geride tut, tanksavar toplarını önce piyadeyle temizle ve özel yeteneği doğru anda kullan.'];
  show(h, p, [['Tekrar oyna', 'again', 1], ['Menü', 'menu']]);
}

box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { a, f, m, u } = b.dataset;
  if (a === 'snd') { toggleMute(); b.textContent = sndL(); }
  snd('click');
  if (a === 'pedia') return pedia(f, u);
  if (a === 'play') return play(m, f);
  if (f) return maps(f, m);
  if (a === 'go') { S.paused = false; ov.hidden = true; }
  else if (a === 'again') play(S.G.m, S.G.pf);
  else if (a === 'menu') menu();
  else if (a === 'help') help();
});

/* ses: ilk dokunuşta açılır, sekme arka plana geçince susar */
document.addEventListener('click', unlock, true);
document.addEventListener('visibilitychange', () => power(!document.hidden));

/* butonlar */
bP.onclick = () => {
  if (S.G.st !== 'play' || !ov.hidden) return;
  S.paused = true; S.aim = false; S.hudT = 0; snd('click');
  show('Oyun duraklatıldı', task(S.MP)[1], [['Devam et', 'go', 1], ['Baştan başla', 'again'], [sndL(), 'snd'], ['Menü', 'menu']]);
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
// grup düğmesi sadece o grubu seçer; grup zaten seçiliyse seçimi bırakır
document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
  const g = group(b.dataset.g), on = isSel(g);
  S.sel.clear(); if (!on) g.forEach(u => S.sel.add(u.id));
  S.hudT = 0; snd('sel');
});

/* dokunma: tek parmak sürükleme kaydırır, iki parmak yakınlaştırır, kısa dokunuş emir verir */
const pts = new Map();
let x0 = 0, y0 = 0, moved = false;
cv.addEventListener('pointerdown', e => {
  if (!pts.size) { x0 = e.clientX; y0 = e.clientY; moved = false; } else moved = true;
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  const x = e.clientX, y = e.clientY;
  if (Math.hypot(x - x0, y - y0) > 12) moved = true;
  if (!moved) return;
  const o = [...pts].find(([id]) => id !== e.pointerId)?.[1];
  if (o) {
    const r = cv.getBoundingClientRect();
    panCam((x - p[0]) / 2, (y - p[1]) / 2);
    zoomCam(Math.hypot(x - o[0], y - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1), (x + o[0]) / 2 - r.left, (y + o[1]) / 2 - r.top);
  } else panCam(x - p[0], y - p[1]);
  pts.set(e.pointerId, [x, y]);
});
cv.addEventListener('pointerup', e => { if (pts.delete(e.pointerId) && !moved) tap(e); });
cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); moved = true; });

function tap(e) {
  const G = S.G;
  if (G.st !== 'play' || S.paused) return;
  const r = cv.getBoundingClientRect(), [x, y] = toMap(e.clientX - r.left, e.clientY - r.top);
  if (x < 0 || x > W || y < 0 || y > H) return;
  if (S.aim) { S.aim = useAb('p', x, y) === false; S.hudT = 0; return; }

  let best = null, bd = 22 / S.cam.z; // en az 44 piksellik dokunma alanı
  for (const u of G.U) { const d = Math.hypot(u.x - x, u.y - y); if (d < bd && !(u.s === 'p' && u.t === 'trk')) { bd = d; best = u; } }
  if (best && best.s === 'p') { S.sel.has(best.id) ? S.sel.delete(best.id) : S.sel.add(best.id); S.hudT = 0; snd('sel'); return; }

  const sel = G.U.filter(u => S.sel.has(u.id));
  if (!sel.length) return;
  if (best && best.s === 'e') {
    sel.forEach(u => u.tg = best.id); snd('atk');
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
  snd('move');
  S.fx.push({ k: 'p', x, y, vx: 0, vy: 0, l: .4, m: .4, c: '#f2e6b8', r: 6 });
}
