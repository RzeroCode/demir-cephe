// Arayüz: menüler, üst bilgi, butonlar ve dokunma girişi.
import { S, toast } from './state.js';
import { W, H, ST } from './units.js';
import { F } from './factions.js';
import { MAPS, LVL, fronts, task } from './maps.js';
import { setMap } from './terrain.js';
import { newGame, useAb, callAir } from './game.js';
import { PLANES, ROLE, SQ } from './air.js';
import { PEDIA, AIRPEDIA, roster } from './pedia.js';
import { cv, PAD, portrait, badge, planePic, resize, toMap, panCam, zoomCam } from './render.js';
import { snd, unlock, power, muted, toggleMute } from './sound.js';
import { music } from './music.js';
import { WING } from './looks.js';

const $ = i => document.getElementById(i);
const ov = $('ov'), box = $('box'), bP = $('bPause'), bAb = $('bAb'), bAir = $('bAir'), bSel = $('bSel'), pick = $('pick'), tst = $('toast');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dec = x => String(+x.toFixed(1)).replace('.', ',');
const GR = { inf: ['inf', 'mg'], arm: ['tank', 'hvy', 'td'], art: ['art', 'at'] };
const cls = (f, t, n) => ST(f, t, n).aa ? 'at' : t; // uçaksavar topçuyla seçilir
const group = k => S.G.U.filter(u => u.s === 'p' && u.t !== 'trk' && (k === 'all' || GR[k].includes(cls(u.f, u.t, u.n))));
const isSel = g => g.length > 0 && g.length === S.sel.size && g.every(u => S.sel.has(u.id));
const ico = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const goal = m => m.hold ? 'hold' : m.flag2 ? 'flag2' : m.lim ? 'lim' : m.exit?.trk ? 'trk' : m.exit ? 'exit' : 'flag'; // görev simgesi
const sndL = () => 'Ses: ' + (muted() ? 'kapalı' : 'açık');

// Savaş değişince bir kez (yeniden yüklenen oyunda da): amblemler, ordu adları ve uçak listesi.
let dressed = '';
function dress(G) {
  if (dressed === G.m + G.pf) return;
  dressed = G.m + G.pf;
  for (const [s, f] of [['P', G.pf], ['E', G.ef]]) { const c = $('e' + s); c.width = c.height = 56; badge(c, F[f].em); $('n' + s).textContent = F[f].sh; }
  pick.innerHTML = SQ(G.m, G.pf).l.map(n => `<button data-p="${esc(n)}"><canvas width="108" height="108" aria-hidden="true"></canvas><span>${esc(n)}<small>${esc(ROLE[PLANES[n].r][0])}</small></span></button>`).join('') + '<p></p>';
  pick.querySelectorAll('canvas').forEach(c => planePic(c, c.parentNode.dataset.p, .95));
}

