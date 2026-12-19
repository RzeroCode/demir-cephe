// Menü müziği: her ordunun marşı, bando düzeninde çalgısal. Ses dosyası yoktur; notadan bir kez hazırlanır, döngüyle çalar.
// Nota kaynakları: Over There — 1917 baskısı (Feist); British Grenadiers — Kerr's Merry Melodies, no. 380;
// Battotai (C. Leroux, 1885) — İngilizce ve Japonca Wikipedia'daki nota (ikisi aynı); Erika — Wikipedia'daki nota; Svyaşçennaya Voyna — piyano baskısı. Burada yalnızca ezgi var, düzenleme özgün.
import { raw, mono, osc, noise, filt, hold, snare, drum, playLoop } from './sound.js';

const GA = 'G4:2 D4:2 G4:2 A4:2 B4:4 A4:2 B4:1 C5:1 D5:2 G4:2 B4:1 A4:1 G4:1 F#4:1 G4:6';
const EA = 'B3:3 C4:1 D4:2 D4:2 D4:2 G4:2 G4:2 B4:2 B4:3 A4:1 G4:2 r:6 F#4:2 G4:2 A4:2 r:6 B4:3 A4:1 G4:2 r:6';
const EC = 'G G G G D7 G G D7 D7 D7 D7 G G';
const SN = 'G4:4 C5:4 G4:4 C5:2 D5:2 E5:3 C5:1 C5:4 E5:4 G5:6 F5:2 E5:2 D5:2 E5:6 D5:2 C5:2 B4:2 A4:4 C5:4 E5:2 F5:2 E5:3 C5:1 A4:4 r:2 A4:2 E5:6 D5:2 C5:2 B4:2 A4:4';
const BA = 'A3:2 E4:2 E4:4 E4:4 E4:4 F4:2 F4:2 D4:2 F4:2 E4:6 r:2 D4:2 B3:4 D4:2 E4:2 E4:2 E4:2 E4:2 B3:4 C4:3 B3:1 A3:4 r:4';
const BB = 'A4:2 A4:4 B4:2 C5:2 C5:2 C5:4 C5:2 B4:2 A4:2 B4:2 E4:6 r:2 D4:4 E4:2 F4:2 G4:3 G4:1 G4:2 G4:2 D4:3 D4:1 E4:2 D4:2 C4:2 r:6';
const BH = 'Am Am Dm Am E7 Am E7 Am', BI = 'Am Am F Am Dm C G7 C';
const SC = 'C C G C/C/E7 Am Am E7';

