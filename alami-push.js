/* Alami — 🔔 notifications même quand Alami est fermé (messages et appels).
   1. Ce téléphone s'abonne aux notifications (Web Push) et range son abonnement dans la base (rubrique « push », clé = identifiant du téléphone).
   2. Quand on envoie un message ou qu'on appelle, la page demande au relais (Cloudflare Worker « alami-push ») de prévenir l'autre téléphone.
   3. Le service worker (sw.js) affiche la notification ; la toucher ouvre la messagerie.
   Chargé dans index.html et messagerie.html.                                                                          */
(function () {
  'use strict';
  if (window.AlamiPush) return;
  var RELAIS = 'https://alami-push.lordsidhom78.workers.dev';
  var VAPID = 'BB8CEhMU-vZpuQIo8oKVHZyeym9-dcc7nHS37wZsntbv2THfMHUQqLujTKpEY21-1UAxn1pZBTz_KTFGjw2Ism4';
  var REST = 'https://dpmgtuhgwmnuhefwatbf.supabase.co/rest/v1/ala_store', KEY = 'sb_publishable_cmj3m3go11BMP07E6SLUSw_Aw-c4R2U';
  var ok = false;
  try { ok = 'serviceWorker' in navigator && !!navigator.serviceWorker && 'PushManager' in window && 'Notification' in window; } catch (e) {}

  function dev() { try { return localStorage.getItem('shk_dev') || ''; } catch (e) { return ''; } }
  function devs() {   // l'identifiant actuel + ceux des autres comptes Alami ouverts sur ce téléphone : les amis peuvent avoir gardé un ancien
    var l = [dev()];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('alami-prof-') === 0) { try { var d = JSON.parse(localStorage.getItem(k) || '{}').shk_dev; if (d) l.push(d); } catch (e) {} } } } catch (e) {}
    l = l.filter(function (d, i) { return /^[A-Za-z0-9_-]{3,40}$/.test(d) && l.indexOf(d) === i; });
    var u = ''; try { u = (window.AalamiStore && AalamiStore.uid && AalamiStore.uid()) || localStorage.getItem('aalami-uid') || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{3,40}$/.test(u) && l[0]) l.push('u.' + u + '.' + l[0]);   // le compte de la personne, un rang par appareil : la suit sur tous ses téléphones
    return l;
  }
  function lang() { var l = (window.AalamiLang && AalamiLang.lang) || document.documentElement.lang || 'fr'; l = String(l).slice(0, 2); return /^(fr|ar|en|zh)$/.test(l) ? l : 'fr'; }
  function keyBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  function sameKey(sub) { try { var k = sub.options && sub.options.applicationServerKey; if (!k) return true; var a = new Uint8Array(k), b = keyBytes(VAPID); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); } catch (e) { return true; } }

  /* ----- abonnement de ce téléphone ----- */
  var busy = null;
  function diag(st, err) {
    try {
      if (!/^[A-Za-z0-9_-]{3,40}$/.test(dev())) return;
      var d = { st: st, err: String(err || '').slice(0, 200), perm: ('Notification' in window) ? Notification.permission : 'none', ok: ok ? 1 : 0, app: (function () { try { return matchMedia('(display-mode: standalone)').matches ? 1 : 0; } catch (e) { return 0; } })(), ref: String(document.referrer || '').slice(0, 60), ua: navigator.userAgent.slice(0, 160), page: location.pathname, t: Date.now() };
      fetch(REST + '?on_conflict=kind,key', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([{ kind: 'pushdiag', key: dev(), data: d, updated_at: new Date().toISOString() }]) }).catch(function () {});
    } catch (e) {}
  }
  function ensure() {
    if (!ok || Notification.permission !== 'granted' || !/^[A-Za-z0-9_-]{3,40}$/.test(dev())) { diag('skip'); return Promise.resolve(false); }
    return busy || (busy = (async function () {
      try {
        var reg = await navigator.serviceWorker.getRegistration();
        if (!reg) reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
        reg = await navigator.serviceWorker.ready;
        var sub = await reg.pushManager.getSubscription();
        if (sub && !sameKey(sub)) { try { await sub.unsubscribe(); } catch (e) {} sub = null; }
        if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) });
        var j = sub.toJSON(), ids = devs(), sig = ids.join(',') + '|' + lang() + '|' + j.endpoint, last = {};
        try { last = JSON.parse(localStorage.getItem('alami-push') || '{}'); } catch (e) {}
        if (last.sig === sig && Date.now() - (last.t || 0) < 3 * 864e5) { diag('cached'); return true; }   // déjà rangé il y a moins de 3 jours
        var app = matchMedia('(display-mode: standalone)').matches || document.referrer.indexOf('android-app://') === 0;
        var r = await fetch(REST + '?on_conflict=kind,key', {
          method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(ids.map(function (id) { return { kind: 'push', key: id, data: { sub: { endpoint: j.endpoint, keys: j.keys }, dev: dev(), lang: lang(), app: app ? 1 : 0, t: Date.now() }, updated_at: new Date().toISOString() }; }))
        });
        if (r.ok) try { localStorage.setItem('alami-push', JSON.stringify({ sig: sig, t: Date.now() })); } catch (e) {}
        diag(r.ok ? 'saved' : 'save-failed', r.status);
        return r.ok;
      } catch (e) { diag('error', e && (e.name + ': ' + e.message)); return false; } finally { busy = null; }
    })());
  }

  /* quand un bouton du site demande la permission (ex. 🔔 dans « Mes amis »), on s'abonne dans la foulée */
  if (ok && Notification.requestPermission) {
    var ask = Notification.requestPermission.bind(Notification);
    try {
      Notification.requestPermission = function (cb) {
        var p = ask(); return Promise.resolve(p).then(function (r) { if (r === 'granted') ensure(); hideBar(); if (typeof cb === 'function') cb(r); return r; });
      };
    } catch (e) {}
  }

  /* ----- petite barre « 🔔 Activer » (le téléphone ne demande la permission qu'après un toucher) ----- */
  var TX = {
    fr: ['🔔 Être prévenu des messages et des appels, même Alami fermé', 'Activer', 'Plus tard'],
    ar: ['🔔 تلقَّ إشعارًا بالرسائل والمكالمات حتى وعالمي مغلق', 'تفعيل', 'لاحقًا'],
    en: ['🔔 Get notified of messages and calls, even when Alami is closed', 'Turn on', 'Later'],
    zh: ['🔔 即使 Alami 关闭也能收到消息和来电通知', '开启', '以后']
  };
  var bar = null;
  function hideBar() { if (bar) { bar.remove(); bar = null; } }
  function showBar() {
    if (!ok || Notification.permission !== 'default' || bar || document.getElementById('frBell')) return;
    try { if (Date.now() - (+localStorage.getItem('alami-push-later') || 0) < 3 * 864e5) return; } catch (e) {}
    var t = TX[lang()] || TX.fr;
    bar = document.createElement('div'); bar.id = 'alamiPushBar'; bar.setAttribute('data-notr', ''); bar.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    bar.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147481000;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:#132f7a;color:#fff;border:1.5px solid #d9b45a;box-shadow:0 8px 28px #0007;font:600 14.5px/1.4 system-ui,sans-serif';
    bar.innerHTML = '<span style="flex:1 1 200px"></span><button type="button" data-a="on" style="min-height:42px;border:0;border-radius:10px;padding:0 16px;background:linear-gradient(#f6dd8e,#d4a73d);color:#2b1d00;font:800 15px system-ui,sans-serif;cursor:pointer"></button><button type="button" data-a="no" style="min-height:42px;border:0;background:none;color:#f3d68c;font:600 14px system-ui,sans-serif;cursor:pointer;text-decoration:underline"></button>';
    bar.querySelector('span').textContent = t[0]; bar.querySelector('[data-a=on]').textContent = t[1]; bar.querySelector('[data-a=no]').textContent = t[2];
    bar.querySelector('[data-a=on]').onclick = function () { Notification.requestPermission().catch(function () {}); hideBar(); };
    bar.querySelector('[data-a=no]').onclick = function () { try { localStorage.setItem('alami-push-later', String(Date.now())); } catch (e) {} hideBar(); };
    document.body.appendChild(bar);
  }

  /* ----- prévenir l'autre téléphone ----- */
  function notify(to, type, o) {
    if (!/^[A-Za-z0-9_-]{3,40}$/.test(String(to || '')) || !dev()) return;
    var body = JSON.stringify(Object.assign({ to: to, from: dev(), type: type }, o || {}));
    setTimeout(function () {
      try { fetch(RELAIS + '/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true, mode: 'cors' }).catch(function () {}); } catch (e) {}
    }, type === 'msg' ? 0 : 600);
  }

  function inApp() { try { return matchMedia('(display-mode: standalone)').matches || document.referrer.indexOf('android-app://') === 0; } catch (e) { return false; } }
  /* première ouverture de l'appli : un seul écran qui dit le réglage à faire pour recevoir les appels appli fermée */
  var GUIDE = {
    fr: ['📞 Pour recevoir les appels, même Alami fermé', 'Une seule fois : dans les Paramètres du téléphone, ouvre Applications › Alami › Batterie, et choisis « Sans restriction ». Fais pareil pour Chrome.', 'Ouvrir les réglages', 'C’est fait'],
    ar: ['📞 لتلقّي المكالمات حتى وعالمي مغلق', 'مرة واحدة فقط: في إعدادات الهاتف، افتح التطبيقات › عالمي › البطارية، واختر «بدون قيود». افعل نفس الشيء لكروم.', 'فتح الإعدادات', 'تم'],
    en: ['📞 To get calls even when Alami is closed', 'Once only: in your phone Settings, open Apps › Alami › Battery and choose “Unrestricted”. Do the same for Chrome.', 'Open settings', 'Done'],
    zh: ['📞 即使 Alami 关闭也能接到来电', '只需一次：在手机设置中打开 应用 › Alami › 电池，选择“无限制”。对 Chrome 也这样做。', '打开设置', '完成']
  };
  function guide() {
    try { if (localStorage.getItem('alami-guide-bat') || !inApp() || !/android/i.test(navigator.userAgent)) return; } catch (e) { return; }
    var t = GUIDE[lang()] || GUIDE.fr, d = document.createElement('div');
    d.setAttribute('data-notr', ''); d.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147481500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,14,40,.7);font:15px/1.5 system-ui,sans-serif';
    d.innerHTML = '<div style="width:min(400px,100%);background:#132f7a;color:#fff;border:2px solid #d9b45a;border-radius:18px;padding:20px"><b style="display:block;font-size:18px;color:#f3d68c;margin-bottom:8px"></b><p style="margin:0 0 14px"></p><a data-a="set" style="display:block;text-align:center;min-height:46px;line-height:46px;border-radius:12px;background:linear-gradient(#f6dd8e,#d4a73d);color:#2b1d00;font-weight:800;text-decoration:none;margin-bottom:8px"></a><button type="button" data-a="ok" style="display:block;width:100%;min-height:44px;border:1px solid #d9b45a;border-radius:12px;background:none;color:#fff;font:700 15px system-ui,sans-serif"></button></div>';
    d.querySelector('b').textContent = t[0]; d.querySelector('p').textContent = t[1];
    var a = d.querySelector('[data-a=set]'); a.textContent = t[2];
    a.href = 'intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;data=package:online.kieda.alami;end';
    a.onclick = function () { try { localStorage.setItem('alami-guide-bat', '1'); } catch (e) {} };
    d.querySelector('[data-a=ok]').textContent = t[3];
    d.querySelector('[data-a=ok]').onclick = function () { try { localStorage.setItem('alami-guide-bat', '1'); } catch (e) {} d.remove(); };
    document.body.appendChild(d);
  }

  function boot() {
    ensure();
    setTimeout(guide, 1500);
    if (ok && inApp() && Notification.permission === 'default') { try { Notification.requestPermission().catch(function () {}); } catch (e) {} }   // appli installée : Android pose la question tout seul
    // sinon, au premier toucher n'importe où sur la page
    if (ok && Notification.permission === 'default') { var once = function () { document.removeEventListener('pointerup', once, true); if (Notification.permission === 'default') try { Notification.requestPermission().catch(function () {}); } catch (e) {} }; document.addEventListener('pointerup', once, true); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ensure(); });

  /* ----- appel entrant pendant que l'appli est en arrière-plan : notification avec Décrocher / Refuser ----- */
  var ringing = null;
  function callNote() {
    if (!ringing || !ok || Notification.permission !== 'granted') return;
    var r = ringing;
    navigator.serviceWorker.ready.then(function (reg) {
      if (ringing !== r) return;
      return reg.showNotification('📞 ' + (r.name || 'Alami'), {
        body: r.video ? 'مكالمة فيديو… / Appel vidéo…' : 'يتصل بك… / vous appelle…', tag: 'call-' + r.peer, renotify: true,
        requireInteraction: true, icon: 'icons/icon-192.png', badge: 'icons/favicon-64.png', vibrate: [900, 400, 900, 400, 900, 400, 900],
        actions: [{ action: 'answer', title: '📞 رد / Décrocher' }, { action: 'decline', title: 'رفض / Refuser' }],
        data: { url: 'messagerie.html', type: 'call', from: r.peer }
      });
    }).catch(function () {});
  }
  function callStart(peer, name, video) { ringing = { peer: String(peer || ''), name: String(name || ''), video: !!video }; if (document.hidden) callNote(); }
  function callStop() {
    var r = ringing; ringing = null; if (!r || !ok) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.getNotifications({ tag: 'call-' + r.peer }); })
      .then(function (l) { (l || []).forEach(function (n) { if (!n.data || n.data.type === 'call') n.close(); }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) callNote(); });

  window.AlamiPush = { notify: notify, ensure: ensure, supported: ok, callStart: callStart, callStop: callStop };
})();