/* üst bilgi */
export function hud() {
  const G = S.G, MP = S.MP;
  tst.hidden = S.msg.l <= 0;
  if (tst.textContent !== S.msg.t) tst.textContent = S.msg.t;
  if (G.st === 'menu') return;
  dress(G);
  const P = G.U.filter(u => u.s === 'p' && u.t !== 'trk').length, E = G.U.filter(u => u.s === 'e').length;
  const end = MP.hold || MP.lim, s = end ? Math.max(0, Math.ceil(end - G.t)) : Math.round(G.t), X = MP.exit, two = MP.flag2;
  $('cP').textContent = P; $('cE').textContent = E;
  $('clock').innerHTML = `${end ? '<small>Kalan</small>' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('clock').classList.toggle('late', !!end && s <= 30);
  // çubuk: bayrağı alma payı (savunmada düşmanın payı, kırmızı), iki bayrakta ortalaması, çıkışta ulaşan birlik
  const q = X ? G.out / X.n : G.cap.reduce((a, c) => a + c, 0) / G.cap.length;
  $('capl').textContent = X ? (X.trk ? 'Ulaşan kamyon' : 'Çıkan birlik') : two ? `${two.n} ve ${MP.obj}` : MP.hold ? `${MP.obj}: düşman payı` : MP.obj;
  $('capf').style.width = Math.min(1, q) * 100 + '%'; $('capf').classList.toggle('foe', !!MP.hold);
  $('capn').textContent = X ? `${G.out}/${X.n}` : two ? `${G.own.filter(Boolean).length}/2` : '%' + Math.round(q * 100);

  const ab = F[G.pf].ab, cd = Math.ceil(G.ab.p);
  const aim = S.aim === true;
  bAb.textContent = aim ? 'Hedefe dokun\nya da vazgeç' : ab.n + (cd > 0 ? `\n${cd} sn` : '\nhazır');
  bAb.disabled = cd > 0 && !aim; bAb.classList.toggle('pri', cd <= 0 && !aim); bAb.classList.toggle('on', aim);
  bAb.style.setProperty('--p', Math.max(0, 1 - Math.max(0, G.ab.p) / ab.cd)); // dolum çubuğu

  // hava: düşman uçağı yoldayken avcın varsa düğme doğrudan onu kaldırır
  const A = G.air.p, L = SQ(G.m, G.pf).l, air = typeof S.aim === 'string', raid = canScramble(), wait = Math.ceil(A.cd), fly = Math.ceil(A.pt);
  $('air').hidden = !L.length; if (!A.n || raid) pick.hidden = true;
  bAir.lastChild.textContent = air ? 'Hedefe dokun\nya da vazgeç' : raid ? `Düşman uçağı!\n${raid} kaldır` : fly > 0 ? `Avcı devriyede\n${fly} sn` : `Hava desteği\n${A.n ? `${A.n} sorti${wait > 0 ? ` · ${wait} sn` : ''}` : 'bitti'}`;
  bAir.disabled = !A.n && !air; bAir.classList.toggle('on', air); bAir.classList.toggle('pri', !!raid); bAir.setAttribute('aria-expanded', !pick.hidden);
  if (!pick.hidden) pick.lastChild.textContent = `Düşman: ${G.air.e.n ? `${G.air.e.n} sorti` : 'sortisi yok'}`;
  pick.querySelectorAll('button').forEach(b => b.disabled = PLANES[b.dataset.p].r === 'ftr' ? fly > 0 : wait > 0);

  document.querySelectorAll('[data-g]').forEach(b => {
    const g = group(b.dataset.g), on = isSel(g);
    b.children[1].textContent = g.length; b.disabled = !g.length; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  });

  const cnt = {};
  G.U.forEach(u => { if (S.sel.has(u.id)) { cnt[u.n] = (cnt[u.n] || 0) + 1; } });
  const e = Object.entries(cnt).sort((a, b) => b[1] - a[1]), n = S.sel.size;
  $('info').hidden = n > 0 || G.t > 25; bSel.hidden = !n; // ipucu yalnızca başta
  if (n) bSel.firstChild.innerHTML = `<b>${n} birlik seçili</b><small>${esc(e.map(([q, c]) => c + ' × ' + q).join(' · '))}</small>`;
}

/* katman ekranları */
export function show(h, p, btns, c = '') { // c: 'win' | 'lose' başlık rengi
  ov.className = c;
  box.innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="btns">${btns.map(([l, a, pri]) => `<button data-a="${a}"${pri ? ' class="pri"' : ''}>${esc(l)}</button>`).join('')}</div>`;
  ov.hidden = false; box.scrollTop = 0;
}

function blank(m) {
  S.G = { m, U: [], wr: [], zones: [], st: 'menu', t: 0, cap: [], ur: { p: 0, e: 0 } }; pick.hidden = true; dressed = '';
  S.paused = true; S.aim = false; S.sel.clear(); S.fx = []; S.msg.l = 0;
  setMap(m);
  document.body.classList.add('inmenu'); S.cam.x = W / 2; S.cam.y = 0; resize();
  if (S.MP.hold) S.cam.y = S.MP.flag.y + 270; // güneydeki bayrak, alttaki panelin üstünde görünsün
}

let army = null; // son seçilen ordu: menü müziği onun marşı
export function menu() {
  music(army);
  blank(S.G?.m || 'pro');
  const L = Object.entries(F).filter(([, f]) => !f.ally);
  box.innerHTML = '<h1>Demir Cephe</h1><h2>Tarafını seç</h2><div class="armies">' +
    L.map(([k, f]) => `<button class="army" data-f="${k}" style="--c:${f.c[0]}"><canvas class="em" width="80" height="80" aria-hidden="true"></canvas><b>${esc(f.n)}</b><em>${esc(f.ab.n)}</em><canvas class="tk" width="352" height="220" aria-hidden="true"></canvas><span>${esc(f.tr).replace(/\S+-\S+/g, '<nobr>$&</nobr>')}</span></button>`).join('') +
    `</div><div class="btns"><button data-a="help">Nasıl oynanır?</button><button data-a="pedia" data-f="su">Ansiklopedi</button><button data-a="snd">${sndL()}</button></div>`;
  box.querySelectorAll('.army').forEach((b, i) => { const [k, f] = L[i], t = f.u.hvy ? 'hvy' : 'tank'; badge(b.querySelector('.em'), f.em); portrait(b.querySelector('.tk'), k, t, f.u[t]); });
  ov.className = 'home'; ov.hidden = false; box.scrollTop = 0; S.hudT = 0;
}

