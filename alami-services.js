/* Alami — 📍 services proches : une rue tunisienne la nuit, une enseigne au néon par service, du plus proche au plus loin.
   Recherche : la même que Farhoum (applications de Kieda + 3 serveurs OpenStreetMap interrogés en même temps).
   En même temps : lieux-tunisie.json (© contributeurs OpenStreetMap, ODbL ; compléments Overture Maps, CDLA-Permissive-2.0).
   Ouverte par le bouton « Services proches » (comme les autres rubriques). Tant qu'elle est ouverte, elle suit la personne qui bouge ;
   dès qu'on la quitte, plus de GPS ni de recherche. */
(function () {
  'use strict';
  var box = document.getElementById('servProches'); if (!box) return;
  var lang = String((window.AalamiLang && AalamiLang.info && AalamiLang.info.c) || document.documentElement.lang || 'fr').slice(0, 2);
  var S = {
    fr: { t: 'Services proches', tap: 'Touche une enseigne', wait: 'Je cherche autour de toi…', gps: 'Autorise la position pour trouver les services proches.', net: 'Recherche impossible pour le moment. Réessaie.', none: 'Rien trouvé à moins de 100 km', go: 'Y aller', see: 'Voir la rue', zone: 'Voir le quartier', plan: 'Carte : toi, le service et le chemin', min: ' min', call: 'Appeler', menu: 'Menu', no: 'Menu indisponible pour le moment.', oth: 'Autres', lm: 'Avec menu', la: 'Les plus proches', cl: 'Fermer', x: 'Position à confirmer : appelle avant d’y aller', again: 'Actualiser', at: 'à {d}, {w}', dir: ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'], m: ' m', km: ' km' },
    ar: { t: 'خدمات قريبة', tap: 'المس لافتة', wait: 'أبحث حولك…', gps: 'اسمح بالموقع لإيجاد الخدمات القريبة.', net: 'تعذّر البحث الآن. أعد المحاولة.', none: 'لا شيء على أقل من 100 كم', go: 'اذهب', see: 'شاهد الشارع', zone: 'شاهد الحي', plan: 'خريطة: موقعك والخدمة والطريق', min: ' د', call: 'اتصل', menu: 'القائمة', no: 'القائمة غير متوفرة حاليًا.', oth: 'أخرى', lm: 'مع القائمة', la: 'الأقرب إليك', cl: 'إغلاق', x: 'الموقع غير مؤكد: اتصل قبل الذهاب', again: 'تحديث', at: 'على بعد {d}، {w}', dir: ['شمالاً', 'شمال شرق', 'شرقاً', 'جنوب شرق', 'جنوباً', 'جنوب غرب', 'غرباً', 'شمال غرب'], m: ' م', km: ' كم' },
    en: { t: 'Nearby services', tap: 'Tap a sign', wait: 'Searching around you…', gps: 'Allow location to find nearby services.', net: 'Search unavailable right now. Try again.', none: 'Nothing found within 100 km', go: 'Directions', see: 'See the street', zone: 'See the area', plan: 'Map: you, the service and the way', min: ' min', call: 'Call', menu: 'Menu', no: 'Menu unavailable right now.', oth: 'Other', lm: 'With a menu', la: 'Closest', cl: 'Close', x: 'Location to confirm: call before going', again: 'Refresh', at: '{d} away, {w}', dir: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], m: ' m', km: ' km' },
    zh: { t: '附近服务', tap: '点一个招牌', wait: '正在搜索附近…', gps: '请允许定位以查找附近服务。', net: '暂时无法搜索，请重试。', none: '100 公里内没有找到', go: '前往', see: '看看街道', zone: '看看周边', plan: '地图：你、服务和路线', min: ' 分钟', call: '拨打', menu: '菜单', no: '暂无菜单。', oth: '其他', lm: '有菜单', la: '离你最近', cl: '关闭', x: '位置待确认：请先致电', again: '刷新', at: '{d}，{w}', dir: ['北', '东北', '东', '东南', '南', '西南', '西', '西北'], m: ' 米', km: ' 公里' }
  }, L = S[lang] ? lang : 'fr', t = S[L];
  var I = {
pharmacie:'M16.5 4.300A8.800 8.800 0 1 0 16.500 19.700A8.600 8.600 0 0 1 16.500 4.300z',hopital:'M4 3h16v18H4zM9 8v8M15 8v8M9 12h6',dentiste:'M7 3c2 0 3 1 5 1s3-1 5-1c3 0 4 3 3 7-1 3-1.500 4-2 7-.4 3-1 4-2 4-1.500 0-1.500-6-4-6s-2.500 6-4 6c-1 0-1.600-1-2-4-.5-3-1-4-2-7C3 6 4 3 7 3z',
opticien:'M2.500 14a4 4 0 108 0a4 4 0 10-8 0M13.500 14a4 4 0 108 0a4 4 0 10-8 0M10.500 13q1.500-1.500 3 0M2.600 13L5 6M21.400 13L19 6',veto:'M12 12c-3 0-6 4-5.500 6.500C7 21 10 20 12 20s5 1 5.500-1.500C18 16 15 12 12 12zM4 11a1.600 2.200 0 103 0a1.600 2.200 0 10-3 0M8 6a1.600 2.300 0 103 0a1.600 2.300 0 10-3 0M13 6a1.600 2.300 0 103 0a1.600 2.300 0 10-3 0M17 11a1.600 2.200 0 103 0a1.600 2.200 0 10-3 0',
dab:'M3 5h18v10H3zM3 8.500h18M8 15v6h8v-6M10.500 18h3',banque:'M3 9l9-6 9 6zM5.500 9v9M10 9v9M14 9v9M18.500 9v9M3 21h18M4 18h16',essence:'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M6.500 7h5v4h-5zM14 12h2a2 2 0 012 2v3a1.500 1.500 0 003 0V9l-3-3',
mosquee:'M5 21v-8c0-4 7-4 7-8 0 4 7 4 7 8v8zM12 5V2M10 21v-4a2 2 0 014 0v4M3 21h18',resto:'M4 3v5a2.500 2.500 0 005 0V3M6.500 3v18M17 21v-8c-3 0-3-10 0-10z',cafe:'M4 10h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 11h1.500a2.500 2.500 0 010 5H17M8 3q-1.500 2 0 4M12.500 3q-1.500 2 0 4',
boucher:'M4 12C4 6 11 3 16 5c5 2 6 8 2 10-3 1.500-5 0-7 2-2 3-7 1-7-5zM13 9a2 2 0 104 0a2 2 0 10-4 0',marche:'M2 4h3l3 11h10l3-8H6M8.500 19a1.300 1.300 0 102.600 0a1.300 1.300 0 10-2.600 0M15 19a1.300 1.300 0 102.600 0a1.300 1.300 0 10-2.600 0',hotel:'M3 5v15M3 16h18v4M21 16v-3a3 3 0 00-3-3h-8v6M4.500 12a2 2 0 104 0a2 2 0 10-4 0',
coiffeur:'M4 6a2.500 2.500 0 105 0a2.500 2.500 0 10-5 0M4 18a2.500 2.500 0 105 0a2.500 2.500 0 10-5 0M8.500 7.500L21 18M8.500 16.500L21 6',poste:'M3 5h18v14H3zM3 6l9 7 9-7',mairie:'M4 21V11h16v10zM2.500 21h19M12 11V3l6 2-6 2.500M8 21v-5M12 21v-5M16 21v-5',police:'M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5zM12 8l1.200 2.600 2.800.3-2.100 1.900.6 2.800L12 14.200 9.500 15.600l.6-2.800L8 10.900l2.800-.3z',tribunal:'M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z'};
  // clé, fr, ar, en, zh, couleur, étiquette OpenStreetMap, application à interroger si rien n'est trouvé
  var C = [
    ['pharmacie', 'Pharmacie', 'صيدلية', 'Pharmacy', '药店', '#4dffa0', 'amenity=pharmacy', 'saydaliati'], ['cafe', 'Café', 'قهوة', 'Café', '咖啡馆', '#ffb35c', 'amenity=cafe'],
    ['mosquee', 'Mosquée', 'جامع', 'Mosque', '清真寺', '#7dffb8', 'amenity=place_of_worship', 'salati'], ['dab', 'Distributeur', 'صرّاف', 'ATM', '取款机', '#63d8ff', 'amenity=atm', 'dabi'],
    ['marche', 'Supermarché', 'سوق', 'Supermarket', '超市', '#ffe066', 'shop=supermarket'], ['coiffeur', 'Coiffeur', 'حلاق', 'Hairdresser', '理发店', '#ff7ab8', 'shop=hairdresser'],
    ['resto', 'Restaurant', 'مطعم', 'Restaurant', '餐厅', '#ff8a5c', 'amenity=restaurant'], ['banque', 'Banque', 'بنك', 'Bank', '银行', '#8fb4ff', 'amenity=bank'],
    ['boucher', 'Boucher', 'جزّار', 'Butcher', '肉店', '#ff6b6b', 'shop=butcher'], ['essence', 'Essence', 'محطة وقود', 'Fuel', '加油站', '#ffd24d', 'amenity=fuel', 'mahattati'],
    ['poste', 'Poste', 'بريد', 'Post office', '邮局', '#ffe066', 'amenity=post_office'], ['dentiste', 'Dentiste', 'طبيب أسنان', 'Dentist', '牙医', '#b8f1ff', 'amenity=dentist'],
    ['opticien', 'Opticien', 'نظارات', 'Optician', '眼镜店', '#c9a2ff', 'shop=optician'], ['mairie', 'Mairie', 'بلدية', 'Town hall', '市政厅', '#ff9d9d', 'amenity=townhall'],
    ['police', 'Police', 'شرطة', 'Police', '警察局', '#6aa8ff', 'amenity=police'], ['hotel', 'Hôtel', 'نزل', 'Hotel', '酒店', '#ffc46b', 'tourism=hotel'],
    ['veto', 'Vétérinaire', 'بيطري', 'Vet', '兽医', '#9dffcf', 'amenity=veterinary'], ['hopital', 'Hôpital', 'مستشفى', 'Hospital', '医院', '#ff7a7a', 'amenity=hospital'], ['tribunal', 'Tribunal', 'محكمة', 'Court', '法院', '#ffe9b0', 'amenity=courthouse']
  ].map(function (c) { return { k: c[0], n: { fr: c[1], ar: c[2], en: c[3], zh: c[4] }[L], col: c[5], tag: c[6].split('='), app: c[7] }; });
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  var st = document.createElement('style');
  st.textContent = '#servProches .apm{flex-basis:100%;width:100%;margin-top:8px;padding:8px 12px;border-radius:12px;background:#ffffff12;border:1px solid #d9b45a66}#servProches .apm ul{display:block;position:static;max-height:none;list-style:none;margin:0;padding:0;border:0;background:none}#servProches .apm li{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #ffffff1f;font-size:15px}#servProches .apm li span{min-width:0;overflow-wrap:anywhere}#servProches .apm li b,#faimDlg .fm-d li b,.faim .fm-d li b{flex:none;padding-inline-end:5px;white-space:nowrap}#servProches .apm li b{color:#ffe08a}#servProches .apm .menu{margin:8px 0 2px;min-height:44px}#servProches{border-radius:14px;overflow:hidden;background:#0a1740;color:#fff;border:1.5px solid #d9b45a;margin:0 0 14px;scroll-margin-top:calc(var(--hh,58px) + 12px)}#servProches[hidden]{display:none}@media(max-width:900px){#servProches{scroll-margin-top:calc(var(--hh,58px) + 70px)}}#servProches .sv-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px 6px;min-height:44px}#servProches h2{margin:0;font-size:18px;color:#f6dc97}#servProches .sv-h button{min-height:36px;background:none;border:1px solid #d9b45a88;border-radius:9px;color:#f6dc97;font:700 13.5px system-ui,sans-serif;padding:4px 11px;cursor:pointer}#servProches .sv-h small{color:#cdd6f5;font-size:14px}'
    + '#svRue{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;direction:ltr;-webkit-overflow-scrolling:touch}#svRue::-webkit-scrollbar{display:none}#svRue svg{display:block;height:220px;width:auto;max-width:none}#svRue{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#svRue .b{cursor:pointer;outline:none!important;-webkit-tap-highlight-color:transparent}#svRue .neon{fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#svRue .b:focus-visible .cad,#svRue .b.on .cad{stroke:#ffe9b0;stroke-width:2.5}#svRue .b.no{opacity:.45}'
    + '#svRue.neuf .ens{animation:svAl 2.1s var(--d) 1 both}@keyframes svAl{0%,18%,26%,48%,56%{opacity:.12}20%,24%,50%,54%,62%,100%{opacity:1}}#svRue .b.on .ens{animation:svBat 1.1s 3}@keyframes svBat{50%{opacity:.35}}#svRue.cherche .ens{animation:svBat 1.4s infinite}'
    + '#svInfo{display:flex;align-items:center;gap:10px;padding:11px 14px 12px;border-top:1px solid #d9b45a66;flex-wrap:wrap}#svInfo[hidden]{display:none}#svInfo div{flex:1 1 190px;min-width:0}#svInfo span{display:flex;gap:8px;flex:0 1 auto;flex-wrap:wrap}#svInfo .menu{min-height:46px;border:0;border-radius:11px;padding:0 17px;font:800 15.5px system-ui,sans-serif;background:#1a8a43;color:#fff;cursor:pointer}#servProches .sv-h .sv-i{border:0;padding:4px 8px;min-width:36px;opacity:.65;font-weight:400}#svInfo b{display:block;font-size:17px;color:#fff}#svInfo small{display:block;font-size:14px;line-height:1.45;color:#cdd6f5}#svInfo a{display:flex;align-items:center;min-height:46px;border-radius:11px;padding:0 15px;white-space:nowrap;font-weight:800;font-size:15.500px;text-decoration:none;background:linear-gradient(#f6dc97,#c9982f);color:#1b1404}#svInfo a.tel,#svInfo .vue{background:none;border:1.5px solid #f6dc97;color:#f6dc97}#svInfo .vue{min-height:46px;border-radius:11px;padding:0 15px;white-space:nowrap;font:800 15.5px system-ui,sans-serif;cursor:pointer}'
    + '#svInfo ul{flex:1 1 100%;list-style:none;margin:2px 0 0;padding:0;max-height:330px;overflow-y:auto}#svInfo ul[hidden]{display:none}#svInfo li{display:flex;align-items:center;gap:8px;border-top:1px solid #d9b45a33;padding:5px 0}#svInfo li.tt{border:0;padding:9px 0 3px;color:#f6dc97;font:800 14px system-ui,sans-serif}#svInfo li .nm{flex:1;min-width:0;min-height:44px;padding:2px 0;border:0;background:none;color:#fff;font:700 15px system-ui,sans-serif;text-align:start;cursor:pointer;overflow-wrap:anywhere}#svInfo li .nm small{font-weight:400}#svInfo li .menu{flex:none;min-height:42px;padding:0 13px}'
    + '#svRueDlg{width:min(900px,96vw);max-width:none;height:min(700px,86vh);max-height:none;padding:0;overflow:hidden;border:1.5px solid #d9b45a;border-radius:14px;background:#0a1740;color:#fff}#svRueDlg[open]{display:flex;flex-direction:column}#svRueDlg::backdrop{background:#000b}#svRueDlg .rv-h{display:flex;align-items:center;gap:10px;padding:5px 12px;min-height:66px}#svRueDlg b{flex:1;min-width:0;font:800 17px system-ui,sans-serif;color:#f6dc97;overflow-wrap:anywhere}#svRueDlg button{width:44px;min-height:44px;border:0;border-radius:10px;background:#d9b45a;color:#1b1404;font-size:18px;cursor:pointer}#svRueDlg iframe{flex:1;width:100%;min-height:0;border:0;background:#000}'
    + '#svRueDlg .rv-c{flex:none;width:auto;min-height:0;padding:0;border:0;background:none;color:#fff;display:flex;flex-direction:row-reverse;align-items:center;direction:ltr;-webkit-tap-highlight-color:transparent}#svRueDlg .rv-m{position:relative;display:block;flex:none;width:64px;height:64px;border-radius:50%;overflow:hidden;border:2px solid #d9b45a;box-sizing:border-box;background:#dfe3ea;box-shadow:0 3px 12px #0009}#svRueDlg .rv-m img,#svRueDlg .rv-m svg{position:absolute;max-width:none}#svRueDlg .rv-m svg{left:0;top:0}#svRueDlg .rv-m i{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:400 5px system-ui,sans-serif;color:#222}'
    + '#svRueDlg .rv-p{display:flex;align-items:center;gap:4px;margin-right:-8px;position:relative;padding:2px 13px 2px 8px;border-radius:99px;background:#0a1740;border:1.5px solid #d9b45a;font:800 13px system-ui,sans-serif;white-space:nowrap}#svRueDlg .rv-p svg{width:17px;height:17px;fill:none;stroke:#f6dc97;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#svRueDlg .rv-c.gd{position:absolute;z-index:2;flex-direction:column;left:8px;right:8px;width:auto;top:74px;height:min(62%,460px)}#svRueDlg .gd .rv-m{flex:1;width:100%;height:auto;border-radius:14px}#svRueDlg .gd .rv-m i{font-size:10px;left:auto;right:6px;bottom:auto;top:5px;background:#fffc;padding:1px 4px;border-radius:4px}#svRueDlg .gd .rv-p{font-size:16px;gap:9px;margin:-18px 0 0;padding:6px 15px}'
    + '#svInfo small.ouv{display:block;font-weight:800;color:#ffb27a}#svInfo small.ouv.oui{color:#6dffb0}'
    + '@media(prefers-reduced-motion:reduce){#svRue .ens{animation:none!important}}';
  document.head.appendChild(st);
  box.dir = L === 'ar' ? 'rtl' : 'ltr';
  box.innerHTML = '<div class="sv-h"><h2>' + esc(t.t) + '</h2><small role="status">' + esc(t.tap) + '</small><button type="button" hidden>↻ ' + esc(t.again) + '</button><button type="button" class="sv-i" aria-label="Sources">ⓘ</button></div><div id="svRue" class="neuf"></div><div id="svInfo" hidden></div>';
  var msg = box.querySelector('small'), again = box.querySelector('.sv-h button'), rue = document.getElementById('svRue'), info = document.getElementById('svInfo');

  /* ----- la rue ----- */
  var W = 132, H = 276, found = {}, cand = {}, pos = null, done = false, sel = '', order = C.slice();
  var fmt = function (m) { return m < 995 ? Math.max(10, Math.round(m / 10) * 10) + t.m : (m / 1000).toFixed(m < 1e4 ? 1 : 0).replace('.', L === 'en' || L === 'zh' ? '.' : ',') + t.km; };
  function draw() {
    var r = 7, R = function () { return (r = r * 16807 % 2147483647) / 2147483647; }, w = order.length * W, sky = '', b = '', x, i;
    for (i = 0; i < 150; i++) sky += '<circle cx="' + (R() * w).toFixed(1) + '" cy="' + (R() * 90).toFixed(1) + '" r="' + (.4 + R() * .9).toFixed(2) + '" fill="#fff" opacity="' + (.25 + R() * .6).toFixed(2) + '"/>';
    var far = 'M0 150', pas = w / Math.round(w / 58); for (i = 0; i < Math.round(w / 58); i++) { var y = 92 + R() * 34; far += R() > .5 ? 'V' + (y + 14) + 'q' + pas / 2 + '-34 ' + pas + ' 0' : 'V' + y + 'h' + pas; } far += 'V276H0z';
    order.forEach(function (s, i) {
      var f = found[s.k], x = i * W, top = 64 + [10, 0, -8, 14, 4][i % 5], wall = ['#f4efe2', '#e9e4d8', '#f7f1e6', '#efe7d6'][i % 4], big = s.k === 'mosquee', blue = ['#1d5fa8', '#14508f', '#2a72bb'][i % 3], cx = x + W / 2, a, q, stu = '';
      if (big) top = 62;
      var roof = big ? '<path d="M' + (cx - 34) + ' ' + (top + 2) + 'q2-34 34-44q32 10 34 44z" fill="#e8e2d2"/><path d="M' + cx + ' ' + (top - 42) + 'v-9" stroke="#f6dc97" stroke-width="2"/><path d="M' + (x + W - 23) + ' ' + (top + 4) + 'V' + (top - 36) + 'h14V' + (top + 4) + 'z" fill="#efe9da"/><path d="M' + (x + W - 25) + ' ' + (top - 36) + 'l9-14 9 14z" fill="#1f7a54"/>' : i % 3 === 1 ? '<path d="M' + (x + 10) + ' ' + top + 'q20-24 40 0z" fill="' + wall + '"/>' : '';
      var win = big ? '' : [x + 13, x + W - 35].map(function (a) { return '<path d="M' + a + ' ' + (top + 118) + 'v-20q11-15 22 0v20z" fill="#ffcf7a"/><path d="M' + a + ' ' + (top + 98) + 'q11-15 22 0M' + (a + 7.3) + ' ' + (top + 93) + 'v25M' + (a + 14.6) + ' ' + (top + 93) + 'v25M' + a + ' ' + (top + 106) + 'h22M' + a + ' ' + (top + 112) + 'h22" fill="none" stroke="' + blue + '" stroke-width="1.6"/>'; }).join('');
      for (a = 0; a < 3; a++) for (q = 0; q < 4; q++) stu += '<circle cx="' + (cx - 11 + a * 11) + '" cy="' + (top + 119 + q * 11) + '" r="1.1" fill="#0b2545"/>';
      var d = f ? fmt(f.d) : done ? '—' : '', p = I[s.k];
      b += '<g class="b' + (done && !f ? ' no' : '') + (sel === s.k ? ' on' : '') + '" tabindex="0" role="button" aria-label="' + esc(s.n + (d ? ', ' + d : '')) + '" data-k="' + s.k + '" style="--d:' + (i % 6 * .22).toFixed(2) + 's">' + roof
        + '<rect x="' + (x + 2) + '" y="' + top + '" width="' + (W - 4) + '" height="' + (236 - top) + '" fill="' + wall + '"/><rect x="' + (x + 2) + '" y="' + top + '" width="' + (W - 4) + '" height="' + (236 - top) + '" fill="url(#svNuit)"/><rect x="' + x + '" y="' + (top - 3) + '" width="' + W + '" height="6" rx="1" fill="#d8cfb9"/><rect x="' + (x + 2) + '" y="' + (top + 4) + '" width="' + (W - 4) + '" height="112" fill="url(#sv_' + s.k + ')" opacity=".55"/>' + win
        + '<path d="M' + (cx - 21) + ' 236v-' + (124 - top) + 'q21-27 42 0V236z" fill="#d9b98a"/><path d="M' + (cx - 17) + ' 236v-' + (123 - top) + 'q17-22 34 0V236z" fill="' + blue + '"/><path d="M' + cx + ' ' + (top + 102) + 'V236" stroke="#0b2545"/>' + stu + '<circle cx="' + (cx + 4) + '" cy="' + (top + 143) + '" r="2" fill="#f6dc97"/>'
        + '<rect class="cad" x="' + (cx - 32) + '" y="' + (top + 14) + '" width="64" height="60" rx="10" fill="#0b1433" stroke="#26335f" stroke-width="1.5"/><g class="ens"><g transform="translate(' + (cx - 24) + ' ' + (top + 20) + ') scale(2)"><path class="neon" d="' + p + '" stroke="' + s.col + '" style="stroke-width:4" opacity=".28"/><path class="neon" d="' + p + '" stroke="' + s.col + '"/><path class="neon" d="' + p + '" stroke="#fff" style="stroke-width:.6" opacity=".85"/></g></g>'
        + '<text x="' + cx + '" y="' + (d ? 252 : 259) + '" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">' + esc(s.n) + '</text>' + (d ? '<text x="' + cx + '" y="269" text-anchor="middle" fill="#f6dc97" font-size="13.500" font-weight="700"' + (L === 'ar' ? ' direction="rtl"' : '') + '>' + esc(d) + '</text>' : '') + '</g>';
    });
    var gr = C.map(function (s) { return '<radialGradient id="sv_' + s.k + '" cx=".5" cy=".36" r=".62"><stop offset="0" stop-color="' + s.col + '" stop-opacity=".75"/><stop offset="1" stop-color="' + s.col + '" stop-opacity="0"/></radialGradient>'; }).join('');
    rue.innerHTML = '<svg viewBox="0 0 ' + w * 3 + ' ' + H + '" font-family="system-ui,sans-serif"><defs><linearGradient id="svCiel" x2="0" y2="1"><stop stop-color="#08123a"/><stop offset=".55" stop-color="#27357f"/><stop offset=".85" stop-color="#c0668a"/></linearGradient><linearGradient id="svNuit" x2="0" y2="1"><stop stop-color="#1a2566" stop-opacity=".62"/><stop offset="1" stop-color="#2a1d4a" stop-opacity=".42"/></linearGradient>' + gr + '</defs><g id="svTour" transform="translate(' + w + ' 0)"><rect width="' + w + '" height="' + H + '" fill="url(#svCiel)"/>' + sky + '<path d="M66 16a15 15 0 1012 24a12.500 12.500 0 01-12-24z" fill="#fff3cf"/><path d="' + far + '" fill="#1b2560"/><rect y="234" width="' + w + '" height="42" fill="#141b40"/>' + b + '</g></svg>';
    var g0 = document.getElementById('svTour'); [-1, 1].forEach(function (d) { var c = g0.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.setAttribute('transform', 'translate(' + (w + d * w) + ' 0)');
      c.querySelectorAll('.b').forEach(function (e) { e.removeAttribute('tabindex'); e.removeAttribute('role'); }); g0.parentNode.appendChild(c); });
  }
  /* 👀 la rue, sans clé : même couche de couverture (lignes bleues) que Farhoum. On y prend le point le plus proche du service,
     et la vue s'ouvre là, tournée vers le service. Jusqu'à 100 m : « Voir la rue » ; de 100 à 500 m : « Voir le quartier » ; plus loin : pas de bouton. */
  var vues = {}, tuiles = {};
/* la vue s'ouvre dans Alami même, comme dans Farhoum : un lien ouvrirait l'application Maps, sur la carte */
  function rueVoir(nom, v, f, s) {
    var d = document.getElementById('svRueDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'svRueDlg'; d.setAttribute('data-notr', ''); document.body.append(d);
      d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.addEventListener('close', function () { plan = null; d.innerHTML = ''; }); }
    d.dir = L === 'ar' ? 'rtl' : 'ltr';
    d.innerHTML = '<div class="rv-h"><b><bdi>' + esc(nom) + '</bdi></b><button type="button" class="rv-c" aria-label="' + esc(t.plan) + '"><span class="rv-m"></span><span class="rv-p"></span></button><button type="button" data-x aria-label="' + esc(t.cl) + '">✕</button></div><iframe title="' + esc(t.see) + '" allowfullscreen src="https://www.google.com/maps?layer=c&amp;cbll=' + v.lat.toFixed(6) + ',' + v.lon.toFixed(6) + '&amp;cbp=12,' + v.h + ',0,0,0&amp;output=svembed"></iframe>';
    if (!d.open) d.showModal();
    cadran(d.querySelector('.rv-c'), f, s);
  }

  /* ----- le petit cadran, dans la barre au-dessus de la photo (il ne la couvre pas) : toi, le service, et le chemin en flèches. Un toucher l'agrandit, un autre le réduit.
     Même carte et même itinéraire que Farhoum : OpenStreetMap ; à pied, ou en voiture au-delà de 3 km. ----- */
  var plan = null;
  function cadran(el, f, s) {
    var P = plan = { el: el, m: el.querySelector('.rv-m'), p: el.querySelector('.rv-p'), f: f, s: s, line: null, rt: null, from: null, at: 0 };
    el.onclick = function () { el.classList.toggle('gd'); trace(P); };
    if (window.ResizeObserver) new ResizeObserver(function () { if (plan === P) trace(P); }).observe(P.m);
    trace(P); chemin(P);
  }
  function planMaj() { var P = plan; if (!P || !pos) return; trace(P); if (!P.from || (dist(P.from, pos) > 25 && Date.now() - P.at > 10000)) chemin(P); }   // la personne bouge : le point suit, le chemin est refait
  async function chemin(P) {
    if (!pos) return; var a = P.from = { lat: pos.lat, lon: pos.lon }; P.at = Date.now(); P.car = dist(a, P.f) > 3000;
    try { var res = await fetch('https://routing.openstreetmap.de/' + (P.car ? 'routed-car/route/v1/driving/' : 'routed-foot/route/v1/foot/') + a.lon.toFixed(6) + ',' + a.lat.toFixed(6) + ';' + P.f.lon.toFixed(6) + ',' + P.f.lat.toFixed(6) + '?overview=full&geometries=geojson&steps=true', { signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
      var rt = (await res.json()).routes[0]; if (P.from !== a) return; P.rt = rt; P.line = rt.geometry.coordinates.map(function (c) { return { lon: c[0], lat: c[1] }; }); } catch (e) { if (P.from === a && !P.line) P.from = null; }
    if (plan === P) trace(P);
  }
  var TOUR = { 'uturn': 180, 'sharp right': 135, 'right': 90, 'slight right': 45, 'straight': 0, 'slight left': -45, 'left': -90, 'sharp left': -135 };
  function trace(P) {
    var w = P.m.clientWidth, h = P.m.clientHeight, me = pos || P.from; if (!w || !h || !me) return;
    var big = P.el.classList.contains('gd'), l = P.line ? [me].concat(P.line.slice(proche(P.line, me)), [P.f]) : [me, P.f];
    var u = l.map(function (q) { var a = q.lat * rad; return [(q.lon + 180) / 360, (1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2]; });
    var xs = u.map(function (q) { return q[0]; }), ys = u.map(function (q) { return q[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var k = big ? Math.min((w - 70) / Math.max(x1 - x0, 1e-9), (h - 110) / Math.max(y1 - y0, 1e-9)) : w * .62 / Math.max(Math.hypot(x1 - x0, y1 - y0), 1e-9); k = Math.min(k, 256 * Math.pow(2, 18.5));
    var z = Math.max(2, Math.min(19, Math.round(Math.log2(k / 256) + (big ? .3 : 0)))), T = k / Math.pow(2, z), ox = (x0 + x1) / 2 * k - w / 2, oy = (y0 + y1) / 2 * k - h / 2 + (big ? 10 : 0), o = '', i, j, n = Math.pow(2, z);
    for (i = Math.floor(ox / T); i * T < ox + w; i++) for (j = Math.floor(oy / T); j * T < oy + h; j++) if (j >= 0 && j < n) o += '<img alt="" draggable="false" src="https://tile.openstreetmap.org/' + z + '/' + ((i % n + n) % n) + '/' + j + '.png" onerror="this.style.display=\'none\'" style="left:' + (i * T - ox).toFixed(1) + 'px;top:' + (j * T - oy).toFixed(1) + 'px;width:' + (T + .6).toFixed(1) + 'px;height:' + (T + .6).toFixed(1) + 'px">';
    var q = u.map(function (c) { return [c[0] * k - ox, c[1] * k - oy]; }), tot = 0, fl = '', e = q[q.length - 1];
    for (i = 1; i < q.length; i++) tot += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
    var pas = Math.max(big ? 30 : 13, tot / 40), but = Math.min(pas * .9, tot / 2), fait = 0;   // flèches le long du chemin, dans le sens de la marche
    for (i = 1; i < q.length; i++) { var dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], c = Math.hypot(dx, dy); if (!c) continue;
      while (but <= fait + c && but < tot - (big ? 16 : 8)) { var g = (but - fait) / c; fl += '<path d="M-3.5-4.500L3 0L-3.500 4.500" transform="translate(' + (q[i - 1][0] + dx * g).toFixed(1) + ' ' + (q[i - 1][1] + dy * g).toFixed(1) + ') rotate(' + (Math.atan2(dy, dx) / rad).toFixed(0) + ') scale(' + (big ? 1.15 : .5) + ')"/>'; but += pas; } fait += c; }
    var d = 'M' + q.map(function (c) { return c[0].toFixed(1) + ' ' + c[1].toFixed(1); }).join('L'), R = big ? 15 : 7.5, L0 = big ? 9 : 3.5;
    P.m.innerHTML = o + '<svg width="' + w + '" height="' + h + '"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '" stroke="#fff" stroke-width="' + (L0 + (big ? 3 : 2)) + '"/><path d="' + d + '" stroke="#1a5fe0" stroke-width="' + L0 + '"' + (P.line ? '' : ' stroke-dasharray="1 ' + (L0 + 4) + '"') + '/><g stroke="#fff" stroke-width="2.200">' + (P.line || !big ? fl : '') + '</g></g>'
      + '<circle cx="' + e[0].toFixed(1) + '" cy="' + e[1].toFixed(1) + '" r="' + R + '" fill="#0b1433" stroke="' + P.s.col + '" stroke-width="2"/><path d="' + I[P.s.k] + '" fill="none" stroke="' + P.s.col + '" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" transform="translate(' + (e[0] - R * .62).toFixed(1) + ' ' + (e[1] - R * .62).toFixed(1) + ') scale(' + (R * 1.24 / 24).toFixed(3) + ')"/>'
      + '<circle cx="' + q[0][0].toFixed(1) + '" cy="' + q[0][1].toFixed(1) + '" r="' + (big ? 9 : 4.5) + '" fill="#e02424" stroke="#fff" stroke-width="2.500"/></svg><i>© OpenStreetMap</i>';
    // dessous : la prochaine flèche à suivre ; en grand, aussi la distance et la durée
    var st = P.rt && P.rt.legs[0].steps, nx = st && st[1], txt = '';
    if (st) { var fin = !nx || nx.maneuver.type === 'arrive', reste = dist(me, nx ? { lon: nx.maneuver.location[0], lat: nx.maneuver.location[1] } : P.f), a = fin ? 0 : TOUR[nx.maneuver.modifier] || 0;
      if (Math.abs(st[0].distance - reste) < 25 || reste > st[0].distance) reste = st[0].distance;
      txt = '<svg viewBox="-12 -12 24 24"><path d="' + (a === 0 ? 'M0 9V-8M-6-2L0-8L6-2' : a === 180 ? 'M-5 9V-3a5 5 0 0110 0V6M1 2L5 6L9 2' : 'M0 10V2') + '"/>' + (a && a !== 180 ? '<path transform="translate(0 2) rotate(' + a + ')" d="M0 0V-10M-5-5L0-10L5-5"/>' : '') + '</svg><bdi>' + esc(fmt(reste)) + '</bdi>' + (big ? '<bdi>' + (P.car ? '🚗 ' : '🚶 ') + esc(fmt(P.rt.distance) + ' · ' + Math.max(1, Math.round(P.rt.duration / 60)) + t.min) + '</bdi>' : ''); }
    else txt = '<bdi>' + esc(fmt(dist(me, P.f))) + '</bdi>';
    P.p.innerHTML = txt;
  }
  function proche(l, a) { var b = 0, m = 1 / 0; for (var i = 0; i < l.length; i++) { var d = dist(l[i], a); if (d < m) { m = d; b = i; } } return b; }
  function tuile(x, y, z) {   // → pixels de la tuile, ou null si elle est vide
    var k = z + '/' + x + '/' + y; return tuiles[k] || (tuiles[k] = new Promise(function (ok, ko) { var im = new Image(), tm = setTimeout(ko, 9000); im.crossOrigin = 'anonymous';
      im.onerror = function () { clearTimeout(tm); ko(); };
      im.onload = function () { clearTimeout(tm); if (im.width < 2) return ok(null); try { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.drawImage(im, 0, 0, 256, 256); ok(g.getImageData(0, 0, 256, 256).data); } catch (e) { ko(e); } };
      im.src = 'https://mts1.googleapis.com/vt?hl=fr&lyrs=svv|cb_client:apiv3&style=40,18&x=' + x + '&y=' + y + '&z=' + z; }).catch(function (e) { delete tuiles[k]; throw e || new Error('tuile'); })); }
  async function bleu(f, z, c) {   // point couvert le plus proche de f, dans les 9 tuiles autour de c
    var n = 256 * Math.pow(2, z), px = function (p) { var a = p.lat * rad; return [(p.lon + 180) / 360 * n, (1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2 * n]; }, F = px(f), P = px(c), X = Math.floor(P[0] / 256), Y = Math.floor(P[1] / 256), l = [], best = null, bd = 1 / 0;
    for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) l.push([X + i, Y + j]);
    (await Promise.all(l.map(function (q) { return tuile(q[0], q[1], z); }))).forEach(function (d, k) { if (!d) return; var x0 = l[k][0] * 256 + .5, y0 = l[k][1] * 256 + .5;
      for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) if (d[(y * 256 + x) * 4 + 3] > 120) { var e = Math.pow(x0 + x - F[0], 2) + Math.pow(y0 + y - F[1], 2); if (e < bd) { bd = e; best = [x0 + x, y0 + y]; } } });
    return best && { lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * best[1] / n))) / rad, lon: best[0] / n * 360 - 180 };
  }
  function vue(f) {   // → point de vue ; null : rien de couvert ; undefined : pas de réseau, pas de bouton non plus
    var k = f.lat + ',' + f.lon; return vues[k] || (vues[k] = (async function () { var v = await bleu(f, 17, f);
      if (!v || dist(v, f) > 190) { v = await bleu(f, 15, f); if (v) v = (await bleu(f, 17, v)) || v; }
      if (v) v.d = dist(v, f); if (!v || v.d > 500) return null; v.h = Math.round(brg(v, f)) % 360; return v; })().catch(function () { delete vues[k]; })); }
  /* restaurants et cafés : pas seulement le plus proche. D'abord ceux qui ont un menu (15 km), puis les plus proches (20 km). Toucher un nom le choisit. */
  var choisi = null, tourListe = 0;
  function voisins(k, ul) {
    var id = ++tourListe;
    list().then(function (o) {
      if (id !== tourListe || sel !== k || !pos) return;
      var vus = {}, l = (o[k] || []).concat(cand[k] || []).filter(function (p) { return p.n; }).map(function (p) { return { lat: p.lat, lon: p.lon, n: p.n, tel: p.tel, x: p.x, m: p.m, f: p.f, d: dist(pos, p) }; })
        .filter(function (p) { return p.d < 20000; }).sort(function (a, b) { return a.d - b.d || (b.m ? 1 : 0) - (a.m ? 1 : 0); })
        .filter(function (p) { var c = p.n.toLowerCase(), v = vus[c]; if (v && dist(v, p) < 150) { v.m = v.m || p.m; v.tel = v.tel || p.tel; return false; } vus[c] = p; return true; });
      var avec = l.filter(function (p) { return p.m && p.d < 15000; }).slice(0, 12), autres = l.filter(function (p) { return avec.indexOf(p) < 0; }).slice(0, 12), tout = avec.concat(autres);
      var li = function (p) { return '<li><button type="button" class="nm" data-i="' + tout.indexOf(p) + '"><bdi>' + esc(p.n) + '</bdi><small>' + esc(fmt(p.d)) + '</small></button>' + (p.m ? '<button type="button" class="menu" data-m="' + tout.indexOf(p) + '">📖 ' + esc(t.menu) + '</button>' : '') + '</li>'; };
      if (!tout.length) return;
      ul.innerHTML = (avec.length ? '<li class="tt">' + esc(t.lm) + '</li>' + avec.map(li).join('') : '') + (autres.length ? '<li class="tt">' + esc(t.la) + '</li>' + autres.map(li).join('') : ''); ul.hidden = false; ul.scrollTop = ul._y || 0;
      ul.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { var q = tout[+b.dataset.m]; carte(q.n, q.m); return; } choisi = { k: k, f: tout[+b.dataset.i] }; show(); info.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    });
  }
  function show() {
    var s = C.filter(function (c) { return c.k === sel; })[0]; if (!s) { info.hidden = true; return; }
    var eat = s.k === 'resto' || s.k === 'cafe', f = found[s.k], vieux = info.querySelector('ul[data-k]'), y = vieux && vieux.dataset.k === s.k ? vieux.scrollTop : 0; info.hidden = false;
    if (choisi && choisi.k === s.k && pos) { f = choisi.f; f.d = dist(pos, f); }
    if (!f) { info.innerHTML = '<div><b>' + esc(s.n) + '</b><small>' + esc(done ? t.none : msg.textContent) + '</small></div>'; return; }
    var w = t.dir[Math.round(brg(pos, f) / 45) % 8], tel = String(f.tel || '').split(/[;,]/)[0].replace(/[^\d+]/g, ''), menu = eat && /^[\w-]+@[a-z-]+$/.test(f.m || '') ? f.m : '';
    info.innerHTML = '<div><b><bdi>' + esc(f.n || s.n) + '</bdi></b><small>' + esc((f.n ? s.n + ' · ' : '') + t.at.replace('{d}', fmt(f.d)).replace('{w}', w)) + '</small>' + (f.o ? '<small class="ouv' + (f.v ? ' oui' : '') + '">' + esc(f.o) + '</small>' : '') + (f.x ? '<small>' + esc(t.x) + '</small>' : '') + '</div>'
      + '<span>' + (menu ? '<button type="button" class="menu">📖 ' + esc(t.menu) + '</button>' : '')
      + (tel.length > 5 ? '<a class="tel" href="tel:' + esc(tel) + '">' + esc(t.call) + '</a>' : '') // vue de la rue devant le lieu, ou la plus proche, tournée vers lui
      + '<button type="button" class="vue" style="display:none"></button>'
      + '<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + f.lat + ',' + f.lon + '">' + esc(t.go) + '</a></span>' + (menu && read[menu] && read[menu].length ? '<div class="apm"><ul class="fm-d">' + read[menu].slice(0, 6).map(function (p) { return '<li><span dir="auto">' + esc(p.nom) + '</span><b dir="ltr">' + esc(p.px || (p.prix != null ? String(p.prix).replace('.', L === 'fr' ? ',' : '.') + ' DT' : '')) + '</b></li>'; }).join('') + '</ul>' + (read[menu].length > 6 ? '<button type="button" class="menu">📖 ' + esc(SM[0].replace('{n}', read[menu].length)) + '</button>' : '') + '</div>' : '')
      + (eat ? '<ul data-k="' + s.k + '" hidden></ul>' : '');
    if (eat) { var ul = info.querySelector('ul[data-k]'); ul._y = y; voisins(s.k, ul); }
    var a = info.querySelector('.vue'); vue(f).then(function (v) { if (!v) { a.remove(); return; } a.textContent = '👀 ' + (v.d > 100 ? t.zone : t.see); a.style.display = ''; a.onclick = function () { rueVoir(f.n || s.n, v, f, s); }; });
    if (menu) info.querySelectorAll('span .menu,.apm .menu').forEach(function (b) { b.onclick = function () { carte(f.n || s.n, menu); }; });
  }

  /* le menu avec les plats et les prix : même source et même fenêtre que la rubrique 🍽️ Restaurants d'Alami */
  var SM = { fr: ['Voir tout le menu ({n} plats)', 'Menu relevé le {d} sur le site du restaurant : les prix peuvent changer. Demande si la viande est halal.', 'Ouvrir le site du restaurant'], ar: ['عرض القائمة كاملة ({n} طبق)', 'قُرئت القائمة في {d} من موقع المطعم: قد تتغير الأسعار. اسأل إن كان اللحم حلالًا.', 'فتح موقع المطعم'], en: ['See the full menu ({n} dishes)', 'Menu read on {d} from the restaurant’s website: prices may change. Ask whether the meat is halal.', 'Open the restaurant’s website'], zh: ['查看完整菜单（{n} 道菜）', '菜单于 {d} 取自餐厅网站，价格可能变动。请询问肉类是否清真。', '打开餐厅网站'] }[L];
  var MENUS = 'https://glovo.lordsidhom78.workers.dev', read = {};
  // deuxième source de menus : restaurants qui ont leur propre menu sur Njiblek (noms des plats et prix, relevés le 21/12/2026) → [adresse, nom, lat, lon, { catégorie: [[plat, prix]] }]
  var NJ = [["33-food-el-may-djerba","33 Food",33.80213,10.88588,{"Crêpes Salées":[["Crêpe Thon",12.0],["Crêpe Poulet",13.0],["Crêpe Fromage",11.0],["Crêpe Jambon",11.0]],"Nos Pizzas":[["Pizza margherita",15.0],["Pizza neptune",18.0],["Pizza regina",20.0],["Pizza mexicaine",25.0],["Pizza poulet",20.0],["Pizza poulet Épinard",23.0],["Pizza napolitaine",17.0],["Pizza pesto Gambari",25.0],["Pizza végétarienne",16.0],["Pizza 4 Fromages",25.0],["Pizza truffe",27.0],["Pizza chèvre et Miel",21.0],["Pizza burrata",30.0],["Pizza l'île de rêve 4 Tranches",33.0]],"Nos Entrées":[["Salade Mechouia",5.0],["Salade Verte",7.0],["Salade Tounsyia",5.0],["Salade Mixte",10.0],["Riz",5.0],["Frite",5.0],["Menu enfant",15.0]],"Sans Garnitures":[["1/2 Poulet Grillé",15.0],["Brochette",10.0]],"Crêpes Sucrées":[["Crêpe Nutella",10.0],["Crêpe Nutella Banane",13.0],["Crêpe Fruits Secs",17.0]],"Nos Boissons":[["Soda Canette",3.0],["Jus de Citron Maison",4.0],["Eau 1/2 L",1.5],["Eau 1 L",2.5]],"Cheese Nan":[["Cheese naan thon",9.0],["Cheese naan poulet",10.0],["Cheese naan poulet Panée",13.0],["Cheese naan cordon Bleu",14.0],["Cheese naan viande",15.0]],"Panuzzo":[["Panuozzo thon",10.0],["Panuozzo poulet",12.0],["Panuozzo poulet Pané",13.0],["Panuozzo cordon Bleu",14.0],["Panuozzo viande",16.0]],"Nos Pâtes":[["Spaghetti Fruit de mer",37.0],["Puttanesca",18.0],["Penne Pesto",28.0],["Penne escalope sauce champignon",25.0],["Tagliatelle saumon fumé",37.0]],"Makloub":[["Makloub thon",9.0],["Makloub poulet",10.0],["Makloub poulet Panée",13.0],["Makloub cordon Bleu",14.0],["Makloub viande",15.0]],"Nos Plats":[["Chawarma Poulet",20.0],["Chawarma Viande",25.0],["Chawarma Mixte",24.0],["Kebab Poulet",18.0],["Kebab Steak",18.0],["Chich Taouk",18.0],["1/2 Poulet Grillé",20.0],["Escalope Grillé",18.0],["Escalope sauce champignon",32.0],["Koucha",35.0],["Grillade Mixte",55.0],["1 kg Agneau de l'année grillé",70.0],["Grillade Espace l'île de rêve",170.0],["Poisson",25.0],["Sanfouni de la mer",60.0],["Fruit de mer sauté à l'ail (à la crème)",40.0]]}],["adams-pizza-midun","Adams Pizza",33.80568,10.99007,{"Nos Baguettes Farcies":[["Baguette Farcie",15.0]],"Nos Boulles Frizes":[["Boule viande Hache",17.0],["Boule escalope",15.0]],"Tacos & Cheese Naan":[["Tacos ou naan escalope",12.0],["Tacos ou naan curry",15.0],["Tacos ou naan milanaise",15.0],["Tacos ou naan avalanche",17.0],["Tacos ou naan mchaschas",17.0],["Tacos ou naan tandoori",15.0],["Tacos ou naan adam's",17.0],["Tacos ou naan mexicain",18.0],["Tacos ou naan fermier",15.0],["Tacos ou naan adam's Steak de Boeuf",19.0],["Tacos ou naan radical",17.0],["Tacos ou naan kefta",17.0],["Tacos ou naan gladiateur",17.0],["Tacos ou naan samouray",18.0],["Tacos ou naan phila Delphia",22.0],["Tacos ou naan adam's Cheesée",22.0],["Tacos ou naan foie",15.0],["Tacos ou naan chawarma",11.0]],"Nos Sandwichs":[["Sandwich Escalope",8.0],["Sandwich Curry",13.0],["Sandwich Milanaise",10.0],["Sandwich Avalanche",13.0],["Sandwich Mchaschas",16.0],["Sandwich Tandoori",13.0],["Sandwich Adam's",13.0],["Sandwich Fermier",11.0],["Sandwich Adam's Steak de Boeuf",15.0],["Sandwich Radical",13.0],["Sandwich Gladiateur",13.0]],"Libanais / Makloub":[["Libanais ou makloub chawarma",10.0],["Libanais ou makloub escalope",10.0],["Libanais ou makloub curry",14.5],["Libanais ou makloub milanaise",11.5],["Libanais ou makloub avalanche",14.5],["Libanais ou makloub mchaschas",17.5],["Libanais ou makloub tandoori",14.5],["Libanais ou makloub adam's",14.5],["Libanais ou makloub fermier",13.5],["Libanais ou makloub adam's Steak de Boeuf",16.5],["Libanais ou makloub radical",14.5],["Libanais ou makloub gladiateur",14.5]],"Nos Burgers":[["Cheese Burger",12.0],["Chicken Burger",12.0],["Burger chicken Plus",15.0],["Burger double Steak",15.0],["Adam's Burger",16.0],["Burger fish",12.0],["Burger denamit",17.0],["Burger hummer",17.0]]}],["baba-slim-pizza-djerba-midoun","Baba Slim Pizza",33.82919,10.98622,{"Burgers":[["Burger bs Double Cheese",12.0],["Burger bs Double Chicken",12.0],["Burger bs Crispy",12.0],["Burger bs Royal",12.0]],"Signatures":[["Bs Steakhouse",14.5],["Bs Chickenhouse",15.0],["Bs Big Beef",12.0]],"Les Pizzas":[["Bs Pizza Tonata",22.5],["Bs Pizza Classic Jambon",17.5],["Bs Pizza Classic Thon",20.5],["Bs Pizza Tex-Mex",22.5],["Bs Pizza Pepperoni",20.5],["Bs Pizza Supreme",21.5],["Bs Pizza Texane",22.5],["Bs Pizza La Reine",18.5],["Bs Pizza Vegetarienne",16.5],["Bs Pizza Grilled",22.5],["Bs Pizza 4 Fromages",23.5],["Bs Pizza Master",23.5],["Bs Pizza Mushroom",23.5],["Bs Pizza Tona-Mex",23.5]]}],["fast-food-jaghalino-khzema-sousse","Jaghalino",35.84974,10.61319,{"Mlaoui au Feu de Bois":[["Mlaoui Mixte",10.0],["Mlaoui Ja8alino",11.0],["Mlaoui Ton",6.5],["Mlaoui Zanger",9.0],["Mlaoui Ton Speciale XXXL",27.0],["Mlaoui Chawerma Speciale XXXL",27.0],["Mlaoui Escalope Speciale XXXL",27.0],["Mlaoui Speciale Xl",9.0],["Mlaoui Speciale",7.5],["Mlaoui Chawerma Double",13.0],["Mlaoui Chawerma Extra",9.0],["Mlaoui Chawerma",8.0],["Mlaoui Escalope",8.8],["Mlaoui 4 Fromages",8.0],["Mlaoui Séciale Fromage",7.0],["Mlaoui Jambon",5.0],["Mlaoui Salami",5.0]],"Chappati":[["Chapati Chevrettes",7.5],["Chapati Fromage Arbi",5.5],["Chapati Ja8alino",8.5],["Chapati Chawerma",5.5],["Chapati Escalope",5.5],["Chapati Mixte",7.0],["Chapati 4 Fromages",6.5],["Chapati Sepciale Mozzarella",4.5],["Chapati Sepciale Fromage",5.0],["Chapati Sepciale",5.0],["Jambon Fromage",4.0],["Salami Fromage",4.0],["Ton Fromage",4.0]]}],["new-food-lac-2-tunis","New Food",36.84731,10.26594,{"Nos Sandwichs":[["Sandwich Escalope poulet",12.0]],"Nos Plats":[["Poulet panko",11.5],["Batonnets de poulet aux amandes",9.3],["Cromesqui au poulet",13.0],["Brochettes poulet Yakitori",18.0],["Kebbah",16.5],["Brochettes chichtaouk",14.5]],"Les Salades":[["Salade mechouia",3.5]]}],["pizzaria-le-village-hara-sghira-er-riadh","Pizzeria Le Village",33.8192,10.85452,{"Libanais":[["Libanais thon",11.0],["Libanais escalope",12.0],["Libanais chawarma",12.0],["Libanais cordon bleu",13.5],["Libanais escalope panné",13.5],["Libanais jambon",11.0]],"Makloub":[["Makloub thon",11.0],["Makloub jambon",11.0],["Makloub escalope",12.0],["Makloub chawarma",12.0],["Makloub cordon bleu",13.5],["Makloub escalope panné",13.5],["Makloub thon jambon",13.5]],"Baguette farcie":[["Baguette farcie thon",12.0],["Baguette farcie escalope",13.5],["Baguette farcie chawarma",13.5],["Baguette farcie cordon bleu",15.0],["Baguette farcie escalope panné",15.0],["Baguette farcie jambon",12.0]],"Calzoni":[["Calzone thon",13.5],["Calzone jambon",13.5],["Calzone escalope",15.0],["Calzone chawarma",15.0],["Calzone cordon bleu",16.0],["Calzone escalope panné",16.0]],"Pizza":[["Pizza mini Margaruita",12.0],["Pizza moyenne Margaruita",16.0],["Pizza mini Thon",13.5],["Pizza moyenne Thon",17.5],["Pizza mini Escalope",15.0],["Pizza moyenne Escalope",19.5],["Pizza mini Chawarma",15.0],["Pizza moyenne Chawarma",19.5],["Pizza mini Galette",17.5],["Pizza moyenne Galette",21.5],["Pizza mini Peperoni",15.0],["Pizza moyenne Peperoni",19.0],["Pizza mini 4 saisons",14.0],["Pizza moyenne 4 saisons",19.0],["Pizza mini 4 fromages",17.5],["Pizza moyenne 4 fromages",21.5],["Pizza mini Jambon",13.5],["Pizza moyenne Jambon",17.5],["Pizza mini Le village",17.5],["Pizza moyenne Le village",21.0]],"Plats":[["Plat Escalope",19.0],["Plat Chawarma",19.0],["Plat Escalope pané",19.5],["Plat Cordon bleu",19.5],["Plat Mixte",20.0]],"Cornet":[["Cornet thon",13.5],["Cornet escalope",15.0],["Cornet chawarma",15.0],["Cornet cordon bleu",16.0],["Cornet escalope panné",16.0],["Cornet le village",16.0],["Cornet jambon",13.5]],"Sandwich":[["Sandwich thon",9.0],["Sandwich escalope",9.5],["Sandwich chawarma",9.5],["Sandwich cordon bleu",10.0],["Sandwich escalope panné",10.0],["Sandwich jambon",9.0]]}],["pizzeria-dawla-sedouikech-djerba","Pizzeria Dawla",33.74503,10.91992,{"Sandwichs":[["Baguette Farcie Maxi",20.0],["Panozzo",11.0],["Cornet",11.0],["Makloub",10.0],["Tacos",10.0],["Mini baguette farcie",10.0],["Cheesensaan",9.5],["Libanais",9.0]],"Sandwich Tabouna":[["Sandwich Tabouna merguez",8.0],["Sandwich Tabouna escalope",8.0],["Sandwich Tabouna chawarma",8.0],["Sandwich Tabouna thon & Œuf",7.0],["Sandwich Tabouna jambon & Œuf",7.0],["Sandwich Tabouna thon",6.0],["Sandwich Tabouna jambon",6.0],["Sandwich Tabouna œuf",5.0]],"Plat":[["Plat dawla",18.0],["Plat escalope",14.0],["Plat chawarma",14.0],["Plat merguez",14.0],["Plat nuggets",14.0],["Plat cordon Bleu",14.0]],"Pizza":[["Pizza 4 Fromages",20.0],["Pizza dawla",20.0],["Pizza escalope",20.0],["Pizza regina",17.0],["Pizza berbère",16.0],["Pizza calzone",16.0],["Pizza pepperoni",16.0],["Pizza neptune",14.0],["Pizza margharita",12.0],["Pizza mini Mixte",10.0],["Pizza mini Neptune",9.0]],"Boisson":[["Coca Cola - Classique (1l) Bouteille",3.5],["Fanta - Orange (1l) Bouteille",3.5],["Boga - Cidre (1l) Bouteille",3.5],["Boga - Lim (1l) Bouteille",3.5],["Boga - Cidre (24cl) Canette",3.0],["Boga - Lim (24cl) Canette",3.0],["Fanta - Orange (24cl) Canette",3.0],["Coca Cola - Classique (24cl) Canette",3.0],["Jus 20 Cl",2.0],["Eau Minérale 1.5L",2.0],["Eau Minérale 0,5 L",1.0]]}],["tacosi-naan-sedouikech","Tacosi Naan",33.74095,10.91923,{"Naan":[["Naan nature Escalope",7.5],["Cheese Naan Escalope",8.0],["Naan nature Thon",5.5],["Cheese Naan Thon",6.0],["Naan nature Salami",5.5],["Cheese Naan Salami",6.0],["Naan nature Cordon bleu",8.0],["Cheese Naan Cordon bleu",8.5],["Naan nature Merguez",7.5],["Cheese Naan Merguez",8.0],["Naan nature Escalope panée",8.0],["Cheese Naan Escalope panée",8.5],["Naan nature Viande hachée",8.0],["Cheese Naan Viande hachée",8.5],["Naan nature Kefta (Kwika)",5.5],["Cheese Naan Kefta (Kwika)",6.0]],"Tacos":[["Tacos l Escalope",9.5],["Tacos xL Escalope",14.0],["Tacos l Thon",7.5],["Tacos xL Thon",13.0],["Tacos l Salami",7.5],["Tacos xL Salami",13.0],["Tacos l Cordon bleu",10.0],["Tacos xL Cordon bleu",14.5],["Tacos l Merguez",9.5],["Tacos xL Merguez",14.0],["Tacos l Escalope panée",10.0],["Tacos xL Escalope panée",14.5],["Tacos l Viande hachée",10.0],["Tacos xL Viande hachée",14.5],["Tacos l Kefta (Kwika)",7.5],["Tacos xL Kefta (Kwika)",13.0]],"Boissons":[["Eau 1 L",1.5],["Eau 0,5 L",1.0],["Soda Canette",2.5]],"Jus":[["Citronnade",2.5],["Fraise",3.5],["Fruit de saison",3.5],["Granité",2.5]]}]];
  NJ.forEach(function (r) { var l = []; Object.keys(r[4]).forEach(function (c) { r[4][c].forEach(function (p) { l.push({ nom: p[0], prix: p[1], categorie: c }); }); }); read[r[0] + '@njiblek'] = l; });
  /* menus du monde : 70 villes de Qitari World (menus-villes/<ville>.json), restaurants et cafés avec leur vraie position.
     Une ville n'est chargée que si la personne y est. [clé, sud, ouest, nord, est, monnaie] */
  var MV = [["amsterdam",52.26,4.75,52.46,5.04,"€"],["atlanta",33.68,-84.54,33.87,-84.24,"$"],["auckland",-36.94,174.62,-36.76,174.89,"$"],["bangkok",13.65,100.46,13.85,100.65,"฿"],["barcelona",41.3,2.04,41.49,2.28,"€"],["berlin",52.41,13.23,52.62,13.53,"€"],["bilbao",43.24,-3.08,43.37,-2.83,"€"],["bordeaux",44.74,-0.73,44.95,-0.42,"€"],["boston",42.25,-71.22,42.45,-70.95,"$"],["brussels",50.75,4.2,50.95,4.51,"€"],["bucharest",44.34,25.97,44.54,26.21,"lei"],["budapest",47.41,18.92,47.61,19.18,"Ft"],["cairo",30.04,31.19,30.08,31.25,"EGP"],["calgary",50.94,-114.21,51.15,-113.91,"$"],["casablanca",33.55,-7.69,33.63,-7.59,"DH"],["chicago",41.78,-87.78,41.99,-87.56,"$"],["copenhagen",55.61,12.43,55.78,12.68,"kr"],["denver",39.65,-105.15,39.84,-104.84,"$"],["dublin",53.24,-6.39,53.42,-6.1,"€"],["edinburgh",55.86,-3.34,56.0,-3.04,"£"],["gdansk",54.25,18.5,54.44,18.69,"zł"],["genoa",44.38,8.78,44.51,8.98,"€"],["grenoble",45.1,5.63,45.26,5.86,"€"],["helsinki",60.12,24.78,60.28,25.1,"€"],["krakow",49.96,19.79,50.13,20.09,"zł"],["kualalumpur",3.05,101.55,3.19,101.78,"RM"],["lille",50.54,2.94,50.74,3.22,"€"],["lisbon",38.62,-9.28,38.81,-9.04,"€"],["london",51.4,-0.28,51.61,0.02,"£"],["losangeles",33.95,-118.48,34.16,-118.17,"$"],["madrid",40.32,-3.84,40.51,-3.55,"€"],["malaga",36.62,-4.53,36.77,-4.26,"€"],["marseille",43.19,5.23,43.38,5.52,"€"],["melbourne",-37.92,144.81,-37.71,145.13,"$"],["miami",25.69,-80.33,25.88,-80.09,"$"],["milan",45.37,9.03,45.57,9.33,"€"],["montreal",45.41,-73.71,45.61,-73.4,"$"],["naples",40.77,14.09,40.93,14.4,"€"],["newyork",40.65,-74.14,40.86,-73.83,"$"],["nice",43.63,7.12,43.76,7.39,"€"],["oslo",59.82,10.61,60.0,10.87,"kr"],["ottawa",45.33,-75.84,45.52,-75.58,"$"],["palermo",38.08,13.22,38.22,13.4,"€"],["paris",48.76,2.18,48.96,2.49,"€"],["philadelphia",39.87,-75.32,40.05,-75.01,"$"],["portland",45.41,-122.84,45.61,-122.53,"$"],["prague",49.98,14.27,50.18,14.56,"Kč"],["rabat",33.93,-6.9,34.05,-6.81,"DH"],["rennes",48.01,-1.82,48.2,-1.55,"€"],["rome",41.8,12.35,42.0,12.64,"€"],["sandiego",32.67,-117.29,32.83,-117.02,"$"],["sanfrancisco",37.69,-122.54,37.9,-122.26,"$"],["santiago",-33.54,-70.79,-33.34,-70.5,"$"],["seattle",47.51,-122.44,47.72,-122.19,"$"],["sofia",42.62,23.25,42.77,23.42,"€"],["strasbourg",48.5,7.61,48.68,7.86,"€"],["tallinn",59.37,24.63,59.49,24.9,"€"],["tokyo",35.63,139.62,35.73,139.82,"¥"],["toronto",43.58,-79.54,43.76,-79.24,"$"],["toulouse",43.5,1.29,43.7,1.6,"€"],["turin",44.98,7.54,45.12,7.82,"€"],["valencia",39.37,-0.52,39.56,-0.29,"€"],["vancouver",49.18,-123.27,49.36,-122.97,"$"],["venice",45.41,12.2,45.53,12.49,"€"],["vienna",48.1,16.22,48.29,16.52,"€"],["vilnius",54.63,25.18,54.76,25.35,"€"],["warsaw",52.14,20.86,52.35,21.17,"zł"],["wellington",-41.35,174.73,-41.19,174.93,"$"],["zurich",47.27,8.4,47.47,8.69,"CHF"]], mvc = {}, src = {};
  function mondeLit(id) {
    return mvc[id] || (mvc[id] = fetch('menus-villes/' + id + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var o = { resto: [], cafe: [] }; j.r.forEach(function (x, i) { var ref = 'm' + i + '@' + id, l = []; for (var k = 0; k < x[5].length; k += 2) l.push({ nom: x[5][k], px: x[5][k + 1], categorie: '' });
        read[ref] = l; src[ref] = { u: x[4], d: j.d }; o[x[3] ? 'cafe' : 'resto'].push({ lat: x[0] / 1e5, lon: x[1] / 1e5, n: x[2], tel: '', x: 0, m: ref, f: '' }); });
      return o; }).catch(function () { delete mvc[id]; return null; }));
  }
  function monde(p) {   // la ville où est la personne (à 15 km près de ses restaurants), sinon rien
    if (!p) return Promise.resolve(null); var b = null, m = 1 / 0;
    MV.forEach(function (v) { if (p.lat < v[1] - .13 || p.lat > v[3] + .13 || p.lon < v[2] - .2 || p.lon > v[4] + .2) return; var d = dist(p, { lat: (v[1] + v[3]) / 2, lon: (v[2] + v[4]) / 2 }); if (d < m) { m = d; b = v; } });
    return b ? mondeLit(b[0]) : Promise.resolve(null);
  }
  async function carte(name, ref) {
    var d = document.getElementById('faimDlg'), a = ref.split('@');
    if (!d) { d = document.createElement('dialog'); d.id = 'faimDlg'; d.setAttribute('data-notr', ''); document.body.append(d); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); }
    var head = '<div class="fmd-h"><b>📖 ' + esc(name) + '</b><button type="button" data-x aria-label="' + esc(t.cl) + '">✕</button></div>', me = d._r = {};
    d.dir = L === 'ar' ? 'rtl' : 'ltr'; d.innerHTML = head + '<div class="fmd-b"><p>⏳</p></div>'; if (!d.open) d.showModal();
    if (!read[ref] && MV.some(function (v) { return v[0] === a[1]; })) await mondeLit(a[1]);
    var pl = read[ref] || []; if (!pl.length && !/^m\d+$/.test(a[0])) try { var r = await fetch(MENUS + '/menu?slug=' + encodeURIComponent(a[0]) + '&ville=' + encodeURIComponent(a[1]), { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }); if (r.ok) pl = (await r.json()).plats || []; } catch (e) {}
    if (d._r !== me || !d.open) return; if (pl.length) read[ref] = pl;
    var cats = [], by = {}; pl.forEach(function (p) { var c = p.categorie || t.oth; if (!by[c]) { by[c] = []; cats.push(c); } by[c].push(p); });
    d.innerHTML = head + '<div class="fmd-b">' + (pl.length ? cats.map(function (c) { return (cats.length > 1 ? '<h4>' + esc(c) + '</h4>' : '') + '<ul class="fm-d">' + by[c].map(function (p) { return '<li><span>' + esc(p.nom) + '</span>' + (p.px ? '<b dir="ltr">' + esc(p.px) + '</b>' : p.prix != null && isFinite(+p.prix) ? '<b>' + String(Math.round(p.prix * 1000) / 1000).replace('.', L === 'fr' ? ',' : '.') + ' DT</b>' : '') + '</li>'; }).join('') + '</ul>'; }).join('') : '<p>' + esc(t.no) + '</p>') + (/@njiblek$/.test(ref) ? '<p style="font-size:13px;opacity:.75">Njiblek, 21/12/2026</p>' : '') + (src[ref] ? '<p style="font-size:13px;opacity:.85">' + esc(SM[1].replace('{d}', src[ref].d)) + (/^https?:/.test(src[ref].u) ? '<br><a target="_blank" rel="noopener" style="color:inherit" href="' + esc(src[ref].u) + '">' + esc(SM[2]) + '</a>' : '') + '</p>' : '') + '</div>';
  }

  /* ----- recherche ----- */
  var rad = Math.PI / 180;
  function dist(a, b) { var x = Math.pow(Math.sin((b.lat - a.lat) * rad / 2), 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin((b.lon - a.lon) * rad / 2), 2); return 12742000 * Math.asin(Math.sqrt(x)); }
  function brg(a, b) { var y = Math.sin((b.lon - a.lon) * rad) * Math.cos(b.lat * rad), x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) - Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((b.lon - a.lon) * rad); return (Math.atan2(y, x) / rad + 360) % 360; }
  var EP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'], KC = 'alami-services5';
  async function osm(q) {   // méthode de Farhoum (svcOverpass) : les 3 serveurs ensemble, le premier qui répond gagne, 2 essais
    for (var round = 0; round < 2; round++) {
      var ctls = [], pend = EP.map(function (ep) { var c = new AbortController(); ctls.push(c); var tm = setTimeout(function () { c.abort(); }, 30000);
        return fetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(q), signal: c.signal }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (j) { clearTimeout(tm); if (!j || !Array.isArray(j.elements) || (j.remark && !j.elements.length)) throw new Error('bad'); return j.elements; }, function (e) { clearTimeout(tm); throw e; }); });
      try { var els = await new Promise(function (ok, ko) { var n = 0; pend.forEach(function (p) { p.then(ok, function () { if (++n === pend.length) ko(new Error('osm')); }); }); });
        ctls.forEach(function (c) { try { c.abort(); } catch (e) {} }); return els; } catch (e) { if (!round) await new Promise(function (r) { setTimeout(r, 5000); }); }
    }
    throw new Error('osm');
  }
  function add(k, p) { if (!isFinite(p.lat) || !isFinite(p.lon)) return; (cand[k] = cand[k] || []).push({ lat: +p.lat, lon: +p.lon, n: String(p.n || '').slice(0, 80), tel: p.tel || '', x: p.x || 0, m: p.m || '', f: p.f || '' }); }
  function near() { found = {}; Object.keys(cand).forEach(function (k) { cand[k].forEach(function (p) { var d = dist(pos, p); var c = d + (p.x ? 300 : 0); if (!found[k] || c < found[k].c) found[k] = { lat: p.lat, lon: p.lon, n: p.n, tel: p.tel, d: d, c: c, x: p.x, m: p.m, f: p.f }; }); });
    ['resto', 'cafe'].forEach(function (k) { var f = found[k]; if (!f || f.m || !f.n) return; var q = cand[k].filter(function (p) { return p.m && p.n.toLowerCase() === f.n.toLowerCase() && dist(f, p) < 150; })[0]; if (q) f.m = q.m; });   // même lieu, connu deux fois : on garde son menu
    ouvNear(); }   // x : position moins sûre, on préfère un lieu bien placé tout proche
  /* ----- en Tunisie : la pharmacie OUVERTE la plus proche, pas seulement la plus proche -----
     Mêmes listes que Saydaliati, mises à jour par son robot : nuits.json (toutes les nuits), gardes.json (samedi après-midi, dimanche, jours fériés).
     En journée normale, rien ne change : toutes les pharmacies comptent. */
  var OU = { fr: ['Ouverte maintenant, jusqu’à {h}', 'Peut-être fermée : appelle avant d’y aller', 'Pharmacie de nuit'], ar: ['مفتوحة الآن حتى {h}', 'قد تكون مغلقة الآن: اتصل قبل الذهاب', 'صيدلية ليلية'], en: ['Open now, until {h}', 'May be closed: call before going', 'Night pharmacy'], zh: ['营业中，至 {h}', '可能已关门：请先致电', '夜间药店'] }[L];
  var SY = 'https://saydaliati.kieda.online/', FER = ['01-01', '03-20', '04-09', '05-01', '07-25', '08-13', '10-15', '12-17'], ouv = { k: '', at: 0, nuit: null, garde: null };
  function tn() { return new Date(Date.now() + 36e5); }   // heure de Tunis : UTC + 1 toute l'année
  function periode() {   // → 'nuit', 'garde' ou '' (journée normale), et l'heure de fin
    var d = tn(), iso = d.toISOString().slice(0, 10), m = d.getUTCHours() * 60 + d.getUTCMinutes(), j = d.getUTCDay(), ete = d.getUTCMonth() > 4 && d.getUTCMonth() < 8, a = ete ? 480 : 510, b = ete ? 1200 : 1170;
    if (m < a || m >= b) return { p: 'nuit', h: ete ? '08:00' : '08:30', iso: iso };
    var fete = ouv.garde && ouv.garde.date === iso && j !== 6;   // liste publiée un jour de semaine : fête religieuse
    return { p: j === 0 || FER.indexOf(iso.slice(5)) >= 0 || fete || (j === 6 && m >= (ete ? 810 : 780)) ? 'garde' : '', h: ete ? '20:00' : '19:30', iso: iso };
  }
  function ouvLoad() {   // au plus une fois toutes les 10 minutes, et à chaque changement de période
    if (!pos || pos.lat < 30.2 || pos.lat > 37.6 || pos.lon < 7.5 || pos.lon > 11.7) return;
    var P = periode(), k = P.p + P.iso; if (ouv.k === k && Date.now() - ouv.at < 6e5) return; ouv.k = k; ouv.at = Date.now();
    var v = '?v=' + tn().toISOString().slice(0, 13), get = function (f) { return fetch(SY + f + v, { signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return Array.isArray(j.pharmacies) ? j : null; }).catch(function () { return null; }); };
    Promise.all([ouv.nuit || get('nuits.json'), get('gardes.json')]).then(function (r) { ouv.nuit = r[0]; if (r[1]) ouv.garde = r[1]; if (!r[0]) ouv.at = Date.now() - 54e4; if (Object.keys(cand).length || r[0]) { near(); if (open) paint(false); } });
  }
  function propre(n) { return String(n || '').toLowerCase().replace(/(^|[\s('’.-])([a-zà-ÿ])/g, function (_, a, b) { return a + b.toUpperCase(); }); }
  function ouvNear() {
    if (!pos || pos.lat < 30.2 || pos.lat > 37.6 || pos.lon < 7.5 || pos.lon > 11.7) return; var P = periode(); if (!P.p) return;
    if (!ouv.nuit) { if (found.pharmacie) found.pharmacie.o = OU[1]; return; }   // listes injoignables : on prévient
    var proche = function (l) { var b = null; l.forEach(function (p) { if (p.lat == null) return; var d = dist(pos, p); if (!b || d < b.d) b = { lat: p.lat, lon: p.lon, n: p.nom, tel: p.tel || '', d: d, c: d, g: p.gouvernorat }; }); return b; };
    var ici = proche(ouv.nuit.pharmacies); if (!ici || ici.d > 60000) return;   // hors de Tunisie
    var G = ouv.garde, ok = P.p === 'nuit' || (G && G.date === P.iso && !(G.erreurs || []).some(function (e) { return e.gouvernorat === ici.g; }));
    if (!ok) { if (found.pharmacie) found.pharmacie.o = OU[1]; return; }   // liste du jour pas encore arrivée : on ne promet rien
    var f = P.p === 'nuit' ? ici : proche(G.pharmacies); if (!f) return;
    f.n = P.p === 'nuit' ? OU[2] + ' ' + propre(f.n).replace(/^(صيدلية|pharmacie)\s*(de\s+nuit\s*)?/i, '') : propre(f.n); f.o = OU[0].replace('{h}', P.h); f.v = 1; found.pharmacie = f;
  }
  function app(name) {   // pont « ?bridge=1 » des applications de Kieda, comme dans Farhoum
    return new Promise(function (ok) { var o = 'https://' + name + '.kieda.online', f = document.createElement('iframe'), tm, sent = false;
      function end(v) { clearTimeout(tm); window.removeEventListener('message', h); f.remove(); ok(v); }
      function h(e) { if (e.origin !== o || e.source !== f.contentWindow || !e.data) return;
        if (e.data.type === 'app-ready' && !sent) { sent = true; f.contentWindow.postMessage({ type: 'app-find', id: 1, lat: pos.lat, lng: pos.lon }, o); }
        else if (e.data.type === 'app-res') end(e.data.poi || null); }
      window.addEventListener('message', h); tm = setTimeout(function () { end(null); }, 25000); setTimeout(function () { if (!sent) end(null); }, 8000);
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.src = o + '/?bridge=1'; document.body.appendChild(f); });
  }
  function sort() { order = C.slice().sort(function (a, b) { var x = found[a.k], y = found[b.k]; return x && y ? x.d - y.d : x ? -1 : y ? 1 : 0; }); }
  /* rue sans fin : trois fois la même rue côte à côte ; on revient en douce sur celle du milieu, l'œil ne voit rien */
  function tour() { return rue.scrollWidth / 3; }
  function loop(force) { var T = tour(), x = rue.scrollLeft; if (!T || !rue.clientWidth) return; if (force ? (x < T * .5 || x >= T * 1.5) : (x < 4 || x > T * 3 - rue.clientWidth - 4)) rue.scrollLeft = x + (x < T * .5 ? T : x >= T * 1.5 ? -T : 0); }
  function center(k, smooth) { var T = tour(), o = T / order.length, i = order.findIndex(function (s) { return s.k === k; }); if (i < 0 || !T) return; clearTimeout(idle); loop(true);
    var x = T + i * o - (rue.clientWidth - o) / 2, now = rue.scrollLeft; while (x - now > T / 2) x -= T; while (now - x > T / 2) x += T; if (x < 0) x += T;
    if (smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches) rue.scrollTo({ left: x, behavior: 'smooth' }); else { rue.scrollLeft = x; loop(true); } }
  var idle = 0; rue.addEventListener('scroll', function () { loop(false); clearTimeout(idle); idle = setTimeout(function () { if (!hold) loop(true); }, 160); }, { passive: true });
  /* la rue avance toute seule dès qu'on pose le doigt ou le curseur ; toucher un service l'arrête dessus */
  var hold = false, go = false, fx = 0, last = 0, raf = 0, rest = 0, SPEED = 55;
  var calm = matchMedia('(prefers-reduced-motion:reduce)');
  function step(ts) { raf = 0; if (!go || !open) return; var dt = Math.min(60, ts - (last || ts)), T = tour(); last = ts;
    if (T && !document.hidden && ts >= rest) { if (Math.abs(fx - rue.scrollLeft) > 3) fx = rue.scrollLeft; fx += SPEED * dt / 1000; if (fx >= T * 1.5) fx -= T; rue.scrollLeft = fx; }
    raf = requestAnimationFrame(step); }
  function run() { if (calm.matches || !open) return; go = true; last = 0; fx = rue.scrollLeft; if (!raf) raf = requestAnimationFrame(step); }
  function halt() { go = false; }
  // doigt : posé, la rue avance ; glissé, elle suit le doigt puis repart doucement
  rue.addEventListener('touchstart', function () { hold = true; rest = 0; run(); }, { passive: true });
  rue.addEventListener('touchmove', function () { rest = performance.now() + 700; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { rue.addEventListener(n, function () { hold = false; if (rest > performance.now()) rest = performance.now() + 900; clearTimeout(idle); idle = setTimeout(function () { loop(true); }, 300); }, { passive: true }); });
  // curseur : dessus, elle avance ; on peut aussi la tirer avec la souris
  var drag = null, dragged = false;
  rue.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { rest = 0; run(); } });
  rue.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !drag) halt(); });
  rue.addEventListener('pointerdown', function (e) { dragged = false; if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, l: rue.scrollLeft }; });
  window.addEventListener('pointermove', function (e) { if (!drag) return; var d = e.clientX - drag.x; if (!dragged && Math.abs(d) < 6) return; dragged = true; rest = performance.now() + 500; var T = tour(), x = drag.l - d; if (x < 4) { x += T; drag.l += T; } else if (x > T * 2) { x -= T; drag.l -= T; } rue.scrollLeft = x; });
  window.addEventListener('pointerup', function (e) { if (!drag) return; drag = null; if (!rue.contains(e.target)) halt(); });
  rue.addEventListener('dragstart', function (e) { e.preventDefault(); });
  function paint(home) { var l = rue.scrollLeft; sort(); rue.classList.remove('neuf'); draw(); show(); if (home && sel) center(sel); else rue.scrollLeft = home || !l ? tour() : l; }
  var busy = false, at = 0, mid = null, watch = null, open = false, drawn = null, gen = 0;
  function mem() { try { var l = JSON.parse(localStorage.getItem(KC)); return Array.isArray(l) ? l.filter(function (c) { return c && c.p && c.f && Date.now() - c.t < 6048e5; }) : []; } catch (e) { return []; } }
  function keep(p, f) { try { var o = {}; Object.keys(f).forEach(function (k) { o[k] = f[k].slice().sort(function (a, b) { return dist(p, a) - dist(p, b); }).slice(0, 25); });
    localStorage.setItem(KC, JSON.stringify([{ t: Date.now(), p: p, f: o }].concat(mem().filter(function (c) { return dist(c.p, p) > 100; })).slice(0, 10))); } catch (e) {} }
  async function search() {   // cherche autour de « pos » ; la rue affichée reste en place pendant ce temps
    if (busy || !pos) return; busy = true; at = Date.now(); var here = { lat: pos.lat, lon: pos.lon }, g = ++gen, old = cand, first = !mid;
    var c = mem().filter(function (c) { return dist(c.p, here) < 200; })[0];
    if (c) { cand = c.f; mid = c.p; done = true; busy = false; msg.textContent = ''; near(); paint(first);
      monde(here).then(function (w) { if (!w || g !== gen) return; ['resto', 'cafe'].forEach(function (k) { w[k].forEach(function (p) { if (dist(here, p) < 20000) add(k, p); }); }); near(); if (open) paint(false); }); return; }
    if (first) { msg.textContent = t.wait; rue.classList.add('cherche'); show(); }
    var miss = C.slice(), fail = false, n = {}; cand = n;
    var upd = function () { if (g !== gen) return; near(); if (Object.keys(n).length) { msg.textContent = ''; rue.classList.remove('cherche'); } if (open) paint(first); };
    if (!first) Object.keys(old).forEach(function (k) { n[k] = old[k].slice(); });
    // la liste embarquée remplit la rue tout de suite ; la recherche de Farhoum complète ensuite
    var spare = function () { return list().then(function (o) { if (g !== gen) return; Object.keys(o).forEach(function (k) { if (I[k]) o[k].forEach(function (p) { if (Math.abs(p.lat - here.lat) < .9 && dist(here, p) < 100000) add(k, p); }); }); upd(); }); };
    spare();
    // 1) les applications de Kieda  2) OpenStreetMap, à 1,5 puis 5 puis 18 km : comme dans Farhoum, mais en même temps
    var apps = Promise.all(C.filter(function (s) { return s.app; }).map(function (s) { return app(s.app).then(function (r) { if (!r || g !== gen) return;
      (Array.isArray(r.pois) && r.pois.length ? r.pois : [r]).forEach(function (q) { add(s.k, { lat: +q.lat, lon: +q.lng, n: q.name }); }); upd(); }, function () {}); }));
    for (var R of [1500, 5000, 18000]) { if (!miss.length) break;
      try { var els = await osm('[out:json][timeout:25];(' + miss.map(function (s) { return 'node["' + s.tag[0] + '"="' + s.tag[1] + '"]' + (s.k === 'mosquee' ? '["religion"="muslim"]' : '') + '(around:' + R + ',' + here.lat + ',' + here.lon + ');'; }).join('') + ');out body;'); } catch (e) { fail = true; break; }
      var got = {}; els.forEach(function (e) { var t = e.tags || {}; miss.forEach(function (s) { if (t[s.tag[0]] === s.tag[1]) { got[s.k] = 1; add(s.k, { lat: e.lat, lon: e.lon, n: (L === 'ar' ? t['name:ar'] : t['name:fr']) || t.name, tel: t.phone || t['contact:phone'] || t['contact:mobile'] }); } }); });
      miss = miss.filter(function (s) { return !got[s.k]; }); upd(); if (miss.length && R < 18000) await new Promise(function (r) { setTimeout(r, 1500); }); }
    await spare();
    busy = false; rue.classList.remove('cherche'); mid = here; done = true;
    var any = Object.keys(n).length; msg.textContent = any ? '' : t.net; again.hidden = !!any; if (any && !fail) keep(here, n); if (!any) mid = null; near(); if (open) paint(first);
    apps.then(function () { if (any && !fail && g === gen) keep(here, n); });
  }
  var lst = null;
  function list() { var p = pos; return Promise.all([base(), monde(p)]).then(function (r) { if (!r[1]) return r[0]; var o = {}; Object.keys(r[0]).forEach(function (k) { o[k] = r[0][k]; }); ['resto', 'cafe'].forEach(function (k) { o[k] = (o[k] || []).concat(r[1][k]); }); return o; }); }
  function base() { return lst || (lst = fetch('lieux-tunisie.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    var o = {}; Object.keys(j.f).forEach(function (k) { var a = 0, b = 0; o[k] = j.f[k].map(function (r) { a += r[0]; b += r[1]; return { lat: a / 1e5, lon: b / 1e5, n: (L === 'ar' && r[3]) || r[2] || r[3] || '', tel: r[4] || '', x: r[5] || 0, m: r[6] || '', f: r[7] || '' }; }); });
    NJ.forEach(function (r) { var q = { lat: r[2], lon: r[3] }, old = (o.resto || []).filter(function (p) { return !p.m && dist(p, q) < 250 && p.n.toLowerCase().indexOf(r[1].toLowerCase().split(' ')[0]) >= 0; })[0], m = r[0] + '@njiblek';
      if (old) old.m = m; else (o.resto = o.resto || []).push({ lat: r[2], lon: r[3], n: r[1], tel: '', x: 0, m: m, f: '' }); });
    return o; }).catch(function () { lst = null; return {}; })); }
  var fixe = null;
  function moved(p) { if (!open) return; pos = fixe || { lat: p.coords.latitude, lon: p.coords.longitude }; check(); planMaj(); }
  function check() {
    if (!open || !pos) return; ouvLoad();
    if (!mid || dist(mid, pos) > 400) { if (!busy && (!at || Date.now() - at > (mid ? 45000 : 8000))) search(); }
    if (Object.keys(cand).length && (!drawn || dist(drawn, pos) > 15)) { drawn = pos; near(); paint(false); }
  }
  function start() { if (watch !== null) return; if (fixe) { pos = fixe; watch = 0; check(); return; } if (!navigator.geolocation) { msg.textContent = t.gps; return; }
    if (!mid) msg.textContent = t.wait;
    watch = navigator.geolocation.watchPosition(moved, function (e) { if (!pos) { msg.textContent = t.gps; if (e.code === 1) stop(); } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 25000 }); }
  function stop() { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; }
  function pick(k) { sel = k; choisi = null; rue.classList.remove('neuf'); rue.querySelectorAll('.b').forEach(function (g) { g.classList.toggle('on', g.dataset.k === k); }); show(); if (watch === null) start(); else if (!mid && pos && !busy) search(); }
  rue.addEventListener('click', function (e) { if (dragged) { dragged = false; return; } halt(); var g = e.target.closest('.b'), k = g && g.dataset.k;
    if (!k) { var T = tour(), x = (rue.scrollLeft + e.clientX - rue.getBoundingClientRect().left) % T; k = (order[Math.floor(x / T * order.length)] || {}).k; }   // touché sur une des rues voisines
    if (k) { pick(k); center(k, true); } });
  rue.addEventListener('keydown', function (e) { var g = e.target.closest('.b'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.k); center(g.dataset.k, true); } });
  again.onclick = function () { again.hidden = true; if (pos) search(); else start(); };
  setInterval(check, 5000);
  // crédit des données, demandé par leur licence : rangé derrière le petit ⓘ
  box.querySelector('.sv-i').onclick = function () { sel = ''; rue.querySelectorAll('.on').forEach(function (g) { g.classList.remove('on'); }); info.hidden = false; info.innerHTML = '<small>© OpenStreetMap (ODbL) · Overture Maps (CDLA-Permissive-2.0)</small>'; };
  function view(v) { if (v === open) return; open = v; if (!v) { stop(); halt(); return; } if (!rue.firstChild) draw(); if (!rue.scrollLeft) rue.scrollLeft = tour(); at = 0; pos = null; start(); }
  document.addEventListener('visibilitychange', function () { if (!open) return; if (document.hidden) stop(); else start(); });
  // le bouton amène directement à la rue ; les horaires de prière restent au-dessus
  var cats = document.getElementById('cats'); if (cats) cats.addEventListener('click', function (e) { if (e.target.closest('[data-c="serv"]')) setTimeout(function () { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); });
  /* ----- pour « 🗓️ Ma journée » : elle se sert de cette rubrique (mêmes lieux, menus, photos de rue, chemins) au lieu de chercher de son côté ----- */
  async function around(lat, lon, R) {   // → { cafe: [lieux du plus proche au plus loin], resto: […], … } autour d'un point
    var here = { lat: lat, lon: lon }, o = {}, vu = {};
    function put(k, p) { var d = dist(here, p); if (d > R) return; var nom = p.n; if (!nom) { if (R < 1e6) return; nom = k === 'mosquee' ? 'مسجد' : ((C.filter(function (s) { return s.k === k; })[0] || {}).n || k) + ' ' + ({ fr: '(sans nom)', ar: '(بلا اسم)', en: '(no name)', zh: '（无名称）' }[L] || ''); p = { lat: p.lat, lon: p.lon, n: nom, tel: p.tel, m: p.m, x: 9 }; } var id = k + p.n.toLowerCase(), old = p.x === 9 ? null : vu[id]; if (old && dist(old, p) < 150) { old.m = old.m || p.m; old.tel = old.tel || p.tel; return; }
      p = vu[id] = { n: p.n, lat: +p.lat, lon: +p.lon, tel: p.tel || '', m: p.m || '', x: p.x || 0, d: d }; (o[k] = o[k] || []).push(p); }
    var l = await base(), c = mem().filter(function (c) { return dist(c.p, here) < 400; })[0];
    if (c) Object.keys(c.f).forEach(function (k) { c.f[k].forEach(function (p) { put(k, p); }); });
    Object.keys(l).forEach(function (k) { if (I[k]) l[k].forEach(function (p) { if (Math.abs(p.lat - lat) < R / 1.1e5) put(k, p); }); });
    // hors de Tunisie, ou liste trop courte ici : même recherche OpenStreetMap que la rue
    var want = ['cafe', 'resto', 'marche', 'mosquee'].filter(function (k) { return (o[k] || []).length < 3; });
    if (want.length && !c) { var els = await osm('[out:json][timeout:25];(' + C.filter(function (s) { return want.indexOf(s.k) >= 0; }).map(function (s) { return 'node["' + s.tag[0] + '"="' + s.tag[1] + '"]' + (s.k === 'mosquee' ? '["religion"="muslim"]' : '') + '(around:' + R + ',' + lat + ',' + lon + ');'; }).join('') + ');out body;').catch(function () { return null; });
      if (!els && !Object.keys(o).length) throw new Error('net');
      (els || []).forEach(function (e) { var g = e.tags || {}; C.forEach(function (s) { if (want.indexOf(s.k) >= 0 && g[s.tag[0]] === s.tag[1]) put(s.k, { lat: e.lat, lon: e.lon, n: String((L === 'ar' ? g['name:ar'] : g['name:fr']) || g.name || '').slice(0, 80), tel: g.phone || g['contact:phone'] || '' }); }); }); }
    Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.d + (a.x > 1 ? 1 : a.x) * 300 - b.d - (b.x > 1 ? 1 : b.x) * 300; }); });
    return o;
  }
  async function way(a, b, car, line) {   // le vrai chemin, comme dans le petit cadran → { d: mètres, t: secondes, l: tracé [[lat, lon], …] si demandé }
    var r = await fetch('https://routing.openstreetmap.de/' + (car ? 'routed-car/route/v1/driving/' : 'routed-foot/route/v1/foot/') + a.lon.toFixed(5) + ',' + a.lat.toFixed(5) + ';' + b.lon.toFixed(5) + ',' + b.lat.toFixed(5) + (line ? '?overview=full&geometries=geojson' : '?overview=false'), { signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
    if (!r.ok) throw new Error(r.status); r = (await r.json()).routes[0]; return { d: r.distance, t: r.duration, l: line && r.geometry ? r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }) : null };
  }
  async function dishes(ref) {   // les plats et les prix d'un menu
    if (read[ref] && read[ref].length) return read[ref]; var a = ref.split('@'), r = await fetch(MENUS + '/menu?slug=' + encodeURIComponent(a[0]) + '&ville=' + encodeURIComponent(a[1]), { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
    return read[ref] = r.ok ? (await r.json()).plats || [] : [];
  }
  function street(f, k, from) { var s = C.filter(function (c) { return c.k === k; })[0]; if (!pos && from) pos = { lat: from.lat, lon: from.lon }; return vue(f).then(function (v) { if (v) rueVoir(f.n, v, f, s); return !!v; }); }
  function goto(k) { var b = document.querySelector('#cats [data-c="serv"]'); if (b) b.click(); setTimeout(function () { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); pick(k); center(k, true); }, 150); }
  window.AlamiServices = { show: view, around: around, way: way, dishes: dishes, menu: carte, street: street, open: goto, osm: osm,
    kinds: function () { return C.map(function (s) { return { k: s.k, n: s.n, col: s.col, i: I[s.k] }; }); } };
  view(!box.hidden);
  try { var u = new URLSearchParams(location.search), la = parseFloat(u.get('la')), lo = parseFloat(u.get('lo')); if (u.get('repas') && Math.abs(la) <= 90 && Math.abs(lo) <= 180) { fixe = { lat: la, lon: lo }; setTimeout(function () { if (watch !== null) stop(); pos = null; goto(u.get('repas') === 'cafe' ? 'cafe' : 'resto'); }, 600); } } catch (e) {}
})();
