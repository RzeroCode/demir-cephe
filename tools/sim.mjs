// Denge ölçümü: botları her cephede ve oynanabilir her taraf için N kez oynatır, ekran gerekmez.
// Çalıştırma: node tools/sim.mjs [N=20] [harita,harita]   Çıktı: bot başına kazanma oranı ve kazanılan oyunların ortalama süresi.
// odak: gerçek oyuncu gibi "Hepsi"ni seçip en yakın düşmana dokunur, bayrağın çevresi boşalınca bayrağa gider.
// usta: toplu ve sabırlı ilerler, önce topçuya dövdürür, ateşi tek hedefte toplar (en güçlü oyuncu).
// hücum: herkesi doğruca bayrağa gönderir. şerit: hedef seçmeden, yavaş yavaş ilerler (en zayıf oyuncu).
// Savunma görevinde (hold) yalnızca üçü oynar. odak: yaklaşan en yakın düşmanın üstüne hep birlikte yürür, sonra mevziye döner.
// usta: bayrağın çevresinde toplanır, ateşi bayrağa en yakın düşmana verir, dalga arasında topçuyu avlar. hücum: hiç emir vermez (bekleyen oyuncu; kolay olmayan cephede kazanmamalı).
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';

const g = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : g, apply: () => g, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => g }) };
const { S } = await import('../js/state.js'), { MAPS, flags } = await import('../js/maps.js'), { newGame, update, useAb, callAir, d2, RNG } = await import('../js/game.js'), { PLANES, SQ } = await import('../js/air.js'), { M } = await import('../js/units.js');

