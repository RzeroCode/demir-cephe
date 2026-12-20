// Ses: bütün efektler Web Audio ile üretilir, ses dosyası yoktur. DOM'a dokunmaz.
// Efektler ilk dokunuşta bir kez çok katmanlı olarak hazırlanır (build), oyunda sadece hazır kayıt çalınır.
// Tarayıcı sese ancak dokunuştan sonra izin verir; unlock() çağrılana kadar snd() sessizdir.
import { S } from './state.js';

const SR = 44100, rnd = (a, b) => a + Math.random() * (b - a);
let ac = null, out = null, off = false, live = 0, job = null;
try { off = localStorage.getItem('ses') === '0'; } catch { /* depolama kapalı olabilir */ }
const last = {};
export const BUF = {};

// yumuşak sınırlayıcı: çok patlama üst üste binince ses kırpılmaz
const tanh = k => Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * k));

export function setup(ctx) {
  ac = ctx; live = 0;
  for (const k in last) delete last[k];
  out = ac.createGain(); out.gain.value = off ? 0 : 1;
  const pre = ac.createGain(), lim = ac.createWaveShaper();
  pre.gain.value = .25; lim.curve = tanh(4);
  out.connect(pre).connect(lim).connect(ac.destination);
}
export function unlock() {
  const C = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!ac && C) { setup(new C()); build().catch(() => {}); }
  power(true);
}
export function power(on) { (on ? ac?.resume() : ac?.suspend())?.catch(() => {}); }

export const muted = () => off;
export function toggleMute() {
  off = !off;
  if (out) out.gain.value = off ? 0 : 1;
  try { localStorage.setItem('ses', off ? '0' : '1'); } catch { /* kaydedilemezse bu oturumda geçerli */ }
}

/* yapı taşları: hepsi o an hazırlanan kaydın (o) içine, to düğümüne çizer. a: yükselme süresi */
let o, to, white;
const halls = {};

export function mono(sec, sr, f) {
  const b = new AudioBuffer({ length: Math.ceil(sec * sr), sampleRate: sr }), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = f(i / sr);
  return b;
}
function hall(sr) { // açık arazi yankısı: giderek boğuklaşan kuyruk + iki uzak yansıma
  let lp = 0;
  return halls[sr] ||= mono(1.8, sr, t => {
    lp += (Math.random() * 2 - 1 - lp) * (.5 * Math.exp(-t * 2.2) + .04);
    return lp * (Math.exp(-t * 4) + (t > .21 ? .5 * Math.exp(-(t - .21) * 9) : 0) + (t > .47 ? .3 * Math.exp(-(t - .47) * 8) : 0));
  });
}
export function hold(node, t, dur, vol, a) { // üflemeli çalgı: sesi tutar, sonunda keser
  const g = o.createGain(); a = Math.min(a, dur / 3);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.linearRampToValueAtTime(vol * .72, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur + .05);
  node.connect(g).connect(to);
}
function env(node, t, dur, vol, a) {
  const g = o.createGain();
  g.gain.setValueAtTime(a ? vol * .01 : vol, t);
  if (a) g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(vol * .01, t + dur);
  node.connect(g).connect(to);
}
export function filt(type, f0, f1, t, dur, q = .7) {
  const f = o.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  return f;
}
export function noise(t, dur, type, f0, f1, vol, a = 0, q) {
  const s = o.createBufferSource(); s.buffer = white; s.loop = true;
  env(s.connect(filt(type, f0, f1, t, dur, q)), t, dur, vol, a);
  s.start(t, Math.random() * 1.5); s.stop(t + dur);
}
export function osc(type, t, dur, pts, det = 0) { // pts: [süre, frekans] noktaları
  const s = o.createOscillator(); s.type = type; s.detune.value = det;
  pts.forEach(([at, f], i) => i ? s.frequency.exponentialRampToValueAtTime(f, t + at) : s.frequency.setValueAtTime(f, t));
  s.start(t); s.stop(t + dur);
  return s;
}
const thump = (t, dur, f0, f1, vol) => env(osc('sine', t, dur, [[0, f0], [dur, f1]]), t, dur, vol, 0);