function help() {
  ov.className = 'full help';
  box.innerHTML = '<div class="top"><h2>Nasıl oynanır?</h2><button data-a="menu">Geri</button></div>' + [
    ['Seçim', 'Birliğe dokun ya da alttan grup seç. İki kez dokunursan aynı modelin hepsi seçilir. Parmağını basılı tutup sürüklersen çizdiğin alandaki birlikler seçilir.'],
    ['Emir', 'Yürümek için haritaya, saldırmak için düşmana dokun. Seçimi sol alttaki düğmeyle bırakırsın.'],
    ['Harita', 'Kaydırmak için parmağını bekletmeden sürükle, yakınlaştırmak için iki parmağını aç.'],
    ['Birlikler', 'Tank piyadeyi ezer; tanksavar ve tank avcısı tankı deler. Makineli tüfek piyadeyi biçer ama zırha işlemez. Topçu uzağa atar, yakına ateş edemez.'],
    ['Hava', 'Sağ alttaki düğmeden uçağını seç, sonra hedefe dokun. Sortin sayılıdır. Düşman uçağı kırmızıyla işaretlenen yeri vurur: birliklerini çek ya da avcı kaldır. Uçaksavar saldırıyı yarıya indirir, avcı tümüyle önler.'],
    ['Görevler', 'Çoğu cephede bayrağı alırsın. Savunmada bayrağı süre bitene kadar korur, konvoyda kamyonların yolunu açar, kuşatmada birliklerini kuzeye çıkarırsın.'],
    ['Arazi', 'Orman, çit ve binalar korur ama araçları yavaşlatır. Tepedeki birliğin menzili %20 artar. Karda herkes yavaşlar; mayın tarlalarına girme, geçitleri kullan.']
  ].map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('');
  box.scrollTop = 0;
}

const tab = (a, on, l) => `<button ${a.includes('data-a') ? '' : 'data-a="pedia" '}${a} aria-pressed="${on}"${on ? ' class="on"' : ''}>${l}</button>`;
// Ansiklopedinin başlığı ve sekmeleri: altı ordu ve uçaklar (f: ordu ya da 'air'); w: uçak sekmesinin açacağı ordu
function tabs(h, f, w = f) {
  ov.className = 'full';
  const ic = '<canvas width="72" height="48" aria-hidden="true"></canvas>';
  return `<div class="top"><h2><small>Ansiklopedi</small>${esc(h)}</h2><button data-a="menu">Geri</button></div><div class="tabs" style="--c:${F[w].c[0]}">` +
    Object.entries(F).map(([k, x]) => tab(`data-f="${k}" aria-label="${esc(x.n)}"`, k === f, ic + esc(x.sh))).join('') +
    tab(`data-a="planes" data-f="${F[w].ally ? 'su' : w}" aria-label="Uçaklar"`, f === 'air', ic + 'Uçak') + '</div>';
}
function icons() {
  const L = [...box.querySelectorAll('.tabs canvas')], last = L.pop();
  L.forEach((c, i) => badge(c, Object.values(F)[i].em)); planePic(last, 'Bf 109', 1.1);
}

