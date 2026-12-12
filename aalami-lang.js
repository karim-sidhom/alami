/* Alami — une seule langue, choisie par le visiteur : العربية, Français, English, 中文.
   Chargé dans les trois pages (fil, parcours, messagerie).
   - Au premier passage : fenêtre de choix de la langue (gardée dans ce navigateur).
   - Tout le texte de la page est affiché dans cette langue :
       1. textes de l'interface Alami : traductions écrites à la main (AalamiLang.dict) ;
       2. tout le reste (actus, posts, commentaires, textes des applis) : traduction automatique, mise en cache.
   - Le « film des souvenirs » est aussi lu à voix haute dans cette langue.                      */
(function () {
  var LANGS = [
    { c: 'ar', n: 'العربية', g: 'ar', v: 'ar', dir: 'rtl' },
    { c: 'fr', n: 'Français', g: 'fr', v: 'fr-FR' },
    { c: 'en', n: 'English', g: 'en', v: 'en-US' },
    { c: 'zh', n: '中文', g: 'zh-CN', v: 'zh-CN' }
  ];
  var KEY = 'aalami-lang';
  var lang = ''; try { lang = localStorage.getItem(KEY) || ''; } catch (e) {}
  var L = LANGS.filter(function (x) { return x.c === lang; })[0] || null;
  var root = document.documentElement;
  if (L) { root.lang = L.c; root.dir = L.dir || 'ltr'; }

  /* masque le texte tant que la première traduction n'est pas prête (2,5 s maximum) */
  var st = document.createElement('style');
  st.textContent = 'html.tr-wait body{visibility:hidden}' +
    '#aalamiLangBox{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(4,20,18,.82);padding:16px;visibility:visible}' +
    '#aalamiLangBox .bx{background:#fff;color:#14201d;border-radius:18px;padding:24px;width:min(380px,100%);text-align:center;font:16px system-ui,sans-serif}' +
    '#aalamiLangBox h2{margin:0 0 4px;font-size:20px}#aalamiLangBox p{margin:0 0 16px;color:#5d6b67;font-size:14px;line-height:1.6}' +
    '#aalamiLangBox button{display:block;width:100%;margin:8px 0;min-height:52px;border:2px solid #0b6e69;border-radius:12px;background:#fff;color:#0b6e69;font:700 19px system-ui,sans-serif;cursor:pointer}' +
    '#aalamiLangBox button.on,#aalamiLangBox button:hover{background:#0b6e69;color:#fff}';
  (document.head || root).appendChild(st);
  if (L) { root.classList.add('tr-wait'); setTimeout(function () { root.classList.remove('tr-wait'); }, 2500); }

  /* ---------- traductions écrites à la main ---------- */
  var DICT = {};
  function addDict(d) { if (!L) return; Object.keys(d).forEach(function (fr) { var t = d[fr][lang] || (lang === 'fr' ? fr : ''); if (t) DICT[norm(fr)] = t; }); }
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }


  /* mots courts des applis « Retrouver la mémoire » et « Messagerie » (la traduction automatique les rate) */
  addDict({
    'alami': { ar: 'alami', en: 'alami', zh: 'alami', fr: 'alami' },
    'Alami': { ar: 'عالمي', en: 'Alami', zh: 'Alami', fr: 'Alami' },
    'Placer': { ar: 'ضع على الخريطة', en: 'Place', zh: '标注' },
    'Parcours': { ar: 'المسار', en: 'Life story', zh: '人生轨迹' },
    'Proches': { ar: 'المقرّبون', en: 'Loved ones', zh: '亲友' },
    'Le parcours de vie': { ar: 'مسار الحياة', en: 'Life story', zh: '人生轨迹' },
    'Plan': { ar: 'خريطة', en: 'Map', zh: '地图' },
    'Satellite': { ar: 'قمر صناعي', en: 'Satellite', zh: '卫星图' },
    'Film des souvenirs': { ar: 'فيلم الذكريات', en: 'Memory film', zh: '回忆影片' },
    'Arrêter': { ar: 'إيقاف', en: 'Stop', zh: '停止' },
    'Plein écran': { ar: 'ملء الشاشة', en: 'Full screen', zh: '全屏' },
    'Quitter le plein écran': { ar: 'الخروج من ملء الشاشة', en: 'Exit full screen', zh: '退出全屏' },
    'Enregistrer': { ar: 'حفظ', en: 'Save', zh: '保存' },
    'Annuler': { ar: 'إلغاء', en: 'Cancel', zh: '取消' },
    'Questionnaire': { ar: 'الاستبيان', en: 'Questionnaire', zh: '问卷' },
    'Ajouter une fiche': { ar: 'إضافة بطاقة', en: 'Add a card', zh: '添加卡片' },
    'Nouvelle fiche': { ar: 'بطاقة جديدة', en: 'New card', zh: '新卡片' },
    'Prénom': { ar: 'الاسم', en: 'First name', zh: '名' },
    'Nom': { ar: 'اللقب', en: 'Last name', zh: '姓' },
    'Prénom de la personne': { ar: 'اسم الشخص', en: 'First name', zh: '名字' },
    'Naissance (année)': { ar: 'سنة الميلاد', en: 'Year of birth', zh: '出生年份' },
    'Nom du lieu': { ar: 'اسم المكان', en: 'Place name', zh: '地点名称' },
    'De (année)': { ar: 'من (سنة)', en: 'From (year)', zh: '起（年份）' },
    'À (année)': { ar: 'إلى (سنة)', en: 'To (year)', zh: '至（年份）' },
    'à (année)': { ar: 'إلى (سنة)', en: 'to (year)', zh: '至（年份）' },
    'Monde seulement': { ar: 'العالم فقط', en: 'World only', zh: '仅世界' },
    'Tunisie': { ar: 'تونس', en: 'Tunisia', zh: '突尼斯' },
    'France': { ar: 'فرنسا', en: 'France', zh: '法国' },
    'Photos et vidéos': { ar: 'صور وفيديوهات', en: 'Photos and videos', zh: '照片和视频' },
    'Ajouter photos / vidéos': { ar: 'إضافة صور / فيديوهات', en: 'Add photos / videos', zh: '添加照片 / 视频' },
    'Membres': { ar: 'الأعضاء', en: 'Members', zh: '成员' },
    'Vocal': { ar: 'رسالة صوتية', en: 'Voice', zh: '语音' },
    'Photo': { ar: 'صورة', en: 'Photo', zh: '照片' },
    'Galerie': { ar: 'المعرض', en: 'Gallery', zh: '相册' },
    'Vidéo': { ar: 'فيديو', en: 'Video', zh: '视频' },
    'Fichier': { ar: 'ملف', en: 'File', zh: '文件' },
    'Refaire': { ar: 'إعادة', en: 'Redo', zh: '重录' },
    'Stop': { ar: 'إيقاف', en: 'Stop', zh: '停止' },
    'Appel': { ar: 'مكالمة', en: 'Call', zh: '通话' },
    'Message': { ar: 'رسالة', en: 'Message', zh: '消息' },
    'Messagerie': { ar: 'الرسائل', en: 'Messages', zh: '消息' },
    'Canal': { ar: 'القناة', en: 'Channel', zh: '频道' },
    'Carte': { ar: 'الخريطة', en: 'Map', zh: '地图' },
    'En ligne': { ar: 'متصل', en: 'Online', zh: '在线' },
    'Historique': { ar: 'السجل', en: 'History', zh: '记录' },
    'Fermer': { ar: 'إغلاق', en: 'Close', zh: '关闭' },
    'Envoyer': { ar: 'إرسال', en: 'Send', zh: '发送' },
    'Entrer': { ar: 'دخول', en: 'Enter', zh: '进入' },
    'Votre nom': { ar: 'اسمك', en: 'Your name', zh: '你的名字' },
    'Ouvrir': { ar: 'فتح', en: 'Open', zh: '打开' },
    'Tous': { ar: 'الكل', en: 'All', zh: '全部' },
    'Reçus': { ar: 'الواردة', en: 'Received', zh: '已收到' },
    'Envoyés': { ar: 'المرسلة', en: 'Sent', zh: '已发送' },
    'Appels': { ar: 'المكالمات', en: 'Calls', zh: '通话' },
    'Manqués': { ar: 'الفائتة', en: 'Missed', zh: '未接' },
    'Photos': { ar: 'الصور', en: 'Photos', zh: '照片' },
    'Vidéos': { ar: 'الفيديوهات', en: 'Videos', zh: '视频' },
    'Vocaux': { ar: 'الرسائل الصوتية', en: 'Voice messages', zh: '语音' },
    'Fichiers': { ar: 'الملفات', en: 'Files', zh: '文件' },
    'Enregistrements': { ar: 'التسجيلات', en: 'Recordings', zh: '录音' }
  });

  /* ---------- traduction automatique : par lots, avec cache ---------- */
  var CK = 'aalami-tr-' + lang, cache = {};
  try { cache = JSON.parse(localStorage.getItem(CK) || '{}') || {}; } catch (e) {}
  var saveT = null;
  function persist() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try { var s = JSON.stringify(cache); if (s.length > 3e6) { cache = {}; s = '{}'; } localStorage.setItem(CK, s); } catch (e) {}
    }, 800);
  }
  var queue = [], waiting = {}, flushT = null;
  function flush() {
    flushT = null;
    while (queue.length) {
      var batch = [], size = 0;
      while (queue.length && batch.length < 40 && size < 4500) { var s = queue.shift(); batch.push(s); size += s.length; }
      send(batch);
    }
  }
  function send(batch) {
    // un emoji coupé en deux (texte tronqué) ferait planter l'encodage : on retire les demi-caractères
    var clean = function (s) { return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1'); };
    var body = batch.map(function (s) { return 'q=' + encodeURIComponent(clean(s)); }).join('&');
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    fetch('https://translate.googleapis.com/translate_a/t?client=gtx&sl=auto&tl=' + L.g, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: body, signal: ctl ? ctl.signal : undefined
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        batch.forEach(function (s, i) {
          var x = j[i]; var out = Array.isArray(x) ? x[0] : (typeof x === 'string' ? x : (batch.length === 1 && typeof j[0] === 'string' ? j[0] : s));
          // déjà dans la langue choisie : on garde le texte d'origine, sans retouche
          if (Array.isArray(x) && typeof x[1] === 'string' && x[1].slice(0, 2).toLowerCase() === L.g.slice(0, 2)) out = s;
          cache[s] = out || s; done(s, cache[s]);
        });
        persist();
      })
      .catch(function () { batch.forEach(function (s) { done(s, s); }); })
      .then(function () { clearTimeout(to); });
  }
  function done(s, out) { var w = waiting[s]; delete waiting[s]; if (w) w.forEach(function (f) { f(out); }); }

  /* texte bilingue « français · arabe » : on garde une seule version avant de traduire */
  var AR = /[؀-ۿ]/, LAT = /[A-Za-zÀ-ÿ]/;
  function mono(s) {
    var parts = s.split(/\s+[·\/]\s+/);
    if (parts.length < 2) return s;
    var lat = parts.filter(function (p) { return LAT.test(p) && !AR.test(p); }), ar = parts.filter(function (p) { return AR.test(p) && !LAT.test(p); });
    if (!lat.length || !ar.length) return s;
    return (lang === 'ar' ? ar : lat).join(' · ');
  }
  var EDGE = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/u;
  function dictHit(k) {
    if (DICT[k]) return DICT[k];
    var m = k.match(EDGE); if (m && m[2] && DICT[m[2]]) return m[1] + DICT[m[2]] + m[3];
    return null;
  }
  function lookup(s) {
    var k = norm(s), d = dictHit(k); if (d) return d;
    var m = mono(k); if (m !== k && (d = dictHit(m))) return d;
    if (cache[m] !== undefined) return cache[m];
    return null;
  }
  function tr(s) {
    return new Promise(function (res) {
      if (!L || !/\p{L}/u.test(s)) return res(s);
      var hit = lookup(s); if (hit !== null) return res(hit);
      var m = mono(norm(s));
      (waiting[m] = waiting[m] || []).push(res);
      if (waiting[m].length === 1) { queue.push(m); if (!flushT) flushT = setTimeout(flush, 30); }
    });
  }
  function trMany(list) { return Promise.all(list.map(tr)); }

  /* ---------- traduction automatique de toute la page ---------- */
  var ORIG = new WeakMap(), MINE = new WeakSet(), ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };
  /* noms de personnes (messagerie) : jamais traduits */
  var NAMES = '.nm,.mn,#vcWho,#qmRfrom,#e2eWho,#grpList,.hTop b,#qmTo';
  function skipEl(el) { for (var e = el; e && e.nodeType === 1; e = e.parentElement) { if (SKIP[e.tagName] || e.hasAttribute('data-notr') || e.id === 'aalamiLangBox' || (e.matches && e.matches(NAMES))) return true; } return false; }
  var ORIGT = new WeakMap();   // texte d'origine des nœuds déjà traduits
  function pure(s, re, other) { return re.test(s) && !other.test(s); }
  /* une ligne en français et sa traduction arabe côte à côte : on n'en garde qu'une */
  function twin(n) {
    // seulement les vrais doublons collés : « texte<br>نص » dans le même élément, ou « Carte<small>الخريطة</small> »
    var s = n.data, mine = lang === 'ar' ? LAT : AR, keep = lang === 'ar' ? AR : LAT;
    if (!pure(s, mine, lang === 'ar' ? AR : LAT)) return false;
    var P = n.parentElement, cands = [], INL = { SMALL: 1, SPAN: 1, I: 1, EM: 1 };
    if (!P) return false;
    var orig = function (t) { return ORIGT.has(t) ? ORIGT.get(t) : t.data; };
    P.childNodes.forEach(function (c) {
      if (c === n) return;
      if (c.nodeType === 3) cands.push(orig(c));
      else if (c.nodeType === 1 && INL[c.tagName] && !c.children.length && c.firstChild && c.firstChild.nodeType === 3) cands.push(orig(c.firstChild));
    });
    if (INL[P.tagName] && P.parentElement) P.parentElement.childNodes.forEach(function (c) { if (c !== P && c.nodeType === 3) cands.push(orig(c)); });
    return cands.some(function (t) { return t && t.length < 200 && pure(t, keep, mine); });
  }
  function doText(n) {
    if (MINE.has(n)) { MINE.delete(n); return; }
    if (/\p{L}/u.test(n.data) && !skipEl(n.parentElement) && twin(n)) { ORIGT.set(n, n.data); MINE.add(n); n.data = ''; return; }
    var s = n.data; if (!/\p{L}/u.test(s) || skipEl(n.parentElement)) return;
    if (s.replace(/[^\p{L}]/gu, '').length <= 2 && !dictHit(norm(s))) return;   // initiales, sigles
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    var hit = lookup(s);
    function apply(t) { if (n.data !== s) return; if (t === norm(s)) return; ORIGT.set(n, s); MINE.add(n); n.data = lead + t + trail; }
    if (hit !== null) apply(hit); else tr(s).then(apply);
  }
  function doAttrs(el) {
    if (skipEl(el)) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a); if (!v || !/\p{L}/u.test(v)) return;
      var key = 'a:' + a, o = ORIG.get(el) || {}; if (o[key + 't'] === v) return;
      tr(v).then(function (t) { if (el.getAttribute(a) !== v) return; o[key + 't'] = t; ORIG.set(el, o); el.setAttribute(a, t); });
    });
  }
  function walk(node) {
    if (node.nodeType === 3) return doText(node);
    if (node.nodeType !== 1 || skipEl(node)) return;
    doAttrs(node);
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function autoPage() {
    if (!L) return;
    walk(document.body);
    if (document.title) tr(document.title).then(function (t) { document.title = t; });
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var first = queue.length || Object.keys(waiting).length;
    if (!first) root.classList.remove('tr-wait');
    else { var chk = setInterval(function () { if (!Object.keys(waiting).length) { clearInterval(chk); root.classList.remove('tr-wait'); } }, 100); }
  }

  /* fenêtres du navigateur (alert / confirm) : version traduite si elle est déjà connue */
  if (L) {
    var oa = window.alert, oc = window.confirm;
    window.alert = function (s) { var t = lookup(String(s)); if (t === null) tr(String(s)); return oa.call(window, t || s); };
    window.confirm = function (s) { var t = lookup(String(s)); if (t === null) tr(String(s)); return oc.call(window, t || s); };
  }

  /* lecture à voix haute (film des souvenirs) dans la langue choisie */
  if (L && window.speechSynthesis) {
    var sp = window.speechSynthesis, speak = sp.speak.bind(sp);
    function voice() {
      var vs = sp.getVoices() || [], p = L.v.slice(0, 2).toLowerCase();
      return vs.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(p) === 0; })
        .sort(function (a, b) { return /google|natural|premium/i.test(b.name) - /google|natural|premium/i.test(a.name); })[0] || null;
    }
    sp.speak = function (u) {
      tr(u.text).then(function (t) { u.text = t; u.lang = L.v; var v = voice(); u.voice = v || null; speak(u); });
    };
  }

  /* ---------- choix de la langue ---------- */
  function picker() {
    var old = document.getElementById('aalamiLangBox'); if (old) old.remove();
    var b = document.createElement('div'); b.id = 'aalamiLangBox';
    b.innerHTML = '<div class="bx"><h2>اختر لغتك · Choisissez votre langue</h2><p>Choose your language · 选择您的语言</p>' +
      LANGS.map(function (x) { return '<button type="button" data-l="' + x.c + '" lang="' + x.c + '" class="' + (x.c === lang ? 'on' : '') + '">' + x.n + '</button>'; }).join('') + '</div>';
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-l]');
      if (t) { try { localStorage.setItem(KEY, t.dataset.l); } catch (x) {} location.reload(); }
      else if (e.target === b && lang) b.remove();
    });
    document.body.appendChild(b);
  }
  function start() { if (!L) { root.classList.remove('tr-wait'); picker(); } else autoPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);

  window.AalamiLang = { lang: lang, info: L, langs: LANGS, addDict: addDict, tr: tr, trMany: trMany, picker: picker };
})();
