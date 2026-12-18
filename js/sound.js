// Ses: bütün efektler Web Audio ile üretilir, ses dosyası yoktur. DOM'a dokunmaz.
// Tarayıcı sese ancak ilk dokunuştan sonra izin verir; unlock() çağrılana kadar snd() sessizdir.
import { S } from './state.js';

let ac = null, out = null, buf = null, dst = null, off = false;
try { off = localStorage.getItem('ses') === '0'; } catch { /* depolama kapalı olabilir */ }
const last = {};

export function setup(ctx) {
  ac = ctx;
  for (const k in last) delete last[k];
  out = ac.createGain(); out.gain.value = off ? 0 : .8;
  // yumuşak sınırlayıcı: çok patlama üst üste binince ses kırpılmaz (kompresör kısa sesleri yutuyor)
  const pre = ac.createGain(), lim = ac.createWaveShaper();
  pre.gain.value = .25; lim.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 4));
  out.connect(pre).connect(lim).connect(ac.destination);
  buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function unlock() {
  const C = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!ac && C) setup(new C());
  power(true);
}
export function power(on) { (on ? ac?.resume() : ac?.suspend())?.catch(() => {}); }

export const muted = () => off;
export function toggleMute() {
  off = !off;
  if (out) out.gain.value = off ? 0 : .8;
  try { localStorage.setItem('ses', off ? '0' : '1'); } catch { /* kaydedilemezse bu oturumda geçerli */ }
}

/* yapı taşları: at: başlangıca göre gecikme, a: yükselme süresi */
function play(src, t, dur, vol, a, node) {
  const g = ac.createGain();
  g.gain.setValueAtTime(a ? .0001 : vol, t);
  if (a) g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(vol * .01, t + dur);
  node.connect(g).connect(dst);
  src.start(t, src.buffer ? Math.random() : 0); src.stop(t + dur);
}
function noise(t, dur, type, f0, f1, vol, a = 0, q = .7) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = buf; s.loop = true; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  play(s, t, dur, vol, a, s.connect(f));
}
function tone(t, dur, type, f0, f1, vol, a = 0) {
  const o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  play(o, t, dur, vol, a, o);
}
function blast(t, dur, f, vol) { // telefon hoparlörü pes sesi veremez; gövde 200 Hz üstünde
  noise(t, dur, 'lowpass', f, 120, vol);
  noise(t, dur * .25, 'bandpass', f * 1.6, 400, vol * .6);
  tone(t, dur * .6, 'sine', 170, 38, vol * .9);
}
const notes = (t, type, vol, list) => list.forEach(([at, f, d]) => tone(t + at, d, type, f, f, vol, .02));

/* efektler: [aynı sesin en kısa tekrar aralığı (sn), çalan fonksiyon] */
export const SFX = {
  rifle:  [.05, t => { noise(t, .09, 'bandpass', 2600, 900, .5); noise(t + .07 + Math.random() * .08, .08, 'bandpass', 2300, 800, .35); }],
  mg:     [.04, t => { for (let i = 0; i < 2; i++) noise(t + i * .08, .06, 'bandpass', 1700, 700, .42); }],
  gun:    [.06, t => { blast(t, .4, 1500, .55); }],
  heavy:  [.06, t => { blast(t, .6, 1100, .7); }],
  how:    [.06, t => { blast(t, .5, 800, .6); noise(t + .1, .5, 'bandpass', 900, 350, .06, .1, 3); }],
  rocket: [.06, t => { noise(t, .65, 'bandpass', 700, 2600, .5, .06, 1.5); tone(t, .5, 'sawtooth', 190, 420, .05, .05); }],
  hit:    [.05, t => { blast(t, .75, 1000, .65); }],
  pop:    [.05, t => { blast(t, .45, 1300, .45); }],
  bomb:   [.07, t => { blast(t, 1.4, 900, .85); noise(t + .15, 1.1, 'lowpass', 500, 150, .3); }],
  wreck:  [.08, t => { blast(t, 1, 1200, .75); for (let i = 0; i < 4; i++) noise(t + .2 + Math.random() * .6, .07, 'bandpass', 3200, 1800, .13, 0, 6); }],
  plane:  [.5, t => { tone(t, 1.8, 'sawtooth', 150, 95, .1, .8); tone(t, 1.8, 'sawtooth', 157, 99, .1, .8); noise(t, 1.8, 'bandpass', 700, 350, .16, .8); }],
  stuka:  [.5, t => { tone(t, .95, 'sawtooth', 320, 880, .08, .25); tone(t, .95, 'triangle', 326, 900, .12, .25); tone(t + .85, .9, 'sawtooth', 160, 90, .16, .1); }],
  urra:   [.5, t => { for (const d of [0, .45]) { tone(t + d, .38, 'square', 2150, 2250, .07, .03); tone(t + d, .38, 'sine', 2320, 2400, .1, .03); } }],
  smoke:  [.5, t => { noise(t, .12, 'lowpass', 900, 200, .4); noise(t + .08, 1.3, 'highpass', 2500, 4500, .12, .15); }],
  alarm:  [.5, t => notes(t, 'sawtooth', .2, [[0, 330, .3], [.32, 330, .16], [.5, 440, .6]])],
  ready:  [.3, t => notes(t, 'triangle', .2, [[0, 660, .14], [.12, 990, .28]])],
  win:    [1, t => notes(t, 'sawtooth', .18, [[0, 392, .2], [.2, 523, .2], [.4, 659, .2], [.6, 784, .9], [.6, 523, .9]])],
  lose:   [1, t => notes(t, 'sawtooth', .2, [[0, 392, .4], [.4, 349, .4], [.8, 311, .4], [1.2, 262, 1.1]])],
  sel:    [.03, t => tone(t, .07, 'triangle', 720, 860, .2)],
  move:   [.03, t => tone(t, .11, 'triangle', 520, 390, .24)],
  atk:    [.03, t => { tone(t, .08, 'square', 440, 420, .08); tone(t + .09, .1, 'square', 330, 310, .08); }],
  click:  [.03, t => noise(t, .04, 'bandpass', 1900, 1200, .3)]
};

// x, y verilirse ses haritadaki yerine göre sağa/sola yayılır ve uzaklaştıkça kısılır.
export function snd(n, x, y, at = 0) {
  if (!ac || off || ac.state === 'interrupted') return;
  const t = ac.currentTime + at, [gap, f] = SFX[n];
  if (Math.abs(t - (last[n] ?? -9)) < gap) return;
  last[n] = t;
  const g = ac.createGain(); let end = g;
  if (x !== undefined) {
    const c = S.cam, d = Math.hypot(x - c.x, y - c.y);
    g.gain.value = (.85 + Math.random() * .3) / (1 + (d / 450) ** 2);
    if (ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = Math.max(-.7, Math.min(.7, (x - c.x) / 350)); g.connect(end); }
  }
  end.connect(out); dst = g; f(t);
}
