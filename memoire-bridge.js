/* Branche l'appli « Retrouver la mémoire » sur Alami, sans toucher à son code.
   L'appli enregistre ses données via claude.use('db') / claude.use('assets') :
   ce fichier fournit ces deux objets, reliés à la base Supabase d'Alami.
   - memoire.html          → mon parcours (inscription si je n'ai pas encore de compte)
   - memoire.html?u=<id>   → le parcours d'un autre membre                                  */
(function () {
  var A = window.AalamiStore;
  var params = new URLSearchParams(location.search);
  var myId = A.uid();
  var uid = params.get('u') || myId;
  var listeners = [];
  var pending = {};       // fichiers préparés par assets.upload, en attente du document « media »
  var VMAX = 15 * 1024 * 1024;

  function mine() { return !!myId && myId === uid; }
  function setUrl() { history.replaceState(null, '', location.pathname + '?u=' + encodeURIComponent(uid)); }

  /* inscription : compte créé au premier enregistrement, avec le prénom du questionnaire */
  async function ensureAccount() {
    if (myId) return;
    var name = '';
    try { name = (S.patient && S.patient.name) || (document.getElementById('pn') || {}).value || ''; } catch (e) {}
    name = String(name).trim();
    if (!name) throw new Error('Indiquez d’abord votre prénom en haut du questionnaire.');
    var u = await A.createUser(name);
    myId = uid = u.id; setUrl(); banner();
  }
  function ownerOnly() { if (!mine()) throw new Error('Réservé au propriétaire de ce parcours.'); }

  /* lecture en continu : l'appli attend des « snapshots » */
  function snap(list) { return { docs: list.map(function (d) { return { id: d.id, data: function () { return d; } }; }) }; }
  function listen(col, cb) { var l = { col: col, cb: cb, last: null }; listeners.push(l); poll(l, true); }
  async function poll(l, force) {
    if (!uid) { if (force) l.cb(l.col === 'patient' ? { data: function () { return {}; } } : snap([])); return; }
    try {
      var out;
      if (l.col === 'patient') { var p = (await A.get('aa_m_patient', uid)) || {}; out = JSON.stringify(p); if (!force && out === l.last) return; l.last = out; l.cb({ data: function () { return p; } }); return; }
      var rows = await A.list('aa_m_' + l.col, uid + '~');
      var docs = rows.map(function (r) { return Object.assign({}, r.data, { id: r.key.slice(uid.length + 1) }); }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
      out = JSON.stringify(docs); if (!force && out === l.last) return; l.last = out; l.cb(snap(docs));
    } catch (e) {}
  }
  function refresh() { listeners.forEach(function (l) { poll(l, false); }); }
  setInterval(refresh, 5000);

  var db = {
    collection: function (col) {
      return {
        onSnapshot: function (cb) { listen(col, cb); return function () {}; },
        add: async function (d) {
          if (!myId && !params.get('u')) await ensureAccount();
          if (!myId) throw new Error('Inscrivez-vous d’abord sur Alami (remplissez votre propre parcours).');
          if (col === 'places') ownerOnly();
          d = Object.assign({}, d, { by: myId });
          if (col === 'media' && d.assetId && pending[d.assetId]) { d.url = pending[d.assetId]; delete pending[d.assetId]; delete d.assetId; }
          var id = A.newId();
          await A.put('aa_m_' + col, uid + '~' + id, d);
          refresh(); return { id: id };
        }
      };
    },
    doc: function (path) {
      if (path === 'meta/patient') {
        return {
          onSnapshot: function (cb) { listen('patient', cb); return function () {}; },
          set: async function (d) {
            if (!myId && !params.get('u')) await ensureAccount();
            if (!mine()) return;
            await A.put('aa_m_patient', uid, d);
            if (d.name) await A.updateUser(uid, { first: String(d.name).slice(0, 60) });
            refresh();
          }
        };
      }
      var parts = path.split('/');
      return {
        update: async function (patch) {
          ownerOnly();
          var key = uid + '~' + parts[1], cur = (await A.get('aa_m_' + parts[0], key)) || {};
          await A.put('aa_m_' + parts[0], key, Object.assign(cur, patch)); refresh();
        }
      };
    }
  };

  var assets = {
    upload: async function (file) {
      if (!myId && !params.get('u')) await ensureAccount();
      var data;
      if ((file.type || '').indexOf('image/') === 0) data = await A.shrink(file, 1600, 0.82);
      else if ((file.type || '').indexOf('video/') === 0) {
        if (file.size > VMAX) throw new Error('Vidéo trop lourde (15 Mo maximum)');
        data = await A.readData(file);
      } else throw new Error('Seules les photos et vidéos sont acceptées');
      var id = A.newId(); pending[id] = data; return { id: id };
    }
  };

  /* barre Alami en haut de l'appli */
  function banner() {
    var b = document.getElementById('aalamiBar');
    if (!b) {
      b = document.createElement('div'); b.id = 'aalamiBar';
      b.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 16px;background:linear-gradient(90deg,#132f7a,#1d43a6 55%,#163683);border-bottom:2px solid #d9b45a;color:#fff;font:600 14px system-ui,sans-serif';
      document.body.insertBefore(b, document.body.firstChild);
    }
    var txt = !myId && !params.get('u') ? 'Bienvenue sur Alami : pour vous inscrire, remplissez votre parcours de vie. Commencez par votre prénom.'
      : mine() ? 'Votre parcours de vie est votre profil Alami.'
      : 'Vous visitez le parcours d’un membre. Vous pouvez y ajouter des photos et une fiche dans « Proches ».';
    b.innerHTML = '<a href="./" data-notr style="color:#fff;text-decoration:none;background:#ffffff26;border-radius:18px;padding:6px 12px;flex:none">← Alami</a><span style="flex:1;min-width:0"></span><button type="button" data-notr id="aalamiLangBtn" style="flex:none;border:0;background:#ffffff26;color:#fff;border-radius:18px;padding:6px 12px;font:600 14px system-ui,sans-serif;cursor:pointer"></button>';
    var lb = b.querySelector('#aalamiLangBtn'); lb.textContent = window.AalamiLang && AalamiLang.info ? AalamiLang.info.n : 'Langue';
    lb.onclick = function () { if (window.AalamiLang) AalamiLang.picker(); };
    b.querySelector('span').textContent = txt;
    var ln = window.AalamiLang && AalamiLang.lang;
    b.querySelector('a').textContent = ln === 'ar' ? '→ عالمي' : ln === 'zh' ? '← Alami 首页' : '← Alami';
  }

  window.claude = {
    use: async function (name) {
      if (uid && !params.get('u')) setUrl();
      if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
      return name === 'db' ? db : name === 'assets' ? assets : null;
    }
  };
})();
