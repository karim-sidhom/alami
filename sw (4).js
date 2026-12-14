/* Alami — service worker : rend le site installable et l'ouvre même sans réseau (dernière version vue).
   Pages et fichiers du site : toujours la dernière version du serveur (sans passer par la mémoire du navigateur),
   copie locale seulement si hors ligne.
   Tout ce qui vient d'ailleurs (actus, base de données, traduction, YouTube) passe sans être gardé. */
const VERSION = 'alami-v28';
const SHELL = [
  './', 'index.html', 'memoire.html', 'messagerie.html',
  'aalami-lang.js?v=9', 'aalami-store.js?v=8', 'alami-media.js?v=15', 'alami-mosque.js?v=9', 'kieda-compte.js?v=1', 'memoire-bridge.js?v=7', 'aalami-lang.js?v=7', 'aalami-store.js?v=7', 'manifest.webmanifest',
  'icons/sigle.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
      .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
