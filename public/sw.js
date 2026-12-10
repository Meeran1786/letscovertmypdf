/* LetsConvertPDF service worker: makes the app installable and lets every
   on-device tool work with no connection. It never touches /api/ requests or
   any file the user processes; those never go through the network anyway.

   - install: caches the app shell and the libraries every page needs.
   - "prepare offline" (a message from the page): also caches the engines that
     load on demand (password tools, OCR in English, digital signatures), with
     progress reported back to the page. The AI model has its own cache.
   - fetch: pages network-first with the cached app as fallback; libraries and
     engines cache-first; our own scripts network-first, cached copy offline. */
const VERSION = 'lcpdf-r8-1';
const SHELL = ['/', '/js/strict.js', '/js/engine.js', '/js/audiences.js', '/js/tools.jsx.js', '/js/r2.jsx.js', '/js/r3.jsx.js', '/js/r4.jsx.js', '/js/ads.jsx.js', '/js/r5.jsx.js', '/js/r6.jsx.js', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/howto.json'];
const LIBS = [
  'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
  'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdn.tailwindcss.com',
];
const CDN = ['unpkg.com', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

const put = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
  return res;
};
// Cross-origin libraries: CORS when the CDN allows it, otherwise an opaque copy.
const grab = (url) => fetch(url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(url, { mode: 'no-cors' }));
async function cacheAll(urls, onEach) {
  const c = await caches.open(VERSION); let done = 0, failed = 0;
  for (const u of urls) {
    try {
      if (!(await c.match(u, { ignoreSearch: false }))) { const r = await grab(u); if (r.ok || r.type === 'opaque') await c.put(u, r); else failed++; }
    } catch { failed++; }
    done++; onEach && onEach(done, urls.length, failed);
  }
  return { done, failed };
}

self.addEventListener('install', (e) => {
  e.waitUntil(cacheAll([...SHELL, ...LIBS]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lcpdf-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  const d = e.data || {};
  const reply = (msg) => e.source && e.source.postMessage(msg);
  if (d.type === 'offline-status') {
    e.waitUntil((async () => {
      const m = await fetch('/offline-manifest.json').then(r => r.json()).catch(() => null);
      const c = await caches.open(VERSION);
      const list = m ? [...m.shell, ...m.libs, ...m.engines] : [...SHELL, ...LIBS];
      let have = 0; for (const u of list) if (await c.match(u)) have++;
      reply({ type: 'offline-status', have, total: list.length, version: VERSION });
    })());
  }
  if (d.type === 'prepare-offline') {
    e.waitUntil((async () => {
      const m = await fetch('/offline-manifest.json').then(r => r.json()).catch(() => null);
      const list = m ? [...m.shell, ...m.libs, ...m.engines] : [...SHELL, ...LIBS];
      const r = await cacheAll(list, (done, total, failed) => reply({ type: 'offline-progress', done, total, failed }));
      reply({ type: 'offline-done', ...r, total: list.length });
    })());
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && url.pathname.startsWith('/api/')) return;

  // Pages: network first so updates arrive; offline, any page opens the cached
  // app, which shows the right tool for the address.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => put(req, r)).catch(() => caches.match(req).then((r) => r || caches.match('/'))));
    return;
  }

  // Versioned engines and CDN libraries never change: cache first.
  if ((sameOrigin && url.pathname.startsWith('/vendor/')) || CDN.includes(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => put(req, r))));
    return;
  }

  // Our own scripts and icons: network first so they always match the page,
  // cached copy when offline (the ?v= hash may differ from the cached one).
  if (sameOrigin) e.respondWith(fetch(req).then((r) => put(req, r)).catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true }))));
});