// silah: namlu şoku + gövde + pes vuruş + uzayan gürleme. s: büyüklük (1 tüfek, 5 ağır top)
function shot(t, s, vol) {
  noise(t, .008 + s * .002, 'highpass', 1800, 900, vol);
  noise(t, .07 + s * .06, 'lowpass', 5200 - s * 500, 260, vol * .9);
  thump(t, .06 + s * .07, 210 - s * 22, 62 - s * 6, vol * (.35 + s * .1));
  noise(t + .015, .25 + s * .3, 'lowpass', 1300 - s * 120, 110, vol * (.1 + s * .045), .01);
}
function debris(t, dur, n, vol) {
  for (let i = 0; i < n; i++) { const r = Math.random(); noise(t + r * dur, rnd(.02, .06), 'bandpass', rnd(700, 3400), 600, vol * (1 - r * .7) * rnd(.3, 1), 0, 2); }
}
function blast(t, s, vol) { // patlama; s: büyüklük 1-5
  noise(t, .02, 'highpass', 1200, 600, vol * .7);
  noise(t, .22 + s * .08, 'lowpass', 4200, 240, vol);
  thump(t, .25 + s * .1, 130 - s * 8, 30, vol * .8);
  for (let i = 0; i < 3; i++) noise(t + .04 + i * rnd(.05, .11), .5 + s * .28, 'lowpass', rnd(500, 900), 80, vol * .4, .03); // dalgalı gürleme
  debris(t + .18, .4 + s * .2, 5 + s * 4, vol * .13);
}
function clack(t, f, vol) { // metal mekanizma
  noise(t, .018, 'bandpass', f, f * .7, vol, 0, 3); noise(t, .05, 'bandpass', f * .42, f * .3, vol * .6, 0, 5);
}
function boot(t, vol) { noise(t, .09, 'lowpass', 520, 130, vol); noise(t + .02, .07, 'bandpass', 2600, 1500, vol * .16, .01); }
export function snare(t, vol) { noise(t, .13, 'bandpass', 2400, 1500, vol, 0, .5); thump(t, .09, 230, 150, vol * .5); }
export function drum(t, vol) { thump(t, .7, 105, 52, vol * .6); thump(t, .35, 215, 120, vol * .5); noise(t, .16, 'bandpass', 520, 300, vol * .9); }

function engine(t, dur, f0, f1, vol, a) { // pistonlu uçak motoru: kesik kesik egzoz + pervane uğultusu
  const am = o.createGain(); am.gain.value = .6;
  const lfo = osc('sawtooth', t, dur, [[0, f0 / 3], [dur, f1 / 3]]), dep = o.createGain(); dep.gain.value = .4;
  lfo.connect(dep).connect(am.gain);
  const lp = filt('lowpass', 1500, 500, t, dur);
  for (const d of [-14, 0, 11]) osc('sawtooth', t, dur, [[0, f0], [a, f0], [Math.min(dur, a + .5), f1]], d).connect(am);
  env(am.connect(lp), t, dur, vol, a);
  noise(t, dur, 'bandpass', 900, 350, vol * .9, a, .6);
}
function siren(t, dur, pts, vol, a, lp) { // rüzgârla ya da kolla dönen siren
  const f = filt('lowpass', lp, lp * .7, t, dur), hp = filt('highpass', 250, 250, t, dur);
  for (const [r, d] of [[1, 0], [1, 9], [1.5, -5]]) osc('sawtooth', t, dur, pts.map(([x, y]) => [x, y * r]), d).connect(hp);
  env(hp.connect(f), t, dur, vol, a);
  noise(t, dur, 'bandpass', pts[0][1] * 3, pts[1][1] * 3, vol * .5, a, 2);
}
function crowd(t, dur, vol) { // "uraaa": çok sayıda ses, "u"dan "a"ya kayan ünlü süzgeçleri
  const mix = o.createGain(); mix.gain.value = .12;
  for (let i = 0; i < 20; i++) {
    const f = rnd(120, 225), d = rnd(0, .18);
    osc('sawtooth', t + d, dur - d, [[0, f * .85], [rnd(.3, .45), f * rnd(1.2, 1.4)], [dur - d, f * .9]], rnd(-30, 30)).connect(mix);
  }
  for (const [f0, f1, q, v] of [[320, 760, 4, 1], [780, 1180, 5, .7], [2300, 2600, 6, .25]]) {
    const b = o.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q;
    b.frequency.setValueAtTime(f0, t + .15); b.frequency.linearRampToValueAtTime(f1, t + .5);
    env(mix.connect(b), t, dur, vol * v, .3);
  }
  noise(t + .1, dur - .1, 'bandpass', 900, 1300, vol * .1, .35, 1);
}

/* efektler. gap: aynı sesin en kısa tekrar aralığı, vol: tepe seviyesi, len: süre (sn),
   n: çeşit sayısı, wet: yankı, drv: doygunluk, f: çizim */