const few = L => L.length > 3 ? `${L.slice(0, 2).join(', ')} ve ${L.length - 2} cephe daha` : L.join(', ');
// Uçaklar sekmesi: ordu seçimi, o ordunun uçakları ve seçilen uçağın bilgisi.
function planes(f, name) {
  music(army = f);
  const list = Object.keys(PLANES).filter(n => PLANES[n].f === f), n = list.includes(name) ? name : list[0], p = PLANES[n], w = AIRPEDIA[n];
  const at = [...new Set(Object.keys(MAPS).filter(k => SQ(k, f).l.includes(n)).map(k => MAPS[k].n))];
  box.innerHTML = tabs('Uçaklar', 'air', f) + '<div class="roster"><h4>Ordu</h4><div class="squads">' +
    Object.entries(F).filter(([, x]) => !x.ally).map(([k, x]) => tab(`data-a="planes" data-f="${k}"`, k === f, esc(x.sh))).join('') + '</div><h4>Uçaklar</h4><div class="units">' +
    list.map(q => tab(`data-a="planes" data-f="${f}" data-u="${esc(q)}"`, q === n, esc(q))).join('') + '</div></div>' +
    `<div class="unit" style="--c:${F[f].c[0]}"><canvas class="sky" width="288" height="288" aria-hidden="true"></canvas><div><h3>${esc(n)}</h3><p>${esc(w.y)} · ${esc(few(at))}</p><p>${esc(w.s)}</p></div></div>` +
    `<p class="txt">${esc(w.d)}</p><p><b>${esc(ROLE[p.r][0])}:</b> ${esc(ROLE[p.r][1])}.${p.n ? ` ${p.n > 1 ? `${p.n} × ` : ''}${p.dmg} hasar.` : ''}</p>`;
  icons(); planePic(box.querySelector('.sky'), n, WING[n].s > 18 ? .85 : 1.25);
  box.querySelector(name ? '.units .on' : '.squads .on').focus({ preventScroll: true });
}

// Ansiklopedi: ordu, birlik ve seçilen birliğin tarihi bilgisi.
function pedia(f, name) {
  if (!F[f].ally) music(army = f);
  const list = roster(f), u = list.find(q => q.n === name) || list[0], p = PEDIA[f][u.n], st = ST(f, u.t, u.n);
  // üstte ordu sekmeleri; seçilen ordunun birlikleri sekmeye bağlı kutuda, sınıfına göre ayrılmış
  box.innerHTML = tabs(F[f].n, f) + '<div class="roster">' +
    [['Piyade', GR.inf], ['Araçlar', [...GR.arm, 'trk']], ['Topçu ve uçaksavar', GR.art]].map(([h, ts]) => [h, list.filter(q => ts.includes(cls(f, q.t, q.n))).sort((a, b) => !!ST(f, a.t, a.n).aa - !!ST(f, b.t, b.n).aa)]).filter(([, l]) => l.length).map(([h, l]) =>
      `<h4>${h}</h4><div class="units">` + l.map(q => tab(`data-f="${f}" data-u="${esc(q.n)}"`, q === u, esc(q.n))).join('') + '</div>').join('') + '</div>' +
    `<div class="unit" style="--c:${F[f].c[0]}"><canvas width="288" height="180" aria-hidden="true"></canvas><div><h3>${esc(u.n)}</h3><p>${esc(p.y)}${u.m ? ' · ' + esc(few(u.m.split(', '))) + (u.m.split(', ').length > 3 ? '' : ' cephesinde') : ''}</p><p>${esc(p.s)}</p></div></div>` +
    `<p class="txt">${esc(p.d)}</p>` +
    `<p><b>Oyunda:</b> can ${Math.round(st.hp)} · ${st.dmg ? `hasar ${st.salvo > 1 ? st.salvo + ' × ' : ''}${Math.round(st.dmg)} · menzil ${Math.round(st.rng)} · ${dec(st.rof)} saniyede bir atış` : 'silahsız'} · ${st.spd ? 'hız ' + Math.round(st.spd) : 'yerinden oynamaz'}${st.aa ? ` · uçağa karşı menzil ${st.aa[1]}` : ''}</p>`;
  icons();
  portrait(box.querySelector('.unit canvas'), f, u.t, u.n);
  box.querySelector(name ? '.units .on' : '.tabs .on').focus({ preventScroll: true });
}