const near = (a, L) => L.reduce((b, v) => !b || d2(a, v) < d2(a, b) ? v : b, null);
const go = (u, x, y) => { u.tg = 0; u.tx = x + (u.id % 5 - 2) * 22; u.ty = y + (u.id % 3 - 1) * 22; };
// geçitli haritalarda oyuncu mayına ve derin suya girmez: önce en yakın geçide yürür
const gate = (u, m, y) => {
  const mp = MAPS[m];
  const bar = [...mp.mines || []].map(([, my, , h]) => [my, my + h]), R = mp.river;
  if (R?.deep) bar.push([Math.min(...R.p.map(p => p[1])) - R.w / 2, Math.max(...R.p.map(p => p[1])) + R.w / 2]);
  const b = bar.filter(b => u.y > b[0] - 4 && y < b[1]).sort((p, q) => q[1] - p[1])[0];
  if (!b) return null;
  const free = x => !(mp.mines || []).some(([mx, my, w, h]) => x > mx - 8 && x < mx + w + 8 && my < b[1] && my + h > b[0]);
  const xs = R?.deep && b[0] <= R.p[0][1] && b[1] >= R.p[0][1] ? R.br : Array.from({ length: 59 }, (_, i) => 10 + i * 10).filter(free);
  const x = xs.reduce((p, q) => Math.abs(q - u.x) < Math.abs(p - u.x) ? q : p, xs[0]);
  return x === undefined ? null : Math.abs(u.x - x) > 10 && u.y > b[1] + 12 ? [x, b[1] + 10] : [x, b[0] - 14];
};
// sıradaki hedef: alınmamış bayraklardan birliklere en yakını, yoksa çıkış noktası
const aim = (G, P, m) => {
  const L = flags(MAPS[m]).filter((_, i) => !G.own[i]), c = near(MAPS[m].flag, P);
  return near(c, L) || MAPS[m].flag;
};
const HOLD = {
  odak(G, P, E, m) {
    const fl = MAPS[m].flag, v = near(fl, E), on = v && d2(v, fl) < 330;
    for (const u of P) if (on) u.tg = v.id; else { u.tg = 0; u.tx = u.px ?? u.x; u.ty = u.py ?? u.y; }
  },
  usta(G, P, E, m) {
    const fl = MAPS[m].flag, v = near(fl, E), hot = v && d2(v, fl) < 70;
    const gun = !E.some(e => e.t !== 'art' && d2(e, fl) < 400) && near(fl, E.filter(e => e.t === 'art')); // dalga arasında yalnız kalan topçuya çıkış
    for (const u of P) {
      if (gun && u.t !== 'art') { u.tg = gun.id; continue; }
      const ok = e => d2(u, e) < RNG(u) && !(u.t === 'art' && d2(u, e) < 75);
      const t = v && ok(v) && M[u.t][v.t] > .1 ? v : E.filter(ok).reduce((b, e) => !b || M[u.t][e.t] / e.hp > M[u.t][b.t] / b.hp ? e : b, null);
      const far = u.t !== 'art' && (u.px === undefined || Math.hypot(u.px - fl.x, u.py - fl.y) > 100); // uzaktakini bayrağın çevresine çeker
      if (t) u.tg = t.id;
      else if (hot && u.t !== 'art') u.tg = v.id;
      else { u.tg = 0; u.tx = far ? fl.x + (u.id % 5 - 2) * 32 : u.px ?? u.x; u.ty = far ? fl.y - 20 - u.id % 3 * 25 : u.py ?? u.y; }
    }
  },
  hücum() {}
};
// Hava: sortisi varsa temas başlayınca hedefe saldırır; düşman uçağı yoldayken avcısını yarı olasılıkla yetiştirir (gerçek oyuncu da her zaman fark etmez).
const fly = (G, P, e) => {
  const A = G.air.p, L = SQ(G.m, G.pf).l, ftr = L.find(n => PLANES[n].r === 'ftr'), hits = L.filter(n => n !== ftr), z = G.air.q.find(z => z.s === 'e' && !z.bot);
  if (z) { z.bot = 1; if (ftr && A.n > 0 && A.pt <= 0 && Math.random() < .5) callAir('p', ftr); }
  if (e && hits.length && A.n > 0 && A.cd <= 0 && P.some(p => d2(p, e) < 260)) callAir('p', hits[Math.random() * hits.length | 0], e.x, e.y);
};
const BOTS = {
  odak(G, P, E, m) {
    const fl = aim(G, P, m), lead = P.filter(u => u.t !== 'art'), c = near(fl, lead.length ? lead : P);
    const v = near(c, E), clear = !E.some(e => d2(e, fl) < 130);
    for (const u of P) {
      const t = clear || !v ? fl : v, q = u.t !== 'art' && gate(u, m, t.y);
      if (q) { u.tg = 0; u.tx = q[0]; u.ty = q[1]; }
      else if (clear || !v) { if (u.t !== 'art') go(u, fl.x, fl.y); }
      else u.tg = v.id;
    }
  },
  usta(G, P, E, m) {
    const fl = aim(G, P, m), A = P.filter(u => u.t === 'art'), L = P.filter(u => u.t !== 'art');
    if (!L.length || !E.length) return BOTS.odak(G, P, E, m);
    const c = { x: L.reduce((a, u) => a + u.x, 0) / L.length, y: L.reduce((a, u) => a + u.y, 0) / L.length };
    const v = near(c, E), hot = E.filter(e => L.some(u => d2(u, e) < 165));
    if (hot.length) {
      const e = hot.reduce((a, b) => d2(c, b) + b.hp * .3 < d2(c, a) + a.hp * .3 ? b : a);
      for (const u of L) { const q = gate(u, m, e.y); if (q) { u.tg = 0; [u.tx, u.ty] = q; } else u.tg = e.id; }
    } else if (!E.some(e => d2(e, fl) < 130) && d2(c, v) > 250) for (const u of L) { const q = gate(u, m, fl.y); if (q) { u.tg = 0; [u.tx, u.ty] = q; } else go(u, fl.x, fl.y); }
    else {
      const d = d2(c, v), tight = L.filter(u => d2(u, c) < 110).length > L.length * .7;
      const want = A.length && G.t < 240 ? 215 : 0, k = tight ? Math.max(0, Math.min(45, d - want)) / d : 0;
      const x = c.x + (v.x - c.x) * k, y = c.y + (v.y - c.y) * k;
      for (const u of L) { const q = gate(u, m, y); if (q) { u.tg = 0; [u.tx, u.ty] = q; } else go(u, x, y); }
    }
    for (const u of A) u.tg = near(u, E).id;
  },
  hücum(G, P, E, m) {
    const fl = aim(G, P, m);
    for (const u of P) { const q = gate(u, m, fl.y); if (q) { u.tg = 0; u.tx = q[0]; u.ty = q[1]; } else go(u, fl.x, u.t === 'art' ? fl.y + 200 : fl.y); }
  },
  şerit(G, P, E, m) {
    const adv = Math.min(1, G.t / 120);
    for (const u of P) {
      u.tg = 0;
      if (u.t === 'art') { u.tx = u.x; u.ty = Math.max(u.y - 40, 560); }
      else { u.tx = m === 'ala' && u.y > 500 ? (u.id % 2 ? 270 : 382) : 300 + (u.id % 5 - 2) * 22; u.ty = Math.max(150, 800 - 600 * adv); }
    }
  }
};