export const SFX = {
  click:  { gap: .03, vol: .16, len: .15, f: () => { clack(0, 1500, 1); noise(0, .04, 'lowpass', 500, 200, .7); } },
  sel:    { gap: .05, vol: .2, len: .25, n: 2, f: () => { clack(0, rnd(2300, 2700), .8); clack(.06, 1700, 1); } },
  move:   { gap: .05, vol: .3, len: .6, n: 2, wet: .1, f: () => { boot(0, 1); boot(.17, .8); boot(.36, .9); } },
  atk:    { gap: .05, vol: .28, len: .5, wet: .1, f: () => { clack(0, 2100, .7); clack(.09, 1500, .9); clack(.23, 1800, .8); clack(.3, 2500, 1); } },
  rifle:  { gap: .06, vol: .3, len: 1.3, n: 4, wet: .5, drv: 2, f: () => { shot(0, .8, 1); shot(rnd(.09, .2), .8, rnd(.5, .8)); } },
  mg:     { gap: .1, vol: .26, len: 1, n: 4, wet: .35, drv: 2, f: () => { for (let i = 0; i < 3; i++) shot(i * .073, .6, rnd(.8, 1)); } },
  gun:    { gap: .07, vol: .55, len: 2, n: 3, wet: .55, drv: 3, f: () => shot(0, 3, 1) },
  heavy:  { gap: .07, vol: .7, len: 2.4, n: 2, wet: .6, drv: 3.5, f: () => { shot(0, 4.6, 1); noise(.03, 1.2, 'lowpass', 420, 70, .4, .05); } },
  how:    { gap: .07, vol: .55, len: 2.4, n: 2, wet: .8, drv: 2, f: () => { noise(0, .35, 'lowpass', 2200, 260, 1); noise(0, .3, 'bandpass', 620, 330, 1); thump(0, .5, 115, 36, .6); noise(.04, 1.1, 'lowpass', 500, 80, .4, .04); } },
  rocket: { gap: .07, vol: .36, len: 1.8, n: 2, wet: .5, drv: 2, f: () => { noise(0, .1, 'lowpass', 2500, 400, .7); noise(0, 1.3, 'bandpass', 900, 420, 1, .08, .8); siren(.02, 1.2, [[0, 260], [.35, 470], [1.2, 230]], .25, .12, 1600); } },
  hit:    { gap: .06, vol: .6, len: 2.4, n: 3, wet: .4, drv: 2.5, f: () => blast(0, 2.5, 1) },
  pop:    { gap: .06, vol: .45, len: 1.6, n: 3, wet: .35, drv: 2.5, f: () => blast(0, 1, 1) },
  bomb:   { gap: .08, vol: .95, len: 3.4, n: 2, wet: .5, drv: 3.5, f: () => blast(0, 5, 1) },
  wreck:  { gap: .1, vol: .7, len: 2.8, n: 2, wet: .4, drv: 2.5, f: () => {
    blast(0, 3, 1); for (const f of [310, 523, 871, 1310]) env(osc('triangle', .05, .7, [[0, f], [.7, f * .97]]), .05, .7, .07, 0);
    debris(.4, 1.8, 26, .16);
  } },
  plane:  { gap: .5, vol: .5, len: 2.6, wet: .25, f: () => { engine(0, 2.3, 118, 84, 1, .85); noise(.3, .9, 'bandpass', 1500, 750, .5, .3, 14); } },
  stuka:  { gap: .5, vol: .5, len: 2.6, wet: .35, f: () => { siren(0, 1.5, [[0, 370], [.8, 690], [1.5, 430]], .8, .45, 2600); engine(0, 2.3, 128, 82, .7, .8); } },
  gegen:  { gap: .5, vol: .55, len: 2.6, wet: .35, drv: 2.5, f: () => { engine(0, 2.2, 72, 130, 1, .5); for (let i = 0; i < 22; i++) clack(.25 + i * .085, rnd(900, 1500), .22); } }, // zırhlı motoru ve palet
  nade:   { gap: .06, vol: .34, len: .9, n: 3, wet: .4, drv: 2, f: () => { noise(0, .09, 'lowpass', 1700, 300, 1); thump(0, .14, 330, 130, .7); } }, // bomba atarın tok "tunk" sesi
  urra:   { gap: .5, vol: .55, len: 2.8, wet: .5, f: () => crowd(0, 2.1, 1) },
  smoke:  { gap: .5, vol: .4, len: 2.4, wet: .3, f: () => { noise(0, .2, 'lowpass', 1100, 150, 1); thump(0, .2, 140, 50, .8); noise(.12, 2, 'bandpass', 3800, 1800, .4, .25, .5); } },
  alarm:  { gap: .5, vol: .4, len: 3.6, wet: .6, f: () => siren(0, 3, [[0, 190], [1.3, 455], [1.9, 455], [3, 210]], 1, .5, 1500) },
  ready:  { gap: .3, vol: .28, len: .6, drv: 3, f: () => { clack(0, 1600, 1); noise(.03, .26, 'bandpass', 1700, 1500, .5, .02, 1.2); clack(.3, 1900, .8); } },
  win:    { gap: 1, vol: .6, len: 4.2, wet: .5, f: () => { for (let i = 0; i < 22; i++) snare(i * .05, .12 + i * .022); drum(1.12, 1); snare(1.12, .8); crowd(1.15, 2.3, .9); } },
  lose:   { gap: 1, vol: .6, len: 4.4, wet: .8, f: () => { for (const t of [0, .95, 1.9]) { drum(t, 1); drum(t + .22, .5); } noise(0, 3.8, 'lowpass', 700, 300, .3, 1.2); } }
};

