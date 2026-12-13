// Service worker Kolektor App. Naikkan nomor V setiap kali daftar SHELL berubah.
const V = 'kolektor-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/logo.png', 'icons/favicon-32.png'];
const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL);
    try { await c.put(CDN, await fetch(CDN, { mode: 'no-cors' })); } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  // Data dan login Supabase TIDAK PERNAH disimpan di cache: selalu langsung ke jaringan.
  if (u.hostname.endsWith('supabase.co') || u.hostname.endsWith('supabase.in')) return;

  // Library Supabase dari CDN: pakai salinan lokal agar aplikasi bisa terbuka saat sinyal buruk.
  if (r.url === CDN) {
    e.respondWith(caches.match(CDN).then(h => h || fetch(r).then(x => {
      const k = x.clone(); caches.open(V).then(c => c.put(CDN, k)); return x;
    })));
    return;
  }

  if (u.origin !== location.origin) return;

  // Halaman aplikasi: ambil versi terbaru dari jaringan, cadangan dari cache.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(x => {
      if (x.ok) { const k = x.clone(); caches.open(V).then(c => c.put('index.html', k)); }
      return x;
    }).catch(() => caches.match('index.html').then(h => h || caches.match('./'))));
    return;
  }

  // Ikon dan berkas statis: cache dulu, diperbarui di belakang layar.
  e.respondWith(caches.match(r).then(h => {
    const n = fetch(r).then(x => { if (x.ok) { const k = x.clone(); caches.open(V).then(c => c.put(r, k)); } return x; }).catch(() => h);
    return h || n;
  }));
});