// q: dakikadaki dörtlük, u: dörtlükteki birim sayısı, b: ölçüdeki dörtlük, up: eksik ölçü (birim)
// mel: ses:birim (r es), ch: ölçü başına akor (/ ölçüyü böler), hit: trampetin tek başına vurduğu ölçüler
// tr: yarım ses olarak yukarı taşıma, solo: ezgi önde, ikinci ses yok ve eşlik kısık (ezgi seçilsin diye)
export const SONGS = {
  us: { q: 120, u: 2, b: 2, up: 2,
    mel: 'D5:1 F4:1 Bb4:5 r:1 D5:1 F4:1 Bb4:5 r:1 D5:1 F4:1 Bb4:2 D5:1 F4:1 Bb4:2 D5:1 F4:1 Bb4:5 r:1 C5:1 D5:1 ' +
      'Eb5:2 D5:2 C5:1 F5:2 Eb5:1 D5:2 C5:2 Bb4:1 D5:2 Bb4:1 A4:2 C5:2 Bb4:1 A4:1 Bb4:1 G4:1 C5:5 r:1 D5:1 F4:1 ' +
      'Bb4:5 r:1 D5:1 F4:1 Bb4:5 r:1 D5:1 F4:1 Bb4:2 D5:1 F4:1 Bb4:2 D5:1 F4:1 Bb4:5 r:1 D5:1 C5:1 ' +
      'Bb4:4 F4:1 D5:1 C5:1 Bb4:1 C5:4 F4:2 G4:1 A4:1 Bb4:2 Bb4:2 Bb4:2 Bb4:1 Bb4:1 Bb4:1 A4:1 G4:1 A4:1 Bb4:2',
    ch: 'Bb Bb Bb Bb Bb Bb Bb Bb Eb F7 Bb/D7 Gm Am/D7 C7 F7 F7 Bb Bb Bb Bb Bb Bb Bb Bb Bb Bb F7 F7 Bb Gm/C7 F7 Bb' },
  uk: { q: 116, u: 2, b: 4, up: 2, fife: 1,
    mel: `D4:2 ${GA} D4:2 ${GA} E5:1 E5:1 D5:3 E5:1 D5:2 C5:2 B4:3 C5:1 D5:2 D5:2 E5:2 E5:2 D5:1 C5:1 B4:1 A4:1 G4:4 F#4:2 D4:1 D4:1 ${GA}`,
    ch: 'G G/D G/D7 G G G/D G/D7 G G/D7 G C/G G/D G G/D G/D7 G' },
  de: { q: 120, u: 2, b: 2, up: 0, hit: [5, 8, 11, 18, 21, 24, 30, 33, 36, 43, 46, 49],
    mel: `${EA} ${EA} D4:3 G4:1 F#4:2 F#4:2 F#4:2 F#4:2 E4:2 F#4:2 G4:2 r:6 F#4:3 G4:1 A4:2 A4:2 A4:2 A4:2 D5:3 C5:1 B4:2 r:6 ${EA}`,
    ch: `${EC} ${EC} D7 D7 D7 D7 G G D7 D7 D7 D7 G G ${EC}` },
  jp: { q: 112, u: 4, b: 2, up: 0, tr: 3, solo: 1,
    mel: `${BA} ${BA} ${BB} ${BB} C5:2 C5:2 B4:2 A4:2 G4:3 G4:1 G4:4 A4:2 A4:2 G4:2 F4:2 E4:6 r:2 A3:2 B3:2 C4:2 D4:2 E4:2 E4:2 E4:4 A4:2 A4:2 G#4:2 A4:2 B4:6 r:2 ` +
      'C#5:4 B4:3 A4:1 A4:2 A4:2 A4:2 A4:2 F#4:2 F#4:2 A4:2 A4:2 C#5:6 r:2 A4:2 A4:2 G#4:3 A4:1 F#4:4 G#4:2 A4:2 B4:3 B4:1 B4:2 B4:2 B4:6 r:2 ' +
      'C#5:2 C#5:2 B4:2 A4:2 A4:2 A4:2 A4:4 F#4:2 F#4:2 D5:2 D5:2 C#5:6 r:2 B4:4 C#5:2 D5:2 E5:2 C#5:2 A4:2 D5:2 C#5:4 B4:3 C#5:1 A4:4 A4:2 r:2',
    ch: `${BH} ${BH} ${BI} ${BI} F C F C Am Am Am E7 A A D A F#m B7 E E7 A F#m D A E7 A/D A/E7 A` },
  su: { q: 92, u: 4, b: 3, up: 2, heavy: 1,
    mel: 'E4:2 A4:6 C5:2 E5:2 F5:2 E5:3 C5:1 A4:4 r:2 E5:2 D5:6 C5:2 B4:2 A4:2 E4:4 r:6 E4:2 A4:6 C5:2 E5:2 F5:2 E5:3 C5:1 A4:4 r:2 A4:2 ' +
      `E5:6 D5:2 C5:2 B4:2 A4:4 r:4 ${SN} r:4 ${SN} r:6`,
    ch: `Am Am E/E/Dm E7 Am Am E7 Am/Am/G7 ${SC} Am/Am/G7 ${SC} Am` }
};

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = m => 440 * 2 ** ((m - 69) / 12);
const pc = s => PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
export const notes = s => s.mel.split(' ').map(x => { const [n, l] = x.split(':'); return { m: n === 'r' ? 0 : pc(n) + 12 * (+n.at(-1) + 1) + (s.tr || 0), l: +l }; });
export const bars = s => s.ch.split(' ').map(x => x.split('/').map(c => {
  const r = (pc(c) + (s.tr || 0)) % 12; return { r, tones: [r, r + (c.includes('m') ? 3 : 4), r + 7, ...(c.includes('7') ? [r + 10] : [])].map(t => (t + 12) % 12) };
}));

/* çalgılar */
function brass(t, d, m, vol, br) { // parlaklık sesle birlikte açılır: gerçek bakır üflemelinin ana özelliği
  const f = hz(m), lp = filt('lowpass', f * br, f * br * .6, t + .05, d, .5);
  lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(f * br, t + .05);
  for (const c of [-6, 5]) osc('sawtooth', t, d + .06, [[0, f * .992], [.04, f]], c + Math.random() * 4 - 2).connect(lp);
  hold(lp, t, d, vol, .025);
}
function fife(t, d, m, vol) {
  hold(osc('triangle', t, d + .06, [[0, hz(m) * .99], [.03, hz(m)]]), t, d, vol, .02);
  noise(t, Math.min(d, .12), 'bandpass', hz(m) * 2, hz(m) * 2, vol * .25, .01, 3);
}
function tuba(t, d, m, vol) {
  const lp = filt('lowpass', 900, 380, t, d);
  osc('sawtooth', t, d + .06, [[0, hz(m)]]).connect(lp); osc('triangle', t, d + .06, [[0, hz(m)]]).connect(lp);
  hold(lp, t, d, vol, .02);
}

