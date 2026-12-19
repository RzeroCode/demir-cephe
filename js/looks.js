// Birliklerin kuşbakışı görünüşü; anahtar, birliğin oyundaki adı. Araçlar sağa (+x) bakar, çizimi render.js yapar.
// Tank: trk [yarım boy, yarım en, palet eni], hull / tur gövde ve taretin yarısı [x, y] (öbür yarısı aynalanır),
// gw: namlu kalınlığı, mb: namlu ağzı freni, cup: kapaklar [x, y, r], add: iki yandaki parçalar [x, y, en, boy],
// sk: yan zırh (Schürzen), tsk: taret çevresinde zırh, open: üstü açık taret, camo: kamuflaj rengi, em: amblem [x, ölçek].
// Top: shd kalkanın yarısı, box: tek kollu kundak, ring: dairesel tabla, cross: haç biçimli kundak, truck: kamyon (load: branda rengi; yoksa roketatar).
// Asker: h miğfer, b üniforma rengi, mk miğfer işareti. Makineli: gw namlu kalınlığı, whl tekerlekli ve kalkanlı.
// Namlu ucu (gl) burada değil, units.js ve factions.js içindedir; atış alevi de oradan çıkar.
const T34 = { trk: [13, 10, 4.5], hull: [[-12.5, 6], [6, 6], [13, 3.5]], add: [[-11, 8.5, 6, 2.4]] };

