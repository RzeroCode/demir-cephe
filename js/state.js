// Modüller arasında paylaşılan oyun durumu.
// G: anlık oyun (snapshot ile saklanan düz JSON), MP: seçili harita tanımı.
export const S = {
  G: null,
  MP: null,
  sel: new Set(),
  fx: [],
  paused: true,
  aim: false,
  hudT: 0,
  msg: { t: '', l: 0 }
};

export function toast(t) { S.msg.t = t; S.msg.l = 4; }