// c0–c1 saniyeleri arasında başlayan sesleri çizer
function perform(s, c0, c1) {
  const q = 60 / s.q, un = q / s.u, t0 = s.up * un, ch = bars(s), bg = s.solo ? .45 : 1, at = t => { // t anındaki akor
    const p = (t - t0) / (s.b * q) + 1e-6, b = Math.max(0, Math.floor(p)) % ch.length, l = ch[b]; return l[Math.max(0, Math.floor((p - Math.floor(p)) * l.length))] || l[0];
  };
  // ezgi: trompet + bir oktav altta trombon + altında akor sesi çalan ikinci trompet
  let t = 0;
  for (const { m, l } of notes(s)) {
    const d = l * un * (s.solo ? .8 : l * un > q ? .95 : .86), // solo: tekrarlanan sesler birbirine yapışmasın
       x = t - c0 + Math.random() * .008;
    if (m && t >= c0 && t < c1) {
      const late = !s.heavy || t > t0 + 16 * s.b * q; // ağır marşta trompet son tekrarda girer
      let h = m - 3; while (!at(t).tones.includes(h % 12)) h--;
      brass(x, d, m - 12, s.heavy ? .34 : .2 * bg, 5);
      if (late) brass(x, d, m, s.fife ? .16 : s.solo ? .42 : .3, 5.5);
      if (s.solo) fife(x, d, m + 12, .14);
      else brass(x + .004, d, s.heavy ? h - 12 : h, .15, 4);
      if (s.fife) { fife(x, d, m + 12, .3); fife(x + .006, d, m + 12.06, .18); }
    }
    t += l * un;
  }
  // eşlik: tuba vuruşta, kornolar vuruş arasında; ağır marşta hepsi her vuruşta
  ch.forEach((_, b) => {
    for (let k = 0; k < s.b; k++) {
      const abs = t0 + (b * s.b + k) * q, x = abs - c0;
      if (abs < c0 || abs >= c1) continue;
      const c = at(abs), root = c.r % 12 + 36, hit = s.hit?.includes(b), hit2 = s.hit?.includes(b - 1);
      tuba(x, q * (s.heavy ? .8 : .55), s.heavy || k % 2 === 0 ? root : root + (c.r % 12 > 4 ? -5 : 7), .5 * bg);
      for (const p of c.tones.slice(0, 3)) brass(x + (s.heavy ? 0 : q / 2), q * (s.heavy ? .7 : .32), 52 + (p - 52 % 12 + 12) % 12, .085 * bg, 3);
      if ((hit && k === 1) || hit2) { drum(x, .9); snare(x, .75); continue; }
      drum(x, (s.heavy ? (k ? .45 : .9) : k % 2 ? .35 : .6) * bg);
      if (s.heavy) { if (k === 2) for (let i = 0; i < 3; i++) snare(x + q * i / 3, .1 + i * .05); continue; }
      snare(x, (k % 2 ? .4 : .28) * bg); snare(x + q / 2, .16 * bg); snare(x + q * .75, .2 * bg);
      if (b % 4 === 3 && k === s.b - 1) for (let i = 0; i < 8; i++) snare(x + q * i / 8, (.08 + i * .025) * bg); // tremolo
    }
  });
}

// Marş 3 saniyelik parçalar hâlinde, üçer üçer hazırlanır: tek parça hâlinde telefonda çok uzun sürer.
// Taşan yankı sonraki parçaya, sondaki başa eklenir; döngünün birleştiği yer duyulmaz.
const done = {}, SR = 22050, STEP = 3; let want = null;
export const prepare = f => done[f] ||= (async () => {
  const s = SONGS[f], sec = bars(s).length * s.b * 60 / s.q, b = mono(sec, SR, () => 0), d = b.getChannelData(0);
  let c = 0;
  const work = async () => {
    while (c < sec) {
      const c0 = c; c += STEP;
      const a = (await raw({ len: STEP + 3.5, sr: SR, wet: .35, drv: 1.5, f: () => perform(s, c0, c0 + STEP) })).getChannelData(0), k = Math.round(c0 * SR);
      for (let i = 0; i < a.length; i++) d[(k + i) % d.length] += a[i];
    }
  };
  await Promise.all([work(), work(), work()]);
  let p = 0; for (const v of d) p = Math.max(p, Math.abs(v));
  for (let i = 0; i < d.length; i++) d[i] *= .42 / p;
  return b;
})();
// f: ordu; boş verilirse müzik sönerek durur
export async function music(f) {
  if (f === want) return;
  want = f; playLoop(null);
  if (!f) return;
  try { const b = await prepare(f); if (want === f) playLoop(b); } catch { want = null; }
}