// Cephe seçimi: seçilen harita arkada önizlenir, ayrıntısı alttaki panelde durur.
function maps(f, sel) {
  music(army = f);
  const list = fronts(f), k = sel || list[0][0], m = MAPS[k], ab = F[f].ab;
  blank(k);
  const row = (h, v) => `<dt>${h}</dt><dd>${v}</dd>`, q = SQ(k, f), e = SQ(k, m.s.find(s => s !== f)), z = m.z[f];
  box.innerHTML = `<div class="top"><h2><small>${esc(F[f].n)}</small>Cephe seç</h2><button data-a="menu">Geri</button></div><div class="fronts">` +
    list.map(([q, x]) => `<button data-f="${f}" data-m="${q}" aria-pressed="${q === k}"${q === k ? ' class="on"' : ''}>${goal(x) === 'flag' ? '' : ico(goal(x)) + `<i>${esc(task(x)[0])}: </i>`}<span>${esc(x.n)}</span></button>`).join('') + '</div>' +
    `<div class="top name"><h3>${esc(m.n)}<small>${esc(m.y)}</small></h3><span class="pips" aria-label="Zorluk: ${esc(LVL[z])}">${[1, 2, 3, 4].map(i => `<i${i <= z ? ' class="on"' : ''}></i>`).join('')}${esc(LVL[z])}</span></div><p>${esc(m.b)}</p><dl>` +
    row('Rakip', esc(F[m.s.find(s => s !== f)].n)) + row('Görev', `<b>${ico(goal(m))}${esc(task(m)[0])}.</b> ${esc(task(m)[1])}`) + row('Özel güç', `<b>${esc(ab.n)}.</b> ${esc(ab.d)}`) +
    row('Hava', `${q.n ? `<b>${q.n} sorti:</b> ${esc(q.l.join(', '))}` : 'Desteğin yok'} · düşman ${e.n ? `${e.n} sorti` : 'uçamıyor'}`) +
    `</dl><button class="pri go" data-a="play" data-m="${k}" data-f="${f}">Savaşa başla</button>`;
  ov.className = 'sheet'; ov.hidden = false; box.scrollTop = 0;
  if (sel) box.querySelector('.fronts .on').focus({ preventScroll: true });
}

function play(m, f) {
  music(null);
  S.G = newGame(m, f); setMap(m); S.sel.clear(); S.fx = []; S.aim = false; S.paused = false; S.box = null; dressed = '';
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
  show(h, p, [['Tekrar oyna', 'again', 1], ['Menü', 'menu']], G.win ? 'win' : 'lose');
}

box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { a, f, m, u } = b.dataset;
  if (a === 'snd') { toggleMute(); b.textContent = sndL(); }
  snd('click');
  if (a === 'pedia') return pedia(f, u);
  if (a === 'planes') return planes(f, u);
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
  pick.hidden = true;
  if (S.aim === true) S.aim = false;
  else if (S.G.ab.p <= 0) {
    if (F[S.G.pf].ab.aim) { S.aim = true; toast('Yeteneği kullanmak için haritaya dokun.'); }
    else useAb('p');
  }
  S.hudT = 0;
};
// Düşman saldırısı yoldaysa ve kaldırılabilecek avcı varsa adını verir.
function canScramble() {
  const G = S.G, A = G.air.p;
  return A.n > 0 && A.pt <= 0 && G.air.q.some(z => z.s === 'e') && SQ(G.m, G.pf).l.find(n => PLANES[n].r === 'ftr');
}
bAir.onclick = () => {
  if (S.G.st !== 'play' || S.paused) return;
  const raid = canScramble();
  if (typeof S.aim === 'string') S.aim = false;
  else if (raid) callAir('p', raid);
  else { pick.hidden = !pick.hidden; S.aim = false; }
  S.hudT = 0; snd('click');
};
pick.onclick = e => {
  const n = e.target.closest('button')?.dataset.p;
  if (!n || S.G.st !== 'play' || S.paused) return;
  pick.hidden = true; S.hudT = 0;
  if (PLANES[n].r === 'ftr') { S.aim = false; callAir('p', n); }
  else { S.aim = n; snd('click'); toast(`${n}: vurulacak yere dokun.`); }
};
// grup düğmesi sadece o grubu seçer; grup zaten seçiliyse seçimi bırakır
document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
  const g = group(b.dataset.g), on = isSel(g);
  S.sel.clear(); if (!on) g.forEach(u => S.sel.add(u.id));
  S.hudT = 0; snd('sel');
});

bSel.onclick = () => { S.sel.clear(); S.hudT = 0; snd('sel'); };

// Android Chrome tam ekrana geçince gizlenen adres çubuğunu da sayfa yüksekliğine ekleyebiliyor; alttaki düğmeler ekranın dışında kalmasın
const fit = () => { document.body.style.maxHeight = (innerWidth > innerHeight ? Math.min : Math.max)(screen.width, screen.height) + 'px'; };
addEventListener('resize', fit); fit();

