/* Alami — 🚆 alarme train : Quitari tourne derrière la page ; quand elle sonne, Alami passe au rouge, sonne et vibre.
   Éteinte au départ. Charge la petite copie sans vidéos (0,5 Mo). Rien n'est enregistré : Quitari est ouverte avec « #cache=1 ».
   Marche seulement page ouverte et écran allumé. */
(function () {
  'use strict';
  var URLQ = location.origin, KEY = 'alami-train', LOST = 12000;
  var lang = (window.AalamiLang && AalamiLang.info && AalamiLang.info.c) || document.documentElement.lang || 'fr'; lang = String(lang).slice(0, 2);
  var S = {
    fr: { w: 'Sonne si un train approche', t: '🚆 Quitari — alarme train', off: 'Éteint', on: 'Activer Quitari', stop: 'Arrêter Quitari', load: '⏳ Quitari démarre… pas encore protégé', ok: '✅ Quitari est actif', gps: '⚠️ Pas de GPS : pas protégé. Autorise la position.', lost: '⚠️ Quitari ne répond plus : pas protégé. Recharge la page.', al: '🚨 TRAIN !', go: 'Éloigne-toi de la voie maintenant', got: 'J’ai compris',
      k: 'Garde la page ouverte et l’écran allumé.' },
    ar: { w: 'يرنّ إذا اقترب قطار', t: '🚆 قِطاري — إنذار القطار', off: 'متوقف', on: 'تشغيل قِطاري', stop: 'إيقاف قِطاري', load: '⏳ قِطاري يبدأ… لست محميًا بعد', ok: '✅ قِطاري يعمل', gps: '⚠️ لا يوجد GPS: لست محميًا. اسمح بالموقع.', lost: '⚠️ قِطاري لا يستجيب: لست محميًا. أعد تحميل الصفحة.', al: '🚨 قطار!', go: 'ابتعد عن السكة الآن', got: 'فهمت',
      k: 'أبقِ الصفحة مفتوحة والشاشة مضاءة.' },
    en: { w: 'Rings if a train approaches', t: '🚆 Quitari — train alarm', off: 'Off', on: 'Turn on Quitari', stop: 'Turn off Quitari', load: '⏳ Quitari is starting… not protected yet', ok: '✅ Quitari is active', gps: '⚠️ No GPS: not protected. Allow location.', lost: '⚠️ Quitari stopped responding: not protected. Reload the page.', al: '🚨 TRAIN!', go: 'Move away from the track now', got: 'Understood',
      k: 'Keep the page open and the screen on.' },
    zh: { w: '火车接近时响铃', t: '🚆 Quitari — 火车警报', off: '已关闭', on: '开启 Quitari', stop: '关闭 Quitari', load: '⏳ Quitari 正在启动…尚未受保护', ok: '✅ Quitari 运行中', gps: '⚠️ 没有 GPS：未受保护。请允许定位。', lost: '⚠️ Quitari 无响应：未受保护。请重新加载页面。', al: '🚨 火车！', go: '立即远离铁轨', got: '知道了',
      k: '请保持页面打开、屏幕常亮。' }
  }, L = S[lang] || S.fr, rtl = lang === 'ar';
  function get() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  var fr = null, last = 0, gps = false, alarm = false, txt = '', ackAt = 0, born = 0, ctx = null, osc = null, vib = null;

  var st = document.createElement('style');
  st.textContent = '#trainCard{padding:9px 14px}#trainCard .tr-h{display:flex;align-items:center;gap:10px}#trainCard .tr-h div{flex:1;min-width:0}#trainCard b{display:block;font-size:16px}#trainCard small{display:block;font-size:13.5px;line-height:1.45;opacity:.85}#trainCard button{flex:none;min-height:44px;padding:8px 14px;border:0;border-radius:10px;background:#1b4fd1;color:#fff;font:700 15px system-ui,sans-serif;cursor:pointer}#trainCard[data-s=ok] button,#trainCard[data-s=load] button,#trainCard[data-s=gps] button,#trainCard[data-s=lost] button{background:#5b6070}#trainCard[data-s=ok] .tr-s{color:#1a8a43;opacity:1;font-weight:700}#trainCard[data-s=gps] .tr-s,#trainCard[data-s=lost] .tr-s,#trainCard[data-s=load] .tr-s{color:#b45309;opacity:1;font-weight:700}#trainCard[data-s=al]{background:#c81e1e;color:#fff}#trainCard[data-s=al] small{opacity:1}#trainCard[data-s=al] button{background:#fff;color:#c81e1e}'
    + '#trainAl{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#c81e1e;color:#fff;text-align:center;font-family:system-ui,sans-serif}#trainAl.on{display:flex}#trainAl h2{margin:0;font-size:clamp(40px,14vw,84px);line-height:1.05;color:#fff}#trainAl p{margin:0;font-size:clamp(20px,6vw,32px);font-weight:700;color:#fff}#trainAl small{font-size:17px;line-height:1.5;max-width:34em;color:#fff}#trainAl button{min-height:56px;padding:12px 32px;border:0;border-radius:14px;background:#fff;color:#c81e1e;font:800 19px system-ui,sans-serif;cursor:pointer}#trainBar{position:fixed;left:0;right:0;top:0;z-index:2147482999;display:none;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#c81e1e;color:#fff;text-align:center;font:800 16px system-ui,sans-serif}#trainBar.on{display:block}';
  document.head.appendChild(st);
  var al = document.createElement('div'); al.id = 'trainAl'; al.setAttribute('role', 'alertdialog'); al.setAttribute('aria-modal', 'true'); al.setAttribute('data-notr', ''); al.dir = rtl ? 'rtl' : 'ltr';
  al.innerHTML = '<h2></h2><p></p><small dir="auto"></small><button type="button"></button>';
  al.children[0].textContent = L.al; al.children[1].textContent = L.go; al.children[3].textContent = L.got;
  var bar = document.createElement('div'); bar.id = 'trainBar'; bar.setAttribute('data-notr', ''); bar.textContent = L.al + ' ' + L.go;

  /* ----- son : le téléphone n'autorise la sirène qu'après un premier appui sur la page ----- */
  function unlock() { if (!get() && !alarm) return; try { var C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) {} }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (n) { document.addEventListener(n, unlock, true); });
  function ring() {
    unlock();
    if (ctx && !osc) try { osc = ctx.createOscillator(); var g = ctx.createGain(), f = ctx.createOscillator(), d = ctx.createGain(); osc.type = 'square'; osc.frequency.value = 800; f.frequency.value = 1.6; d.gain.value = 320; g.gain.value = .35; f.connect(d); d.connect(osc.frequency); osc.connect(g); g.connect(ctx.destination); osc.start(); f.start(); osc._f = f; } catch (e) { osc = null; }
    if (!vib) { var v = function () { try { if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 800]); } catch (e) {} }; v(); vib = setInterval(v, 2200); }
  }
  function hush() { if (osc) { try { osc.stop(); osc._f.stop(); } catch (e) {} osc = null; } if (vib) { clearInterval(vib); vib = null; try { navigator.vibrate(0); } catch (e) {} } }

  function state() { if (!get()) return 'off'; if (alarm) return 'al'; var n = Date.now(); if (!last) return n - born > 90000 ? 'lost' : 'load'; if (n - last > LOST) return 'lost'; return gps ? 'ok' : (n - born > 30000 ? 'gps' : 'load'); }
  var shown = '';
  function paint() {
    var s = state(), c = document.getElementById('trainCard');
    var full = s === 'al' && Date.now() - ackAt > 60000;      /* « J'ai compris » : silence 60 s, puis ça resonne si le danger est toujours là */
    var was = al.classList.contains('on'); al.classList.toggle('on', full); bar.classList.toggle('on', s === 'al' && !full); al.children[2].textContent = txt;
    if (full) { ring(); if (!was) try { al.children[3].focus(); } catch (e) {} } else hush();
    if (!c || shown === s) return; shown = s; c.dataset.s = s; c.dir = rtl ? 'rtl' : 'ltr';
    c.innerHTML = '<div class="tr-h"><div><b></b><small class="tr-s" role="status"></small><small class="tr-p"></small></div><button type="button"></button></div>';
    c.querySelector('b').textContent = L.t; c.querySelector('.tr-s').textContent = s === 'off' ? L.off : s === 'al' ? L.al + ' ' + L.go : L[s];
    c.querySelector('.tr-p').textContent = s === 'off' ? L.w : L.k;
    var b = c.querySelector('button'); b.textContent = s === 'off' ? L.on : L.stop; b.onclick = function () { if (get()) stop(); else { set(true); unlock(); go(); } };
  }
  function go() {
    if (fr || window.self !== window.top) return; born = Date.now(); last = 0; gps = false;
    fr = document.createElement('iframe'); fr.id = 'trainQ'; fr.title = 'Quitari'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true');
    fr.allow = 'geolocation; screen-wake-lock';      /* pas de son ici : c'est la sirène d'Alami qui sonne, une seule à la fois */
    fr.referrerPolicy = 'origin'; fr.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    fr.src = 'quitari/alarme.html#cache=1'; document.body.appendChild(fr); paint();
  }
  function stop() { set(false); if (fr) fr.remove(); fr = null; alarm = false; ackAt = 0; paint(); }
  al.children[3].onclick = function () { ackAt = Date.now(); paint(); };
  window.addEventListener('message', function (e) {
    if (!fr || e.origin !== URLQ || e.source !== fr.contentWindow || !e.data || e.data.type !== 'qitari_alarme') return;
    last = Date.now(); gps = !!e.data.gps; var on = !!e.data.on; if (!on) ackAt = 0; alarm = on; txt = on ? String(e.data.txt || '').slice(0, 300) : ''; paint();
  });
  function boot() { document.body.appendChild(al); document.body.appendChild(bar); if (get()) setTimeout(go, 1500); paint(); setInterval(function () { if (alarm && Date.now() - last > 60000) alarm = false; paint(); }, 1000); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
