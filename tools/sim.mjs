// Denge ölçümü: botu her cephede ve oynanabilir her taraf için N kez oynatır, ekran gerekmez.
// Çalıştırma: node tools/sim.mjs [N=20] [harita,harita]   Çıktı: kazanma oranı, ortalama süre, sonda kalan birlikler.
const g = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : g, apply: () => g, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => g }) };
const { S } = await import('../js/state.js'), { MAPS } = await import('../js/maps.js'), { newGame, update, useAb } = await import('../js/game.js');
const N = +process.argv[2] || 20, only = process.argv[3]?.split(',');
for (const [m, mp] of Object.entries(MAPS)) for (const f of mp.only ? [mp.only] : mp.s) {
  if (only && !only.includes(m)) continue;
  let win = 0, t = 0, pl = 0, el = 0;
  for (let n = 0; n < N; n++) {
    const G = S.G = newGame(m, f); S.MP = mp; S.fx = []; S.sel.clear();
    for (let i = 0; i < 8000 && G.st === 'play'; i++) {
      if (i % 100 === 0) {
        const E = G.U.filter(u => u.s === 'e'), adv = Math.min(1, i / 2400);
        for (const u of G.U) if (u.s === 'p') {
          u.tg = 0;
          if (u.t === 'art') { u.tx = u.x; u.ty = Math.max(u.y - 40, 560); }
          else { u.tx = m === 'ala' && u.y > 500 ? (u.id % 2 ? 270 : 382) : 300 + (u.id % 5 - 2) * 22; u.ty = Math.max(150, 800 - 600 * adv); }
        }
        if (G.ab.p <= 0 && E.length) { const e = E.find(u => u.t === 'at') || E[0]; useAb('p', e.x, e.y); }
      }
      update(.05);
    }
    win += !!G.win; t += G.t; for (const u of G.U) u.s === 'p' ? pl++ : el++;
  }
  console.log(`${m} ${f}  kazanma %${String(Math.round(win / N * 100)).padStart(3)}  süre ${String(Math.round(t / N)).padStart(3)}  kalan ${(pl / N).toFixed(1)} / düşman ${(el / N).toFixed(1)}  (başlangıç ${mp.A.length} / ${mp.D.length}+${mp.wave.length})`);
}
