/* Målarbokens service worker. Nätet först, cachen bara när nätet saknas.
   Bara egna filer under /spel/farg/: Gemini, Homey och skrivaren går orörda förbi. */
const CACHE = 'malarboken-1.0.0';
const FILER = ['./', 'index.html', 'malarboken.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable-512.png', 'ikon-apple.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('malarboken-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(fetch(r).then(svar => {
    if (svar.ok) { const kopia = svar.clone(); caches.open(CACHE).then(c => c.put(r, kopia)); }
    return svar;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(t => t || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
