// GitHub Pages dosyaları tarayıcıda 10 dakika saklatır; her açılışta sunucuya sorarak yeni sürümü hemen göster.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function fresh(r) {
  const a = await fetch(r.url, { cache: 'no-cache' }), h = new Headers(a.headers);
  h.set('Cache-Control', 'no-cache'); // yoksa sekmenin bellek önbelleği eski dosyayı buraya sormadan kullanır
  return new Response(a.body, { status: a.status, statusText: a.statusText, headers: h });
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(fresh(r).catch(() => fetch(r))); // hata olursa olağan yoldan dene
});
