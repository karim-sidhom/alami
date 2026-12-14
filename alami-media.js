/* Alami — rubriques « Radio » et « Télé ».
   Radio : reprise de la rubrique radio de Qitari (قِطَاري) :
     • « إذاعتي » : le poste rétro doré qui joue la playlist de Qitari, sans quitter la page ;
     • « إذاعات العالم » : toutes les radios du monde via Radio-Browser (service public gratuit, sans clé),
       Tunisie en tête, choix du pays, recherche — mêmes règles que dans Qitari.
   Télé : les principales chaînes d'info et de culture dans la langue du visiteur,
     avec le direct dans la page (YouTube) quand la chaîne en diffuse un, et le lien vers son site officiel. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LANG = (window.AalamiLang && AalamiLang.info && AalamiLang.info.c) || 'fr';
  var built = {};

  /* ---------------- RADIO (Qitari) ---------------- */
  var RADIO_TRACKS = [
    { name: 'سألتُ الريح', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D8%A3%D9%84%D8%AA%D9%8F%20%D8%A7%D9%84%D8%B1%D9%8A%D8%AD%20(1).mp3' },
    { name: 'سألتُ الريح (أصلي)', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D8%A3%D9%84%D8%AA%D9%8F%20%D8%A7%D9%84%D8%B1%D9%8A%D8%AD.mp3' },
    { name: 'سألتُ الريح III', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D8%A3%D9%84%D8%AA%D9%8F%20%D8%A7%D9%84%D8%B1%D9%8A%D8%AD%20(3).mp3' },
    { name: 'سُلَّم العز', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D9%8F%D9%84%D9%8E%D9%85%D9%85%20%D8%A7%D9%84%D8%B9%D8%B2%20(2).mp3' },
    { name: 'سُلَّم العز II', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D9%8F%D9%84%D9%8E%D9%85%D9%85%20%D8%A7%D9%84%D8%B9%D8%B2%20(3).mp3' },
    { name: 'سُلَّم العز (أصلي)', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/%D8%B3%D9%8F%D9%84%D9%8E%D9%85%D9%85%20%D8%A7%D9%84%D8%B9%D8%B2.mp3' },
    { name: 'Quarter In The Dryer — Remix', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/Quarter%20In%20The%20Dryer%20(Remix)%20(2).mp3' },
    { name: 'Quarter In The Dryer — Remix II', url: 'https://raw.githubusercontent.com/karim-sidhom/kieda/main/Quarter%20In%20The%20Dryer%20(Remix)%20(3).mp3' }
  ];

  function buildRadio(root) {
    root.innerHTML =
      '<div class="qradio">' +
      '<div class="qr-card">' +
      '  <h3>📻 إذاعتي</h3>' +
      '  <div class="vintage-radio-wrap" id="vintageRadioWrap" role="button" tabindex="0" aria-label="إذاعتي">' +
      '    <div class="vintage-radio-body">' +
      '      <div class="vintage-radio-sphere">' + new Array(13).join('<span></span>') + '</div>' +
      '      <div class="vintage-radio-controls">' +
      '        <div class="vintage-radio-dial" data-notr><div class="vintage-radio-needle"></div>' +
      '          <span class="radio-freq">88</span><span class="radio-freq">92</span><span class="radio-freq">96</span><span class="radio-freq">100</span><span class="radio-freq">104</span><span class="radio-freq">108</span></div>' +
      '        <div class="vintage-radio-knobs"><span class="belle-epoque-btn"></span><span class="inox-knob"></span><span class="inox-knob"></span><span class="inox-knob"></span></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="vintage-radio-caption" id="vintageRadioCaption">اضغط للتشغيل 🔊 / اضغط مجدداً للإيقاف — بدون مغادرة الصفحة</div>' +
      '</div>' +
      '<div class="qr-card world-radio-panel">' +
      '  <div class="world-radio-head"><h3>🌍 إذاعات العالم</h3></div>' +
      '  <div class="world-radio-body">' +
      '    <div class="world-radio-tn-chip" id="wrTunisiaChip">🇹🇳 إذاعات تونس</div>' +
      '    <div class="world-radio-row"><select id="wrCountrySelect"><option value="">— اختر دولة —</option></select>' +
      '      <input type="text" id="wrSearchInput" placeholder="ابحث عن إذاعة..."></div>' +
      '    <div id="wrStatus" class="world-radio-status">اضغط "إذاعات تونس" أو اختر دولة للبدء</div>' +
      '    <div class="world-radio-list" id="wrList"></div>' +
      '  </div>' +
      '  <div class="world-radio-player" id="wrPlayerBar" style="display:none"><button type="button" id="wrPlayerToggle">⏸️</button><div class="wr-now" id="wrNowPlaying">--</div></div>' +
      '</div>' +
      '</div>';

    /* ── إذاعتي ── */
    var w = $('vintageRadioWrap'), caption = $('vintageRadioCaption'), audio = $('qitariRadioAudio');
    var isOn = false, curIdx = -1, defaultCaption = caption.textContent;
    function loadAndPlay(idx) {
      curIdx = idx; var t = RADIO_TRACKS[idx];
      audio.src = t.url; audio.load();
      var p = audio.play();
      if (p && p.then) p.then(function () { caption.textContent = '📻 ' + t.name; })
        .catch(function () { isOn = false; w.classList.remove('radio-on'); caption.textContent = defaultCaption; });
    }
    function nextTrack() { loadAndPlay((curIdx + 1) % RADIO_TRACKS.length); }
    audio.addEventListener('ended', nextTrack);
    audio.addEventListener('error', function () { if (isOn) nextTrack(); });
    function fireUp() {
      if (!isOn) {
        isOn = true; w.classList.add('radio-on');
        api.pauseAll('mine');
        if (curIdx === -1) loadAndPlay(Math.floor(Math.random() * RADIO_TRACKS.length));
        else { var p = audio.play(); if (p && p.then) p.then(function () { caption.textContent = '📻 ' + RADIO_TRACKS[curIdx].name; }); }
      } else { audio.pause(); w.classList.remove('radio-on'); caption.textContent = defaultCaption; isOn = false; }
    }
    w.addEventListener('click', fireUp);
    w.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fireUp(); } });
    stoppers.mine = function () { if (isOn) { audio.pause(); w.classList.remove('radio-on'); caption.textContent = defaultCaption; isOn = false; } };

    /* ── إذاعات العالم (Radio-Browser) ── */
    var tnChip = $('wrTunisiaChip'), countrySelect = $('wrCountrySelect'), searchInput = $('wrSearchInput');
    var statusEl = $('wrStatus'), listEl = $('wrList'), playerBar = $('wrPlayerBar'), playerToggle = $('wrPlayerToggle');
    var nowPlayingEl = $('wrNowPlaying'), wAudio = $('worldRadioAudio');
    var API_HOSTS = ['https://de1.api.radio-browser.info', 'https://de2.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info'];
    var activeHost = null, currentStations = [], currentPlayingIdx = -1, isPlaying = false, countriesLoaded = false;
    function apiFetch(path) {
      var hosts = activeHost ? [activeHost].concat(API_HOSTS.filter(function (h) { return h !== activeHost; })) : API_HOSTS, i = 0;
      function tryHost() {
        if (i >= hosts.length) return Promise.reject(new Error('all hosts failed'));
        var host = hosts[i++];
        return fetch(host + path).then(function (r) { if (!r.ok) throw new Error('bad status'); activeHost = host; return r.json(); })
          .catch(function () { return tryHost(); });
      }
      return tryHost();
    }
    function setStatus(txt) { statusEl.textContent = txt; }
    function safe(u) { return /^https?:\/\//.test(u || '') ? u : ''; }
    /* radios déjà essayées sur ce téléphone : celles qui marchent montent, celles qui ne marchent pas descendent */
    var RK = 'alami-radio-ok', RB = 'alami-radio-bad', rOk = {}, rBad = {};
    try { rOk = JSON.parse(localStorage.getItem(RK) || '{}') || {}; rBad = JSON.parse(localStorage.getItem(RB) || '{}') || {}; } catch (e) {}
    function keyOf(st) { return st.url_resolved || st.url || ''; }
    function remember(st, good) {
      var k = keyOf(st); if (!k) return;
      if (good) { rOk[k] = Date.now(); delete rBad[k]; } else { rBad[k] = Date.now(); delete rOk[k]; }
      try { localStorage.setItem(RK, JSON.stringify(rOk)); localStorage.setItem(RB, JSON.stringify(rBad)); } catch (e) {}
    }
    function isBad(st) { var t = rBad[keyOf(st)]; return !!t && Date.now() - t < 7 * 864e5; }   // on réessaie au bout de 7 jours
    function rank(st) { return isBad(st) ? 3 : rOk[keyOf(st)] ? 0 : /^https:/i.test(keyOf(st)) ? 1 : 2; }
    function sortStations(list) {
      return list.map(function (s, i) { return { s: s, i: i }; })
        .sort(function (a, b) { return rank(a.s) - rank(b.s) || a.i - b.i; }).map(function (x) { return x.s; });
    }
    function renderStations(stations) {
      currentStations = stations; listEl.innerHTML = '';
      if (!stations.length) { setStatus('لا توجد نتائج'); return; }
      var bad = stations.filter(isBad).length;
      setStatus(stations.length + ' إذاعة' + (bad ? ' · ' + bad + ' ❌ لا تعمل (في الأسفل)' : ''));
      stations.forEach(function (st, idx) {
        var item = document.createElement('div'), b = isBad(st);
        item.className = 'world-radio-item' + (idx === currentPlayingIdx ? ' playing' : '');
        if (b) item.style.opacity = '.45';
        var fav = safe(st.favicon);
        item.innerHTML = (fav ? '<img class="wr-fav" src="' + esc(fav) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<div class="wr-fav"></div>') +
          '<div class="wr-info"><div class="wr-name" data-notr>' + esc(st.name || '—') + '</div>' +
          '<div class="wr-meta">' + esc((st.countryFlag || '') + (st.country ? ' ' + st.country : '') + (st.bitrate ? ' · ' + st.bitrate + 'kbps' : '')) + (b ? ' · ❌ لا تعمل' : rOk[keyOf(st)] ? ' · ✅' : '') + '</div></div>' +
          '<div class="wr-play">' + (idx === currentPlayingIdx && isPlaying ? '🔊' : b ? '❌' : '▶️') + '</div>';
        item.addEventListener('click', function () { playStation(idx); });
        listEl.appendChild(item);
      });
    }
    var wTry = null, wTryIdx = 0;
    function secureUrls(u) {
      if (/^https:/i.test(u)) return [u];
      var m = /^http:\/\/([^\/:]+)(:\d+)?(\/.*)?$/i.exec(u); if (!m) return [u];
      var host = m[1], port = m[2] || '', path = m[3] || '/', out = [];
      if (/tanitweb\.com$/i.test(host) && host.indexOf('rtstream') === 0) out.push('https://radio.radiotunisienne.tn' + path);
      if (/mosaiquefm\.net$/i.test(host)) out.push('https://radio.mosaiquefm.net' + path);
      out.push('https://' + host + path, 'https://' + host + port + path);
      return out.filter(function (v, i) { return out.indexOf(v) === i; });
    }
    /* HLS (.m3u8) : lu nativement sur iPhone ; ailleurs avec hls.js, chargé seulement quand il faut */
    var hlsLib = null, hls = null, waitT = null, curSt = null;
    function loadHls() {
      if (window.Hls) return Promise.resolve(window.Hls);
      return hlsLib || (hlsLib = new Promise(function (res, rej) {
        var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
        sc.onload = function () { window.Hls ? res(window.Hls) : rej(new Error('hls')); }; sc.onerror = rej; document.head.appendChild(sc);
      }));
    }
    function isHls(u, st) { return /\.m3u8(\?|$)/i.test(u) || (st && st.hls); }
    function killHls() { if (hls) { try { hls.destroy(); } catch (e) {} hls = null; } }
    /* on essaie toutes les adresses EN MÊME TEMPS : la première qui donne du son gagne ;
       si aucune ne répond en 6 secondes → « pas disponible » tout de suite */
    var probes = [], race = 0;
    function stopProbes() { probes.forEach(function (a) { try { a.removeAttribute('src'); a.load(); } catch (e) {} }); probes = []; }
    function start(urls) {
      var my = ++race, done = false;
      killHls(); stopProbes(); clearTimeout(waitT);
      function direct(u) {   // une seule adresse (le cas le plus courant) : lecture directe, erreur = réponse immédiate
        if (isHls(u, curSt) && !wAudio.canPlayType('application/vnd.apple.mpegurl')) { playHls(u, my); return; }
        // 8 s sans réponse → pas disponible ; si la radio a commencé à répondre, on lui laisse 7 s de plus
        waitT = setTimeout(function () { if (my !== race || wAudio.currentTime >= 0.2) return; if (wAudio.readyState >= 1 || wAudio.buffered.length) waitT = setTimeout(function () { if (my === race && wAudio.currentTime < 0.2) fail(my); }, 7000); else fail(my); }, 8000);
        wAudio.src = u; var p = wAudio.play(); if (p && p.catch) p.catch(function (e) { if (my === race && (!e || e.name !== 'AbortError')) fail(my); });
      }
      if (urls.length === 1) { direct(urls[0]); return; }
      // plusieurs adresses possibles : toutes essayées en même temps (son coupé), la première qui joue gagne
      var left = urls.length;
      function win(u) { if (done || my !== race) return; done = true; clearTimeout(waitT); stopProbes(); direct(u); }
      function lose() { if (!done && my === race && --left <= 0) { done = true; clearTimeout(waitT); fail(my); } }
      waitT = setTimeout(function () {
        if (done || my !== race) return;
        if (probes.some(function (a) { return a.readyState >= 1 || a.buffered.length; })) { waitT = setTimeout(function () { if (!done && my === race) { done = true; stopProbes(); fail(my); } }, 7000); return; }
        done = true; stopProbes(); fail(my);
      }, 8000);
      urls.forEach(function (u) {
        if (isHls(u, curSt)) { win(u); return; }
        var a = new Audio(); a.muted = true; a.preload = 'auto'; probes.push(a);
        a.addEventListener('playing', function () { win(u); }, { once: true });
        a.addEventListener('error', lose, { once: true });
        a.src = u; var q = a.play(); if (q && q.catch) q.catch(function (e) { if (!e || e.name !== 'AbortError') lose(); });
      });
    }
    function playHls(u, my) {
      clearTimeout(waitT); waitT = setTimeout(function () { if (my === race && wAudio.currentTime < 0.2) fail(my); }, 8000);
      loadHls().then(function (H) {
        if (my !== race) return; if (!H.isSupported()) { fail(my); return; }
        hls = new H({ lowLatencyMode: false }); hls.loadSource(u); hls.attachMedia(wAudio);
        hls.on(H.Events.MANIFEST_PARSED, function () { var q = wAudio.play(); if (q && q.catch) q.catch(function () {}); });
        hls.on(H.Events.ERROR, function (e, d) { if (d && d.fatal && my === race) fail(my); });
      }).catch(function () { if (my === race) fail(my); });
    }
    function fail(my) {
      if (my !== undefined && my !== race) return;
      clearTimeout(waitT); stopProbes(); killHls(); isPlaying = false; playerToggle.textContent = '▶️';
      nowPlayingEl.textContent = '❌ ' + (curSt && curSt.name ? curSt.name + ' : ' : '') + 'غير متاحة، جرّب إذاعة أخرى';
      if (curSt) { remember(curSt, false); renderStations(currentStations); }
    }
    function playStation(idx) {
      var st = currentStations[idx]; if (!st) return;
      var url = st.url_resolved || st.url; if (!url) return;
      api.pauseAll('world'); try { wAudio.pause(); } catch (e) {}
      // site en https : un son en http:// est bloqué par le navigateur ; on essaie les adresses sécurisées
      curSt = st; currentPlayingIdx = idx; isPlaying = true;
      playerBar.style.display = 'flex'; playerToggle.textContent = '⏸️'; nowPlayingEl.textContent = '⏳ ' + (st.name || '');
      start(secureUrls(url));
      renderStations(currentStations);
    }
    wAudio.addEventListener('playing', function () {
      clearTimeout(waitT);
      if (curSt) { nowPlayingEl.textContent = '📻 ' + (curSt.name || ''); if (!rOk[keyOf(curSt)]) { remember(curSt, true); } }
    });
    playerToggle.addEventListener('click', function () {
      if (isPlaying) { wAudio.pause(); isPlaying = false; playerToggle.textContent = '▶️'; }
      else { api.pauseAll('world'); var p = wAudio.play(); isPlaying = true; playerToggle.textContent = '⏸️'; if (p && p.catch) p.catch(function () {}); }
    });
    wAudio.addEventListener('error', function () { if (isPlaying && !hls && wAudio.getAttribute('src')) fail(); });
    stoppers.world = function () { race++; clearTimeout(waitT); stopProbes(); killHls(); if (isPlaying) { wAudio.pause(); isPlaying = false; playerToggle.textContent = '▶️'; } };
    function codeToFlag(cc) { if (!cc || cc.length !== 2) return ''; var A = 0x1F1E6; cc = cc.toUpperCase(); return String.fromCodePoint(A + cc.charCodeAt(0) - 65) + String.fromCodePoint(A + cc.charCodeAt(1) - 65); }
    function mapStation(s) { return { name: s.name, url: s.url, url_resolved: s.url_resolved, favicon: s.favicon, country: s.country, countrycode: s.countrycode, bitrate: s.bitrate, hls: s.hls === 1, countryFlag: s.countrycode ? codeToFlag(s.countrycode) : '' }; }
    // règle reprise de Qitari : Israël exclu des pays et des radios
    function excludeIsrael(st) { return (st || []).filter(function (s) { return s.countrycode !== 'IL' && s.country !== 'Israel'; }); }
    function loadTunisia() {
      setStatus('جاري تحميل إذاعات تونس...'); listEl.innerHTML = '';
      apiFetch('/json/stations/bycountrycodeexact/TN?hidebroken=true&order=clickcount&reverse=true&limit=150')
        .then(function (d) { var s = (d || []).map(mapStation); if (!s.length) { setStatus('لم يتم العثور على إذاعات تونسية حالياً'); return; } currentPlayingIdx = -1; renderStations(sortStations(s)); })
        .catch(function () { setStatus('تعذّر الاتصال بخدمة الإذاعات، تحقق من الإنترنت'); });
    }
    function loadCountries() {
      if (countriesLoaded) return;
      apiFetch('/json/countries').then(function (data) {
        countriesLoaded = true;
        var list = (data || []).filter(function (c) { return c.stationcount > 0 && c.name !== 'Israel'; }).sort(function (a, b) { return b.stationcount - a.stationcount; });
        var tn = list.find(function (c) { return c.name === 'Tunisia'; }), rest = list.filter(function (c) { return c.name !== 'Tunisia'; });
        (tn ? [tn].concat(rest) : list).forEach(function (c) {
          var o = document.createElement('option'); o.value = c.name;
          o.textContent = (c.name === 'Tunisia' ? '🇹🇳 ' : '') + c.name + ' (' + c.stationcount + ')';
          countrySelect.appendChild(o);
        });
      }).catch(function () {});
    }
    function loadByCountry(name) {
      setStatus('جاري تحميل إذاعات ' + name + '...'); listEl.innerHTML = '';
      apiFetch('/json/stations/bycountry/' + encodeURIComponent(name) + '?hidebroken=true&order=clickcount&reverse=true&limit=200')
        .then(function (d) { var s = excludeIsrael((d || []).map(mapStation)); if (!s.length) { setStatus('لا توجد إذاعات لهذه الدولة'); return; } currentPlayingIdx = -1; renderStations(sortStations(s)); })
        .catch(function () { setStatus('تعذّر الاتصال بخدمة الإذاعات'); });
    }
    function searchStations(term) {
      if (!term) { renderStations(currentStations); return; }
      setStatus('جاري البحث...');
      apiFetch('/json/stations/search?name=' + encodeURIComponent(term) + '&hidebroken=true&order=clickcount&reverse=true&limit=100')
        .then(function (d) { currentPlayingIdx = -1; renderStations(sortStations(excludeIsrael((d || []).map(mapStation)))); })
        .catch(function () { setStatus('تعذّر البحث'); });
    }
    var deb = null;
    searchInput.addEventListener('input', function () { clearTimeout(deb); var v = searchInput.value.trim(); deb = setTimeout(function () { searchStations(v); }, 450); });
    tnChip.addEventListener('click', function () { searchInput.value = ''; countrySelect.value = ''; loadTunisia(); });
    countrySelect.addEventListener('change', function () { if (countrySelect.value) { searchInput.value = ''; loadByCountry(countrySelect.value); } });
    loadCountries(); loadTunisia();
  }

  /* ---------------- TÉLÉ : mur d'écrans ---------------- */
  // live = identifiant du direct YouTube (vérifié le 12/12/2026) ; yt = chaîne (secours si le direct change d'identifiant)
  // vod = chaîne sans direct : on joue ses dernières vidéos ; site = site officiel
  var TV = {
    ar: [
      ['أخبار', [
        { n: 'الجزيرة', live: 'FelGGahCbS8', yt: 'UCfiwzLy-8yKzIbsmZTzxDgw', site: 'https://www.aljazeera.net/live', c: '#c8932c' },
        { n: 'العربية', live: 'n7eQejkXbnM', yt: 'UCahpxixMCwoANAftn6IxkTg', site: 'https://www.alarabiya.net/live-stream', c: '#1864ab' },
        { n: 'الحدث', live: 'au8t81S0tag', site: 'https://www.alhadath.net/', c: '#c92a2a' },
        { n: 'سكاي نيوز عربية', live: 'ppgTP8xQQsM', yt: 'UCIJXOvggjKtCagMfxvcCzAA', site: 'https://www.skynewsarabia.com/live', c: '#0b7285' },
        { n: 'فرانس 24 عربي', live: '93g513Uth98', yt: 'UCdTyuXgmJkG_O8_75eqej-w', site: 'https://www.france24.com/ar/', c: '#1c7ed6' },
        { n: 'DW عربية', live: 'AGkp2AL8e7o', yt: 'UC30ditU5JI16o5NbFsHde_Q', site: 'https://www.dw.com/ar/', c: '#0c8599' },
        { n: 'BBC عربي', live: 'O1pGmVtj2Y8', yt: 'UCelk6aHijZq-GJBBB9YpReA', site: 'https://www.bbc.com/arabic', c: '#b80000' },
        { n: 'TRT عربي', live: 'b-fcHOnDXDc', yt: 'UC5GvVahlgulCyo4cshSmbcg', site: 'https://www.trtarabi.com/', c: '#e03131' }]],
      ['ثقافة ووثائقيات', [
        { n: 'الجزيرة الوثائقية', vod: 'UC0LSnqrwqtMwl2YwfUpO66g', site: 'https://doc.aljazeera.net/', c: '#c8932c' },
        { n: 'DW وثائقية', vod: 'UCET6sWl4Xcu-U8Ka9PJPrwA', site: 'https://www.dw.com/ar/', c: '#0c8599' }]],
      ['تونس', [
        { n: 'الوطنية الأولى', site: 'https://www.watania1.tn/', c: '#c92a2a' },
        { n: 'الوطنية الثانية', site: 'https://www.watania2.tn/', c: '#e8590c' }]],
      ['غولف', [
        { n: 'Golf Channel', vod: 'UC5igJFdBQVqg7hXFI7075OQ', site: 'https://www.golfchannel.com/', c: '#1864ab' },
        { n: 'PGA TOUR', vod: 'UCKwGZZMrhNYKzucCtTPY2Nw', site: 'https://www.pgatour.com/video', c: '#0b2d6b' },
        { n: 'DP World Tour', vod: 'UCvZwbZt6YZQ4wj_7qyjPDZw', site: 'https://www.europeantour.com/dpworld-tour/', c: '#212529' },
        { n: 'LPGA', vod: 'UCWZbPo5_riXyCFDyaMl2yRA', site: 'https://www.lpga.com/', c: '#c2255c' },
        { n: 'Golf Digest', vod: 'UCkMOtD7MMYs1H55XH6CkWEw', site: 'https://www.golfdigest.com/', c: '#c92a2a' },
        { n: 'The Masters', vod: 'UCSZxaHGo1OEs06vQumIooug', site: 'https://www.masters.com/', c: '#006747' },
        { n: 'Ryder Cup', vod: 'UCFiswEI_awoQBRQ1JK6v0cA', site: 'https://www.rydercup.com/', c: '#0b2d6b' }]],
      ['قوارب وبحر', [
        { n: 'SailGP', vod: 'UC8Z3si9YuOzrJN-4dVpW5Jw', site: 'https://sailgp.com/', c: '#212529' },
        { n: "America's Cup", vod: 'UCo15ZYO_XDRU9LI30OPtxAg', site: 'https://www.americascup.com/', c: '#0b2d6b' },
        { n: 'Vendée Globe', vod: 'UC0pdv_hgDx7oTT3kJAMnd5A', site: 'https://www.vendeeglobe.org/', c: '#e03131' },
        { n: 'The Ocean Race', vod: 'UCd-kj8ShMRRDKrONtkjVRgg', site: 'https://www.theoceanrace.com/', c: '#0b7285' },
        { n: 'World Sailing TV', vod: 'UCihBCFVwHKZT_jHc3Y3j8YA', site: 'https://www.sailing.org/', c: '#1864ab' },
        { n: 'Golden Globe Race', vod: 'UCHAanPHup_V8JHJLSwQbKmQ', site: 'https://goldengloberace.com/', c: '#c8932c' },
        { n: 'Yachting World', vod: 'UCwGLc9zirMhigiLCeIwWuqQ', site: 'https://www.yachtingworld.com/', c: '#1c3d6e' },
        { n: 'Yachting Monthly', vod: 'UCaO9orJHxkML8rpcKkILPIw', site: 'https://www.yachtingmonthly.com/', c: '#1971c2' }]],
      ['تاريخ', [
        { n: 'الجزيرة الوثائقية', vod: 'UC0LSnqrwqtMwl2YwfUpO66g', site: 'https://doc.aljazeera.net/', c: '#c8932c' },
        { n: 'الدحيح', vod: 'UCqW7G8SmyeEeQYzLOk5tdSg', site: 'https://www.youtube.com/channel/UCqW7G8SmyeEeQYzLOk5tdSg', c: '#5f3dc4' },
        { n: 'DW وثائقية', vod: 'UCET6sWl4Xcu-U8Ka9PJPrwA', site: 'https://www.dw.com/ar/', c: '#0c8599' }]]
    ],
    fr: [
      ['Info', [
        { n: 'France 24', live: 'a47ckXKZjxI', yt: 'UCCCPCZNChQdGa9EkATeye4g', site: 'https://www.france24.com/fr/direct', c: '#1c7ed6' },
        { n: 'franceinfo', live: 'NG7ZX42nZKc', yt: 'UCO6K_kkdP-lnSCiO3tPx7WA', site: 'https://www.francetvinfo.fr/en-direct/tv.html', c: '#e8590c' },
        { n: 'euronews', live: 'NiRIbKwAejk', yt: 'UCW2QcKZiU8aUGg4yxCIditg', site: 'https://fr.euronews.com/live', c: '#1971c2' },
        { n: 'BFM2', live: 'C15czQgHSrE', site: 'https://www.bfmtv.com/en-direct/', c: '#1c3d6e' },
        { n: 'TV5MONDE Info', vod: 'UCzKH70qfN_yuXq3s91fdwmg', site: 'https://www.tv5monde.com/', c: '#5f3dc4' },
        { n: 'LCI', vod: 'UCewhc0fvja891XkpIPGRMxQ', site: 'https://www.tf1info.fr/direct/', c: '#c92a2a' }]],
      ['Culture et documentaires', [
        { n: 'TV5MONDE', vod: 'UCJsZHPR1jqKu-soDmKNMBFg', site: 'https://www.tv5monde.com/', c: '#5f3dc4' },
        { n: 'Documentaire Société', vod: 'UCYFI5PGuw_34XaA3SGDkQOQ', c: '#364fc7' },
        { n: 'Imineo Documentaires', vod: 'UCJ9tHJbCa8ZoMbapfJLy0ZQ', c: '#7048e8' }]],
      ['Golf', [
        { n: 'Golf Channel', vod: 'UC5igJFdBQVqg7hXFI7075OQ', site: 'https://www.golfchannel.com/', c: '#1864ab' },
        { n: 'PGA TOUR', vod: 'UCKwGZZMrhNYKzucCtTPY2Nw', site: 'https://www.pgatour.com/video', c: '#0b2d6b' },
        { n: 'DP World Tour', vod: 'UCvZwbZt6YZQ4wj_7qyjPDZw', site: 'https://www.europeantour.com/dpworld-tour/', c: '#212529' },
        { n: 'LPGA', vod: 'UCWZbPo5_riXyCFDyaMl2yRA', site: 'https://www.lpga.com/', c: '#c2255c' },
        { n: 'Golf Digest', vod: 'UCkMOtD7MMYs1H55XH6CkWEw', site: 'https://www.golfdigest.com/', c: '#c92a2a' },
        { n: 'The Masters', vod: 'UCSZxaHGo1OEs06vQumIooug', site: 'https://www.masters.com/', c: '#006747' },
        { n: 'Ryder Cup', vod: 'UCFiswEI_awoQBRQ1JK6v0cA', site: 'https://www.rydercup.com/', c: '#0b2d6b' }]],
      ['Bateau', [
        { n: 'SailGP', vod: 'UC8Z3si9YuOzrJN-4dVpW5Jw', site: 'https://sailgp.com/', c: '#212529' },
        { n: "America's Cup", vod: 'UCo15ZYO_XDRU9LI30OPtxAg', site: 'https://www.americascup.com/', c: '#0b2d6b' },
        { n: 'Vendée Globe', vod: 'UC0pdv_hgDx7oTT3kJAMnd5A', site: 'https://www.vendeeglobe.org/', c: '#e03131' },
        { n: 'The Ocean Race', vod: 'UCd-kj8ShMRRDKrONtkjVRgg', site: 'https://www.theoceanrace.com/', c: '#0b7285' },
        { n: 'World Sailing TV', vod: 'UCihBCFVwHKZT_jHc3Y3j8YA', site: 'https://www.sailing.org/', c: '#1864ab' },
        { n: 'Golden Globe Race', vod: 'UCHAanPHup_V8JHJLSwQbKmQ', site: 'https://goldengloberace.com/', c: '#c8932c' },
        { n: 'Yachting World', vod: 'UCwGLc9zirMhigiLCeIwWuqQ', site: 'https://www.yachtingworld.com/', c: '#1c3d6e' },
        { n: 'Yachting Monthly', vod: 'UCaO9orJHxkML8rpcKkILPIw', site: 'https://www.yachtingmonthly.com/', c: '#1971c2' }]],
      ['Histoire', [
        { n: 'Nota Bene', vod: 'UCP46_MXP_WG_auH88FnfS1A', site: 'https://www.youtube.com/channel/UCP46_MXP_WG_auH88FnfS1A', c: '#7f1d1d' },
        { n: 'Histony', vod: 'UCt8ctlakIflnSG0ebFps7cw', site: 'https://www.youtube.com/channel/UCt8ctlakIflnSG0ebFps7cw', c: '#a0522d' },
        { n: 'Imineo Documentaires', vod: 'UCJ9tHJbCa8ZoMbapfJLy0ZQ', site: 'https://www.youtube.com/channel/UCJ9tHJbCa8ZoMbapfJLy0ZQ', c: '#7048e8' }]]
    ],
    en: [
      ['News', [
        { n: 'Al Jazeera English', live: 'gCNeDWCI0vo', yt: 'UCNye-wNBqNL5ZzHSJj3l8Bg', site: 'https://www.aljazeera.com/live', c: '#c8932c' },
        { n: 'DW News', live: 'LuKwFajn37U', yt: 'UCknLrEdhRCp1aegoMqRaCZg', site: 'https://www.dw.com/en/', c: '#0c8599' },
        { n: 'France 24 English', live: 'HvZt-nh9sGg', yt: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', site: 'https://www.france24.com/en/live', c: '#1c7ed6' },
        { n: 'Sky News', live: '53SxFKpbKDE', yt: 'UCoMdktPbSTixAyNGwb-UYkQ', site: 'https://news.sky.com/watch-live', c: '#c92a2a' },
        { n: 'euronews', live: 'pykpO5kQJ98', yt: 'UCSrZ3UV4jOidv8ppoVuvW9Q', site: 'https://www.euronews.com/live', c: '#1971c2' },
        { n: 'CGTN', live: '0i7n3r01L2U', yt: 'UCgrNz-aDmcr2uuto8_DL2jg', site: 'https://www.cgtn.com/tv', c: '#c2255c' },
        { n: 'ABC News', live: 'KQhNZQ_Uag8', yt: 'UCBi2mrWuNuyYy4gbM6fU18Q', site: 'https://abcnews.go.com/Live', c: '#343a40' },
        { n: 'NBC News NOW', live: '_JtO0FyJJE8', yt: 'UCeY0bbntWzzVIaj2z3QigXg', site: 'https://www.nbcnews.com/now', c: '#5c940d' }]],
      ['Culture & documentaries', [
        { n: 'DW Documentary', vod: 'UCW39zufHfsuGgpLviKh297Q', site: 'https://www.dw.com/en/', c: '#0c8599' },
        { n: 'CGTN Documentary', vod: 'UCq2Cg1w0sfmo_HcxbUMsXqA', site: 'https://www.cgtn.com/tv', c: '#c2255c' },
        { n: 'FRONTLINE (PBS)', vod: 'UC3ScyryU9Oy9Wse3a8OAmYQ', site: 'https://www.pbs.org/wgbh/frontline/', c: '#c92a2a' }]],
      ['Golf', [
        { n: 'Golf Channel', vod: 'UC5igJFdBQVqg7hXFI7075OQ', site: 'https://www.golfchannel.com/', c: '#1864ab' },
        { n: 'PGA TOUR', vod: 'UCKwGZZMrhNYKzucCtTPY2Nw', site: 'https://www.pgatour.com/video', c: '#0b2d6b' },
        { n: 'DP World Tour', vod: 'UCvZwbZt6YZQ4wj_7qyjPDZw', site: 'https://www.europeantour.com/dpworld-tour/', c: '#212529' },
        { n: 'LPGA', vod: 'UCWZbPo5_riXyCFDyaMl2yRA', site: 'https://www.lpga.com/', c: '#c2255c' },
        { n: 'Golf Digest', vod: 'UCkMOtD7MMYs1H55XH6CkWEw', site: 'https://www.golfdigest.com/', c: '#c92a2a' },
        { n: 'The Masters', vod: 'UCSZxaHGo1OEs06vQumIooug', site: 'https://www.masters.com/', c: '#006747' },
        { n: 'Ryder Cup', vod: 'UCFiswEI_awoQBRQ1JK6v0cA', site: 'https://www.rydercup.com/', c: '#0b2d6b' }]],
      ['Boats', [
        { n: 'SailGP', vod: 'UC8Z3si9YuOzrJN-4dVpW5Jw', site: 'https://sailgp.com/', c: '#212529' },
        { n: "America's Cup", vod: 'UCo15ZYO_XDRU9LI30OPtxAg', site: 'https://www.americascup.com/', c: '#0b2d6b' },
        { n: 'Vendée Globe', vod: 'UC0pdv_hgDx7oTT3kJAMnd5A', site: 'https://www.vendeeglobe.org/', c: '#e03131' },
        { n: 'The Ocean Race', vod: 'UCd-kj8ShMRRDKrONtkjVRgg', site: 'https://www.theoceanrace.com/', c: '#0b7285' },
        { n: 'World Sailing TV', vod: 'UCihBCFVwHKZT_jHc3Y3j8YA', site: 'https://www.sailing.org/', c: '#1864ab' },
        { n: 'Golden Globe Race', vod: 'UCHAanPHup_V8JHJLSwQbKmQ', site: 'https://goldengloberace.com/', c: '#c8932c' },
        { n: 'Yachting World', vod: 'UCwGLc9zirMhigiLCeIwWuqQ', site: 'https://www.yachtingworld.com/', c: '#1c3d6e' },
        { n: 'Yachting Monthly', vod: 'UCaO9orJHxkML8rpcKkILPIw', site: 'https://www.yachtingmonthly.com/', c: '#1971c2' }]],
      ['History', [
        { n: 'HISTORY', vod: 'UC9MAhZQQd9egwWCxrwSIsJQ', site: 'https://www.history.com/', c: '#212529' },
        { n: 'Timeline – World History', vod: 'UC88lvyJe7aHZmcvzvubDFRg', site: 'https://www.youtube.com/channel/UC88lvyJe7aHZmcvzvubDFRg', c: '#7f1d1d' },
        { n: 'Kings and Generals', vod: 'UCMmaBzfCCwZ2KqaBJjkj0fw', site: 'https://www.youtube.com/channel/UCMmaBzfCCwZ2KqaBJjkj0fw', c: '#a0522d' },
        { n: 'History Hit', vod: 'UCZwU2G-KVl-P-O-B35chZOQ', site: 'https://www.historyhit.com/', c: '#c92a2a' },
        { n: 'The History Guy', vod: 'UC4sEmXUuWIFlxRIFBRV6VXQ', site: 'https://www.youtube.com/channel/UC4sEmXUuWIFlxRIFBRV6VXQ', c: '#1c3d6e' }]]
    ],
    zh: [
      ['新闻', [
        { n: '凤凰卫视', live: 'Ry--eMIjYLQ', site: 'https://www.ifeng.com/', c: '#e8590c' },
        { n: 'TVBS新闻', live: 'm_dhMSvUCIc', yt: 'UC5nwNW4KdC0SzrhF9BXEYOQ', site: 'https://news.tvbs.com.tw/live', c: '#1864ab' },
        { n: '东森新闻', live: 'V1p33hqPrUk', site: 'https://news.ebc.net.tw/live', c: '#c92a2a' },
        { n: '寰宇新闻', live: '6IquAgfvYmc', site: 'https://www.globalnewstv.com.tw/', c: '#0b7285' },
        { n: 'CCTV中文国际', vod: 'UCnAsZ46UTeFEgwOEwMezngQ', site: 'https://tv.cctv.com/live/cctv4/', c: '#c92a2a' },
        { n: 'DW 中文', vod: 'UC99XkAM3Y82ONvdpwUYmOZg', site: 'https://www.dw.com/zh/', c: '#0c8599' }]],
      ['文化与纪录片', [
        { n: 'CCTV纪录', vod: 'UCAYkj2Fz9EvAe2fGJEGMXnQ', site: 'https://tv.cctv.com/live/cctv9/', c: '#d6336c' }]],
      ['高尔夫', [
        { n: 'Golf Channel', vod: 'UC5igJFdBQVqg7hXFI7075OQ', site: 'https://www.golfchannel.com/', c: '#1864ab' },
        { n: 'PGA TOUR', vod: 'UCKwGZZMrhNYKzucCtTPY2Nw', site: 'https://www.pgatour.com/video', c: '#0b2d6b' },
        { n: 'DP World Tour', vod: 'UCvZwbZt6YZQ4wj_7qyjPDZw', site: 'https://www.europeantour.com/dpworld-tour/', c: '#212529' },
        { n: 'LPGA', vod: 'UCWZbPo5_riXyCFDyaMl2yRA', site: 'https://www.lpga.com/', c: '#c2255c' },
        { n: 'Golf Digest', vod: 'UCkMOtD7MMYs1H55XH6CkWEw', site: 'https://www.golfdigest.com/', c: '#c92a2a' },
        { n: 'The Masters', vod: 'UCSZxaHGo1OEs06vQumIooug', site: 'https://www.masters.com/', c: '#006747' },
        { n: 'Ryder Cup', vod: 'UCFiswEI_awoQBRQ1JK6v0cA', site: 'https://www.rydercup.com/', c: '#0b2d6b' }]],
      ['船舶', [
        { n: 'SailGP', vod: 'UC8Z3si9YuOzrJN-4dVpW5Jw', site: 'https://sailgp.com/', c: '#212529' },
        { n: "America's Cup", vod: 'UCo15ZYO_XDRU9LI30OPtxAg', site: 'https://www.americascup.com/', c: '#0b2d6b' },
        { n: 'Vendée Globe', vod: 'UC0pdv_hgDx7oTT3kJAMnd5A', site: 'https://www.vendeeglobe.org/', c: '#e03131' },
        { n: 'The Ocean Race', vod: 'UCd-kj8ShMRRDKrONtkjVRgg', site: 'https://www.theoceanrace.com/', c: '#0b7285' },
        { n: 'World Sailing TV', vod: 'UCihBCFVwHKZT_jHc3Y3j8YA', site: 'https://www.sailing.org/', c: '#1864ab' },
        { n: 'Golden Globe Race', vod: 'UCHAanPHup_V8JHJLSwQbKmQ', site: 'https://goldengloberace.com/', c: '#c8932c' },
        { n: 'Yachting World', vod: 'UCwGLc9zirMhigiLCeIwWuqQ', site: 'https://www.yachtingworld.com/', c: '#1c3d6e' },
        { n: 'Yachting Monthly', vod: 'UCaO9orJHxkML8rpcKkILPIw', site: 'https://www.yachtingmonthly.com/', c: '#1971c2' }]],
      ['历史', [
        { n: 'CCTV纪录', vod: 'UCAYkj2Fz9EvAe2fGJEGMXnQ', site: 'https://tv.cctv.com/live/cctv9/', c: '#d6336c' }]]
    ]
  };
  function ini(n) { return String(n).trim().split(/\s+/).map(function (w) { var m = w.replace(/^ال(?=\S{2})/, '').match(/[\p{L}\d]/u); return m ? m[0] : ''; }).filter(Boolean).slice(0, 2).join('').toUpperCase(); }

  var ytWait = null;
  function loadYT() {
    if (window.YT && YT.Player) return Promise.resolve();
    return ytWait || (ytWait = new Promise(function (res, rej) {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(); };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = rej; document.head.appendChild(sc);
      }
    }));
  }

  var tiles = [], soundOn = null, tvVisible = false;
  function buildTV(root) {
    var groups = TV[LANG] || TV.fr, k = 0;
    // les cartes d'avant (rond de la chaîne, nom, boutons), avec l'écran de la chaîne allumé dedans
    root.innerHTML = groups.map(function (g) {
      return '<h3 class="sep" data-notr>' + esc(g[0]) + '</h3><div class="tvgrid">' + g[1].map(function (ch) {
        var i = k++, kind = ch.live ? 'live' : ch.vod ? 'vod' : 'site';
        return '<div class="tvcard tvtile" data-i="' + i + '">' +
          (kind === 'site' ? '' : '<div class="tvscreen"><div class="tvslot"></div></div>') +
          '<div class="tvname" data-notr>' + esc(ch.n) + '</div><div class="tvbtns">' +
          (kind !== 'site' ? '<button type="button" class="tvbtn" data-a="sound">' + (kind === 'live' ? '● En direct' : '▶ Regarder') + '</button>' +
            '<button type="button" class="tvbtn" data-a="big">⛶ Agrandir</button>' : '') +
          (ch.site ? '<a class="tvbtn ghost" href="' + esc(ch.site) + '" target="_blank" rel="noopener">Site officiel ↗</a>' : '') +
          '</div></div>';
      }).join('') + '</div>';
    }).join('');
    var flat = []; groups.forEach(function (g) { flat = flat.concat(g[1]); });
    tiles = flat.map(function (ch, i) { return { ch: ch, el: root.querySelector('.tvtile[data-i="' + i + '"]'), p: null, ready: false, inView: false }; });

    loadYT().then(function () { tiles.forEach(function (t) { if (t.ch.live || t.ch.vod) makePlayer(t); }); })
      .catch(function () { tiles.forEach(function (t) { if (t.ch.live || t.ch.vod) plainFrame(t); }); });

    // seuls les écrans visibles tournent (moins de charge, surtout sur téléphone)
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var t = tiles[+e.target.dataset.i]; t.inView = e.isIntersecting; sync(t); });
    }, { threshold: 0.25 });
    tiles.forEach(function (t) { io.observe(t.el); });

    // « En direct » : met le son de cette chaîne (coupe les autres) ; « Agrandir » : la chaîne prend toute la largeur de la page
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || !b.closest('.tvtile')) return;
      var t = tiles[+b.closest('.tvtile').dataset.i];
      if (b.dataset.a === 'sound') { setSound(soundOn === t ? null : t); return; }
      var big = !t.el.classList.contains('big');
      tiles.forEach(function (x) { x.el.classList.remove('big'); x.el.querySelector('[data-a=big]') && (x.el.querySelector('[data-a=big]').textContent = '⛶ Agrandir'); });
      if (big) { t.el.classList.add('big'); b.textContent = '↙ Réduire'; setSound(t); setTimeout(function () { t.el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); }
    });
    stoppers.tv = function () { setSound(null); tiles.forEach(function (t) { try { t.p && t.ready && t.p.pauseVideo(); } catch (e) {} }); };
  }
  function makePlayer(t) {
    var slot = t.el.querySelector('.tvslot'), vars = { autoplay: 1, mute: 1, playsinline: 1, rel: 0, hl: LANG, modestbranding: 1 };
    var opts = { host: 'https://www.youtube.com', playerVars: vars, events: {
      onReady: function (e) { t.ready = true; e.target.mute(); sync(t); },
      onError: function () { if (t.ch.live && t.ch.yt && !t.fell) { t.fell = true; plainFrame(t, 'https://www.youtube.com/embed/live_stream?channel=' + t.ch.yt + '&autoplay=1&mute=1&hl=' + LANG); } }
    } };
    if (t.ch.live) opts.videoId = t.ch.live;
    else { vars.listType = 'playlist'; vars.list = 'UULF' + t.ch.vod.slice(2); }
    t.p = new YT.Player(slot, opts);
  }
  function plainFrame(t, src) {   // secours : simple iframe, sans contrôle du son depuis Alami
    t.p = null; t.ready = false;
    src = src || (t.ch.live ? 'https://www.youtube.com/embed/' + t.ch.live + '?autoplay=1&mute=1&hl=' + LANG : 'https://www.youtube.com/embed/videoseries?list=UULF' + t.ch.vod.slice(2) + '&autoplay=1&mute=1&hl=' + LANG);
    var sc = t.el.querySelector('.tvscreen'); if (!sc) return;
    sc.innerHTML = '<iframe src="' + esc(src) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="TV"></iframe>';
  }
  function sync(t) {
    if (!t.p || !t.ready) return;
    try { if (tvVisible && (t.inView || soundOn === t)) t.p.playVideo(); else t.p.pauseVideo(); } catch (e) {}
  }
  function setSound(t) {
    if (t) api.pauseAll('tv');
    soundOn = t;
    tiles.forEach(function (x) {
      x.el.classList.toggle('sound', x === t);
      var sb = x.el.querySelector('[data-a=sound]');
      if (sb) sb.textContent = x === t ? '🔊 Son activé' : (x.ch.live ? '● En direct' : '▶ Regarder');
      if (!x.p || !x.ready) return;
      try { if (x === t) { x.p.unMute(); x.p.setVolume(100); x.p.playVideo(); } else x.p.mute(); } catch (e) {}
    });
  }

  /* ---------------- commun ---------------- */
  var stoppers = {};
  var api = {
    // un seul son à la fois : lancer une radio ou une chaîne coupe les autres
    pauseAll: function (except) { Object.keys(stoppers).forEach(function (k) { if (k !== except) try { stoppers[k](); } catch (e) {} }); },
    loadYT: function () { return loadYT(); },
    show: function (view) {
      tvVisible = view === 'tv';
      tiles.forEach(sync);                 // quitter l'onglet Télé met les écrans en pause
      if (view !== 'tv' && soundOn) setSound(null);
      if (!view) return;
      var root = $(view === 'radio' ? 'radioView' : 'tvView');
      if (!root || built[view]) return;
      built[view] = true;
      (view === 'radio' ? buildRadio : buildTV)(root);
    }
  };
  window.AlamiMedia = api;
})();