export const LOOK = {
  'T-34/76': { ...T34, tur: [[-3, 3], [0, 5], [6, 4.4], [9, 2]], gw: 2.4, cup: [[1.5, -2.2, 1.8], [1.5, 2.2, 1.8]], em: [-8, .75] },
  'T-34/85': { ...T34, tur: [[-7, 3], [-4, 6], [3, 6.8], [9, 4.6], [10.5, 2]], gw: 2.8, cup: [[-2, -3.4, 2.1]], em: [3, .75] },
  'SU-85': { ...T34, tur: [[-3.5, 5.6], [4, 5.8], [10, 3.4], [12, 1.8]], gw: 2.8, cup: [[-.5, 3, 2.1]], em: [-8.5, .75] }, // taretsiz
  'KV-1': { trk: [14.5, 11.5, 5], hull: [[-14, 7], [13, 7], [14.5, 5]], tur: [[-9.5, 4.5], [-7, 6.5], [4, 6.5], [8, 4]], gw: 2.6, cup: [[-5, 0, 2.2]], em: [1, .85] },
  'IS-2': { trk: [15, 11, 4.5], hull: [[-14.5, 7], [5, 7], [15, 2.5]], tur: [[-6, 3], [-4, 6.5], [4, 7.4], [10, 4.5], [11.5, 2.6]], gw: 3.6, mb: 1, cup: [[-1.5, -3.8, 2.3]], add: [[-13, 9, 9, 2.8]], em: [4, .85] },

  'M4 Sherman': { trk: [12.5, 9.5, 4], hull: [[-12, 7], [7, 7], [11, 5.5], [12.5, 3]], tur: [[-7, 2.5], [-6, 4.8], [-3, 6.2], [1, 6.5], [4.5, 5.2], [6.5, 3]], gw: 2.6, em: [-1, 1] },
  'M4A1(76) Sherman': { trk: [13, 9.8, 4], hull: [[-12.5, 7], [6, 7.4], [11, 6], [13, 3]], tur: [[-9, 2.5], [-8, 5], [-4, 6.6], [1, 6.8], [5.5, 5], [7.5, 3]], gw: 2.6, cup: [[-2, -3.2, 2.1], [-1.5, 3, 1.7]], em: [-11, .6] },
  'M10 tank avcısı': { trk: [12.5, 10, 4], hull: [[-12.5, 8.5], [6, 8.5], [13, 5]], tur: [[-7, 4.5], [-4, 6.5], [4, 5], [7, 2.5]], open: 1, gw: 2.6, em: [-10, .6] },
  'M18 Hellcat': { trk: [11.5, 8.5, 3], hull: [[-11, 5.5], [5, 5.5], [11.5, 2]], tur: [[-5.5, 2], [-4, 4.4], [0, 5], [4.5, 2.5]], open: 1, gw: 2.4, mb: 1, em: [-8.5, .55] },

  'Cromwell': { trk: [13, 9.5, 4], hull: [[-13, 6], [12.5, 6]], tur: [[-6, 6], [5.5, 6]], gw: 2.6, mb: 1, cup: [[-2, -2.4, 2], [-4.6, -4.6, .7], [4.1, -4.6, .7], [-4.6, 4.6, .7], [4.1, 4.6, .7]], em: [-9.5, .75] },
  'Sherman Firefly': { trk: [13.5, 9.5, 4], hull: [[-13, 7], [8, 7], [13, 4.5]], tur: [[-10.5, 3.2], [-6.5, 3.4], [-5.5, 5], [-2, 6.4], [1.5, 6.4], [5, 5], [7, 3]], gw: 2.4, mb: 1, cup: [[-.5, -2.8, 2]], em: [-4.5, .7] },
  'Churchill': { trk: [17, 11, 5], hull: [[-15.5, 6.5], [11, 6.5]], tur: [[-2, 5.5], [0, 6], [8, 6], [9.5, 4]], gw: 2.6, cup: [[1.5, -2.8, 2]], add: [[-6, 10.5, 7, 3]], em: [-9, .95] },
  'Crusader': { trk: [12.5, 8.8, 3.2], hull: [[-12, 5.5], [8, 5.5], [12.5, 3]], tur: [[-7.5, 1.5], [-2, 6.8], [2, 6.8], [8, 1.5]], gw: 1.8, cup: [[-1, 0, 2]], em: [-9.5, .65] },

  'Panzer III': { trk: [11.5, 8.5, 3.4], hull: [[-11, 5.2], [10, 5.2], [11.5, 4]], tur: [[-6, 3.2], [-3.5, 4.6], [3, 4.6], [5, 3]], gw: 1.8, cup: [[-3.5, 0, 1.8]], em: [-8.8, .6] },
  'Panzer IV': { trk: [12.5, 9.5, 4], hull: [[-12, 6.2], [11, 6.2], [12.5, 5]], sk: 1, tsk: 1, tur: [[-5, 3.6], [-3, 5], [4, 5], [6.5, 3]], gw: 2.4, mb: 1, cup: [[-2.5, 0, 2]], em: [-10, .6] },
  'StuG III': { trk: [12, 9, 3.6], hull: [[-11.5, 5.8], [10, 5.8], [12, 4.5]], sk: 1, tur: [[-5.5, 5.4], [2, 5.8], [6.5, 3.6], [9, 1.8]], gw: 2.4, mb: 1, cup: [[-2.5, -3, 1.9]], em: [-8.8, .6] }, // taretsiz: tur sabit üst yapı
  'Panther': { trk: [15, 11, 4.5], hull: [[-15, 7.5], [5, 7.5], [15.5, 4.5]], sk: 1, tur: [[-8.5, 5], [-2, 5.8], [6, 4.2], [8, 4.2]], gw: 2.6, mb: 1, cup: [[-4.5, -2, 2]], camo: '#66703c', em: [-11.5, .75] },
  'Tiger I': { trk: [14, 12.5, 5.5], hull: [[-13.5, 8], [13, 8]], tur: [[-9, 2.5], [-8, 5], [-5, 6.8], [0, 7.2], [6.5, 7.2]], gw: 3.4, mb: 1, cup: [[-3.5, -3.6, 2.2], [2, 3.4, 1.6]], add: [[-15.5, 2.5, 2.5, 3.5]], em: [-11.2, .7] },
  'Tiger II': { trk: [17, 13, 5.5], hull: [[-17, 8.5], [6, 8.5], [17.5, 4.5]], sk: 1, tur: [[-12, 5], [-5, 6.6], [7, 4], [9, 3]], gw: 3.2, mb: 1, cup: [[-5, -2.6, 2.2]], camo: '#75492f', em: [-14.5, .75] },

  'Katyuşa': { truck: 1 },
  'GMC kamyonu': { truck: 1, load: '#a39a72' },
  'ZiS-3 topu': { shd: [[3, 0], [2, 8], [0, 8], [0, 0]], gw: 2.4, mb: 1 },
  '57 mm tanksavar': { shd: [[3, 0], [3, 7], [1, 9], [0, 0]], gw: 1.8 },
  '6 librelik tanksavar': { shd: [[4, 0], [4, 6], [2, 6], [1, 0]], gw: 1.8, mb: 1 },
  'Pak 40 tanksavarı': { shd: [[5, 0], [3, 4], [-2, 9], [-3, 8], [2, 0]], gw: 2.6, mb: 1 },
  '88 mm Flak': { cross: 1, shd: [[6, 0], [6, 6], [3, 8], [3, 0]], gw: 3.2 },
  '105 mm obüs': { shd: [[4, 0], [4, 6], [1, 7], [1, 0]], gw: 4 },
  '25 librelik top': { ring: 1, box: 1, shd: [[4, 0], [4, 5], [1, 5], [1, 0]], gw: 3, mb: 1 },
  'leFH 18 obüsü': { shd: [[5, 0], [2, 8], [0, 8], [2, 0]], gw: 3.4, mb: 1 },

  'Maxim takımı': { gw: 3.2, whl: 1 },
  'Browning takımı': { gw: 2.2 },
  'Vickers takımı': { gw: 3.8 },
  'MG 42 takımı': { gw: 1.6 },

  'Ranger mangası': { mk: '#e08a2c' },
  'Paraşütçü mangası': { h: '#8a3038', b: '#4d5232' },
  'Fallschirmjäger mangası': { h: '#7c8468', b: '#48503a' },
  'Volkssturm mangası': { h: '#5d5a58', b: '#37302b' }
};