function run(m, f, N) {
  const mp = MAPS[m], r = {};
  for (const [b, bot] of Object.entries(mp.hold ? HOLD : BOTS)) {
    let win = 0, t = 0;
    for (let n = 0; n < N; n++) {
      const G = S.G = newGame(m, f); S.MP = mp; S.fx = []; S.sel.clear();
      for (let i = 0; i < 9600 && G.st === 'play'; i++) {
        if (i % (b === 'şerit' ? 100 : 30) === 0) {
          const wait = mp.exit && !mp.exit.trk && !G.out; // çıkışta bekleyen yardım birliği, ilk birlik çıkana kadar yerinde kalır
          const P = G.U.filter(u => u.s === 'p' && u.t !== 'trk' && !(wait && u.py < 300)), E = G.U.filter(u => u.s === 'e');
          bot(G, P, E, m);
          const e = b === 'şerit' ? E.find(u => u.t === 'at') || E[0] : near(near(mp.flag, P), E);
          if (!(mp.hold && b === 'hücum')) fly(G, P, e);
          if (mp.hold && b === 'hücum') ;
          else if (G.ab.p <= 0 && mp.hold && f === 'uk') { if (e && d2(e, mp.flag) < 200) useAb('p', mp.flag.x, mp.flag.y - 30); } // sis kendi mevzisine
          else if (G.ab.p <= 0 && e && (b === 'şerit' || P.some(p => d2(p, e) < 260))) useAb('p', e.x, e.y);
        }
        update(.05);
      }
      if (G.win) { win++; t += G.t; }
    }
    r[b] = [Math.round(win / N * 100), win ? Math.round(t / win) : 0];
  }
  return r;
}

const N = +process.argv[2] || 20, only = process.argv[3]?.split(',');
if (process.send) process.on('message', ([m, f]) => process.send(run(m, f, N)));
else {
  const jobs = Object.entries(MAPS).filter(([m]) => !only || only.includes(m)).flatMap(([m, mp]) => (mp.only ? [mp.only] : mp.s).map(f => [m, f]));
  const out = [], next = (w, i = jobs.findIndex((_, k) => !(k in out))) => {
    if (i < 0) return w.kill();
    out[i] = null;
    w.once('message', r => { out[i] = r; next(w); });
    w.send(jobs[i]);
  };
  const W = Array.from({ length: Math.min(jobs.length, Math.max(1, availableParallelism() - 2)) }, () => fork(process.argv[1], [N], { execArgv: ['--no-warnings'] }));
  W.forEach(w => next(w));
  await Promise.all(W.map(w => new Promise(r => w.on('exit', r))));
  const av = {};
  jobs.forEach(([m, f], i) => {
    if (!out[i]) { console.log(m, f, 'HATA'); process.exitCode = 1; return; }
    console.log(m, f, Object.entries(out[i]).map(([b, [w, t]]) => { (av[b] ??= []).push(w); return `  ${b} %${String(w).padStart(3)} ${String(t).padStart(3)} sn`; }).join(''));
  });
  console.log('ortalama', Object.entries(av).map(([b, l]) => `${b} %${Math.round(l.reduce((a, c) => a + c, 0) / l.length)}`).join('  '));
}