/* dokunma: tek parmak sürükleme kaydırır, iki parmak yakınlaştırır, kısa dokunuş emir verir, basılı tutup sürükleme alan seçer */
const pts = new Map();
const SLOP = 24, HOLD = 250; // kaydırma için gereken piksel, alan seçimi için gereken milisaniye
let x0 = 0, y0 = 0, moved = false, held = 0;
const at = e => { const r = cv.getBoundingClientRect(); return toMap(e.clientX - r.left, e.clientY - r.top); };
cv.addEventListener('pointerdown', e => {
  clearTimeout(held);
  if (e.isPrimary) pts.clear(); // bırakıldığı bildirilmeyen eski parmak kalmasın
  if (pts.size) { moved = true; S.box = null; }
  else {
    x0 = e.clientX; y0 = e.clientY; moved = false; S.box = null;
    held = setTimeout(() => { if (!moved && pts.size === 1 && S.G.st === 'play' && !S.paused && !S.aim) { const p = at(e); S.box = [...p, ...p]; navigator.vibrate?.(12); } }, HOLD);
  }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  const x = e.clientX, y = e.clientY;
  if (Math.hypot(x - x0, y - y0) > (S.box ? 12 : SLOP)) moved = true;
  if (!moved) { pts.set(e.pointerId, [x, y]); return; } // eşik aşılınca harita sıçramadan kaysın
  if (S.box) { [S.box[2], S.box[3]] = at(e); return; }
  const o = [...pts].find(([id]) => id !== e.pointerId)?.[1];
  if (o) {
    const r = cv.getBoundingClientRect();
    panCam((x - p[0]) / 2, (y - p[1]) / 2, PAD);
    zoomCam(Math.hypot(x - o[0], y - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1), (x + o[0]) / 2 - r.left, (y + o[1]) / 2 - r.top);
  } else panCam(x - p[0], y - p[1], PAD);
  pts.set(e.pointerId, [x, y]);
});
cv.addEventListener('pointerup', e => {
  const b = S.box; clearTimeout(held); S.box = null;
  if (!pts.delete(e.pointerId)) return;
  if (!moved) tap(e); else if (b) pickBox(b);
});
cv.addEventListener('pointercancel', e => { clearTimeout(held); S.box = null; pts.delete(e.pointerId); moved = true; });

// Çizilen alandaki birlikleri seçer; alan boşsa eski seçim kalır.
function pickBox([a, b, c, d]) {
  if (S.G.st !== 'play' || S.paused) return;
  const L = group('all').filter(u => u.x > Math.min(a, c) && u.x < Math.max(a, c) && u.y > Math.min(b, d) && u.y < Math.max(b, d));
  if (!L.length) return;
  S.sel = new Set(L.map(u => u.id)); S.hudT = 0; snd('sel');
}
let last = [0, 0]; // son dokunulan birlik ve zamanı: çift dokunuş için

function tap(e) {
  const G = S.G;
  if (G.st !== 'play' || S.paused) return;
  const [x, y] = at(e);
  if (x < 0 || x > W || y < 0 || y > H) return;
  if (S.aim) { if (S.aim === true) S.aim = useAb('p', x, y) === false; else { callAir('p', S.aim, x, y); S.aim = false; } S.hudT = 0; return; }
  pick.hidden = true;

  let best = null, bd = 1; // en az 44 piksellik dokunma alanı; seçili birlik varken düşmanınki biraz daha geniş
  for (const u of G.U) { const d = Math.hypot(u.x - x, u.y - y) * S.cam.z / (u.s === 'e' && S.sel.size ? 28 : 22); if (d < bd && !(u.s === 'p' && u.t === 'trk')) { bd = d; best = u; } }
  if (best && best.s === 'p') {
    const twice = last[0] === best.id && e.timeStamp - last[1] < 350; last = [best.id, e.timeStamp];
    if (twice) { S.sel = new Set(group('all').filter(u => u.n === best.n).map(u => u.id)); S.hudT = 0; snd('sel'); return; }
    S.sel.has(best.id) ? S.sel.delete(best.id) : S.sel.add(best.id); S.hudT = 0; snd('sel'); return;
  }

  const sel = G.U.filter(u => S.sel.has(u.id));
  if (!sel.length) return;
  if (best && best.s === 'e') {
    sel.forEach(u => u.tg = best.id); snd('atk');
    S.fx.push({ k: 'mk', x: best.x, y: best.y, l: .5, m: .5, c: '#ff6a48', r: 17 });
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
  S.fx.push({ k: 'mk', x, y, l: .5, m: .5, c: '#ffe9a0', r: 9 });
}
