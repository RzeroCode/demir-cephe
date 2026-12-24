// Modüller arasında paylaşılan oyun durumu.
// G: anlık oyun (snapshot ile saklanan düz JSON), MP: seçili harita tanımı.
export const S = {
  G: null,
  MP: null,
  sel: new Set(),
  fx: [],
  paused: true,
  aim: false, // true: özel yetenek, uçak adı: hava saldırısı hedef bekliyor
  box: null, // basılı tutup sürükleyerek çizilen seçim alanı [x, y, x2, y2], harita birimi
  cam: { x: 300, y: 450, z: 1 }, // kamera: bakılan nokta ve yakınlık (CSS pikseli / harita birimi)
  hudT: 0,
  msg: { t: '', l: 0 }
};

export function toast(t) { S.msg.t = t; S.msg.l = 4; }
