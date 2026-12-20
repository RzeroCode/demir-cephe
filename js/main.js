// Giriş noktası: oyun döngüsü ve başlangıç.
import { S } from './state.js';
import { MAPS } from './maps.js';
import { setMap, bake, resetDecals } from './terrain.js';
import { update } from './game.js';
import { draw, resize } from './render.js';
import { hud, menu, show, endScreen } from './ui.js';

let last = 0;

function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0);
  last = ts;
  if (!S.paused && S.G.st === 'play') {
    update(dt);
    if (S.msg.l > 0) S.msg.l -= dt;
    if (S.G.st === 'end') endScreen();
  }
  draw();
  S.hudT -= dt;
  if (S.hudT <= 0) { hud(); S.hudT = .25; }
  requestAnimationFrame(loop);
}

// d: sayfa yeniden yüklendiyse kaydedilmiş oyun durumu
function start(d) {
  resize();
  if (d && d.U && d.st === 'play' && MAPS[d.m] && d.ab && d.air && Array.isArray(d.cap) && d.U.every(u => u.n && u.px)) {
    S.G = d; setMap(d.m); S.paused = true;
    show('Oyun duraklatıldı', 'Kaldığın yerden devam edebilirsin.', [['Devam et', 'go', 1], ['Menü', 'menu']]);
  } else menu();
  requestAnimationFrame(loop);
}

// yazı tipi geç yüklenirse harita etiketlerini yeniden çiz
document.fonts?.ready.then(() => { if (S.G && (S.G.st === 'menu' || S.G.t < 1)) { bake(); resetDecals(); } });

navigator.serviceWorker?.register('sw.js').catch(() => {}); // yeni sürüm önbelleğe takılmasın

window.claude?.hot?.snapshot(() => S.G);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
