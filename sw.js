/* Alami — service worker : rend le site installable et l'ouvre même sans réseau (dernière version vue).
   Pages et fichiers du site : toujours la dernière version du serveur (sans passer par la mémoire du navigateur),
   copie locale seulement si hors ligne.
   Tout ce qui vient d'ailleurs (actus, base de données, traduction, YouTube) passe sans être gardé.
   🔔 Reçoit aussi les notifications (messages et appels) envoyées par le relais alami-push, même Alami fermé. */
const VERSION = 'alami-v31';
const SHELL = [
  './', 'index.html', 'memoire.html', 'messagerie.html',
  'aalami-lang.js?v=9', 'aalami-store.js?v=8', 'alami-media.js?v=15', 'alami-mosque.js?v=9', 'kieda-compte.js?v=1', 'memoire-bridge.js?v=7', 'alami-push.js?v=2', 'aalami-lang.js?v=7', 'aalami-store.js?v=7', 'manifest.webmanifest',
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

/* ---------- 🔔 notifications : messages et appels ---------- */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  e.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    // la messagerie est ouverte et regardée : elle sonne déjà elle-même
    if (wins.some(c => c.visibilityState === 'visible' && c.focused && /messagerie\.html/.test(c.url))) { recu(d, 'page-ouverte'); return; }
    const from = String(d.from || ''), call = d.type === 'call';
    const o = {
      body: d.body || 'Alami', icon: 'icons/icon-192.png', badge: 'icons/favicon-64.png', dir: 'auto',
      tag: (d.type === 'msg' ? 'msg-' : 'call-') + from, renotify: true, timestamp: d.t || Date.now(),
      requireInteraction: call, silent: false,
      actions: call ? [{ action: 'answer', title: '📞 رد / Décrocher' }, { action: 'decline', title: 'رفض / Refuser' }] : [],
      vibrate: call ? [900, 400, 900, 400, 900, 400, 900, 400, 900] : [200, 100, 200],
      data: { url: 'messagerie.html', type: d.type, from, sid: d.sid, until: call ? Date.now() + 45000 : 0 }
    };
    let shown = 'ok';
    try { await self.registration.showNotification(d.title || 'Alami', o); } catch (x) { shown = String(x && (x.name + ': ' + x.message)).slice(0, 150); }
    recu(d, shown);
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, act = e.action || '';
  const target = new URL((d.url || 'messagerie.html') + (act === 'answer' ? '#answer' : ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find(c => /messagerie\.html/.test(c.url)) || null;
    if (w) {
      if (d.type === 'call' && act) w.postMessage({ type: 'alami-call', act });   // la messagerie décroche ou refuse elle-même
      if (act !== 'decline') { try { await w.focus(); } catch (x) {} }
      return;
    }
    if (act === 'decline') return;
    await clients.openWindow(target);   // appli fermée : on l'ouvre ; avec « Décrocher », elle décroche dès que l'appel arrive
  })());
});

/* accusé de réception (rubrique pushrecv) : pour vérifier à distance que les notifications arrivent */
function recu(d, shown) {
  try {
    const K = 'sb_publishable_cmj3m3go11BMP07E6SLUSw_Aw-c4R2U';
    return fetch('https://dpmgtuhgwmnuhefwatbf.supabase.co/rest/v1/ala_store?on_conflict=kind,key', { method: 'POST',
      headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ kind: 'pushrecv', key: String(d.to || 'x') + '.' + Date.now(), data: { type: d.type, from: d.from, sid: d.sid, shown, v: VERSION, t: Date.now() }, updated_at: new Date().toISOString() }]) }).catch(() => {});
  } catch (x) {}
}
