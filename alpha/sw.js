// Web/app/sw.js — keeps Vertexarium's own files on the device, so the installed app opens and works with no network (pack.py fills in the
// two names below). The answer comes from the kept copy at once; a new build is fetched in the background and waits until
// the person says Update Now (app.js), or until the app is next closed and opened.
const NAME = 'vxalpha-9a1d8e120c3f', FILES = ["./", "app.bin", "favicon.ico", "icons/apple-touch-icon-120.png", "icons/apple-touch-icon-152.png", "icons/apple-touch-icon-167.png", "icons/apple-touch-icon-180.png", "icons/favicon-16.png", "icons/favicon-32.png", "icons/favicon-48.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "tex-0cdaeca066.bin", "tex-licenses.txt"];
// TeX is one of the files; its name changes with what is in it, so a new build takes the one already on the device
const have = async (c, f) => { const old = /^tex-\w+\.bin$/.test(f) && (await caches.match(new URL(f, self.registration.scope).href)); return old ? c.put(f, old) : c.add(new Request(f, { cache: 'reload' })); };
self.addEventListener('install', (ev) => ev.waitUntil(caches.open(NAME).then((c) => Promise.all(FILES.map((f) => have(c, f))))));
self.addEventListener('message', (ev) => { if (ev.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', (ev) => ev.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k === 'vxtex' || (k.startsWith('vxalpha-') && k !== NAME)).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (ev) => {
  if (/[?&]fresh=/.test(ev.request.url)) return;   // the install page asks the site itself for its newest copy (alpha.py)
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(caches.open(NAME).then((c) => c.match(ev.request, { ignoreSearch: true })).then((r) => r || fetch(ev.request)));
});
