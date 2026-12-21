// Naikkan versi setiap kali ada perubahan pada daftar SHELL atau file CSS/HTML
const V = 'kolektor-v19';

const SHELL = [
  './',
  'index.html',
  'app.js',
  'supabase.js',
  'tema-kolektor.css', // Ditambahkan agar tema tidak hilang saat offline
  'manifest.json',
  'icon.svg',
];

const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';

// 1. INSTALL: Simpan aset inti & library Supabase
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL);
    try {
      // Hapus { mode: 'no-cors' } agar response valid & bisa dieksekusi saat offline
      const res = await fetch(CDN);
      if (res.ok) await c.put(CDN, res);
    } catch (_) {}
    await self.skipWaiting();
  })());
});

// 2. ACTIVATE: Bersihkan cache versi lama
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k !== V) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

// 3. FETCH: Atur lalu lintas data & aset
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  // A. API & Auth Supabase: Selalu langsung ke jaringan (real-time)
  if (u.hostname.endsWith('supabase.co') || u.hostname.endsWith('supabase.in')) return;

  // B. Library Supabase dari CDN: Cache-First (sangat jarang berubah)
  if (r.url === CDN) {
    e.respondWith(
      caches.match(CDN).then(cached => cached || fetch(r).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(V).then(c => c.put(CDN, clone));
        }
        return res;
      }))
    );
    return;
  }

  // Abaikan domain eksternal lainnya
  if (u.origin !== location.origin) return;

  // C. Halaman HTML & File CSS/JS Lokal: Network-First (selalu tampilkan desain terbaru)
  if (r.mode === 'navigate' || r.destination === 'style' || r.destination === 'script') {
    e.respondWith(
      fetch(r)
        .then(res => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(V).then(c => c.put(r, clone));
          }
          return res;
        })
        .catch(() => caches.match(r).then(cached => cached || (r.mode==='navigate' ? caches.match('index.html') : Response.error())))
    );
    return;
  }

  // D. Ikon & Gambar: Cache-First dengan pembaruan di latar belakang
  e.respondWith(
    caches.match(r).then(cached => {
      const networkFetch = fetch(r).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(V).then(c => c.put(r, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});

self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