// x.f'nin çizdiğini kayda çevirir (seviye ayarı yok)
export async function raw(x) {
  const sr = x.sr || SR;
  white ||= mono(2, SR, () => Math.random() * 2 - 1);
  o = new OfflineAudioContext(1, Math.ceil(x.len * sr), sr);
  const bus = to = o.createGain(), sh = o.createWaveShaper(), dry = o.createBiquadFilter();
  dry.type = 'lowshelf'; dry.frequency.value = 260; dry.gain.value = -11; // telefon hoparlörü pesi veremez, gövde orta seslerde kalsın
  sh.curve = tanh(x.drv || 1.2); bus.connect(sh).connect(dry).connect(o.destination);
  if (x.wet) { const c = o.createConvolver(), w = o.createGain(); c.buffer = hall(sr); w.gain.value = x.wet; dry.connect(c).connect(w).connect(o.destination); }
  x.f();
  return o.startRendering();
}
async function render(x) {
  const b = await raw(x), d = b.getChannelData(0), tail = d.length * .15;
  let p = 0; for (const v of d) p = Math.max(p, Math.abs(v));
  for (let i = 0; i < d.length; i++) d[i] *= x.vol / p * Math.min(1, (d.length - i) / tail); // seviyeyi eşitle, sonu yumuşat
  return b;
}
export const build = () => job ||= (async () => {
  for (const n in SFX) { const l = []; for (let i = 0; i < (SFX[n].n || 1); i++) l.push(await render(SFX[n])); BUF[n] = l; }
})();

// x, y verilirse ses haritadaki yerine göre sağa/sola yayılır; uzaklaştıkça kısılır ve boğuklaşır.
export function snd(n, x, y, at = 0) {
  if (!ac || off || !BUF[n] || ac.state === 'interrupted') return;
  const t = ac.currentTime + at, map = x !== undefined;
  if (Math.abs(t - (last[n] ?? -9)) < SFX[n].gap || (map && live > 30)) return; // 30: telefon işlemcisi için ses sınırı
  last[n] = t;
  const s = ac.createBufferSource(); let e = s;
  s.buffer = BUF[n][Math.random() * BUF[n].length | 0];
  if (map) {
    const c = S.cam, d = Math.hypot(x - c.x, y - c.y), f = ac.createBiquadFilter(), g = ac.createGain();
    s.playbackRate.value = rnd(.93, 1.07);
    f.type = 'lowpass'; f.frequency.value = 16000 / (1 + (d / 260) ** 2);
    g.gain.value = rnd(.85, 1.1) / (1 + (d / 450) ** 2);
    e = s.connect(f).connect(g);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, (x - c.x) / 350)); e = e.connect(p); }
  }
  live++; s.onended = () => live--;
  e.connect(out); s.start(t);
}

// Müzik döngüsü: çalanı söndürür, b verilirse onu başlatır.
let mus = null;
export function playLoop(b) {
  if (!ac) return;
  const t = ac.currentTime;
  if (mus) { mus.g.gain.setTargetAtTime(0, t, .25); mus.s.stop(t + 1.5); mus = null; }
  if (!b) return;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .4);
  s.connect(g).connect(out); s.start(t); mus = { s, g };
}
