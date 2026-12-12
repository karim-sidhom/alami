/* Pont entre l'appli « Retrouver la mémoire » et le serveur Aalami.
   L'appli enregistre ses données via claude.use('db') / claude.use('assets') :
   ce fichier fournit ces deux objets, branchés sur l'API Aalami, sans toucher au code de l'appli.
   - memoire.html            → mon parcours (inscription si je n'ai pas encore de compte)
   - memoire.html?u=<id>     → le parcours d'un autre membre                                  */
(function () {
  var params = new URLSearchParams(location.search);
  var token = '';
  try { token = localStorage.getItem('aalami-token') || ''; } catch (e) {}
  var uid = params.get('u') || '';
  var me = null;
  var listeners = [];

  function hdr(extra) { return Object.assign({ 'Content-Type': 'application/json', 'X-Token': token }, extra || {}); }
  async function call(method, url, body) {
    var r = await fetch(url, { method: method, headers: hdr(), body: body === undefined ? undefined : JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(j.error || ('Erreur ' + r.status)); e.code = r.status; throw e; }
    return j;
  }

  /* inscription : le compte est créé au premier enregistrement, avec le prénom du questionnaire */
  async function ensureAccount() {
    if (me) return;
    var name = '';
    try { name = (S.patient && S.patient.name) || (document.getElementById('pn') || {}).value || ''; } catch (e) {}
    name = String(name).trim();
    if (!name) throw new Error('Indiquez d’abord votre prénom en haut du questionnaire.');
    var u = await call('POST', '/api/users', { first: name });
    token = u.token; me = u; uid = u.id;
    try { localStorage.setItem('aalami-token', token); } catch (e) {}
    history.replaceState(null, '', location.pathname + '?u=' + encodeURIComponent(uid));
    banner();
  }
  function mine() { return !!me && me.id === uid; }

  /* lecture en continu (l'appli attend des « snapshots ») */
  function snap(list) { return { docs: list.map(function (d) { return { id: d.id, data: function () { return d; } }; }) }; }
  function listen(url, wrap, cb) {
    var l = { url: url, wrap: wrap, cb: cb, last: null };
    listeners.push(l); poll(l, true); return function () {};
  }
  async function poll(l, force) {
    if (!uid) { if (force) l.cb(l.wrap(l.url === 'patient' ? {} : [])); return; }
    try {
      var r = await fetch('/api/mem/' + encodeURIComponent(uid) + '/' + l.url, { cache: 'no-store' });
      if (!r.ok) return;
      var txt = await r.text();
      if (!force && txt === l.last) return;
      l.last = txt; l.cb(l.wrap(JSON.parse(txt)));
    } catch (e) {}
  }
  function refreshAll(force) { listeners.forEach(function (l) { poll(l, force); }); }
  setInterval(function () { refreshAll(false); }, 4000);

  var db = {
    collection: function (col) {
      return {
        onSnapshot: function (cb) { return listen(col, snap, cb); },
        add: async function (d) {
          if (!me) await ensureAccount();
          var r = await call('POST', '/api/mem/' + encodeURIComponent(uid) + '/' + col, d);
          refreshAll(false); return { id: r.id };
        }
      };
    },
    doc: function (path) {
      var parts = path.split('/');
      if (path === 'meta/patient') {
        return {
          onSnapshot: function (cb) { return listen('patient', function (d) { return { data: function () { return d; } }; }, cb); },
          set: async function (d) {
            if (!me && !params.get('u')) await ensureAccount();
            if (!mine()) return;
            await call('PUT', '/api/mem/' + encodeURIComponent(uid) + '/patient', d); banner(); refreshAll(false);
          }
        };
      }
      return {
        update: async function (d) {
          await call('PATCH', '/api/mem/' + encodeURIComponent(uid) + '/' + parts[0] + '/' + parts[1], d);
          refreshAll(false);
        }
      };
    }
  };

  var assets = {
    upload: async function (file) {
      if (!me) await ensureAccount();
      var r = await fetch('/api/blob', { method: 'POST', headers: { 'X-Token': token, 'Content-Type': file.type || 'application/octet-stream' }, body: file });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || ('Envoi impossible (' + r.status + ')'));
      return { id: j.id };
    }
  };

  /* barre Aalami en haut de l'appli */
  function banner() {
    var b = document.getElementById('aalamiBar');
    if (!b) {
      b = document.createElement('div'); b.id = 'aalamiBar';
      b.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 16px;background:#0b6e69;color:#fff;font:600 14px system-ui,sans-serif';
      document.body.insertBefore(b, document.body.firstChild);
    }
    var txt = !me && !params.get('u') ? 'Bienvenue sur Aalami : pour vous inscrire, remplissez votre parcours de vie. Commencez par votre prénom.'
      : mine() ? 'Votre parcours de vie est votre profil Aalami.'
      : 'Vous visitez le parcours d’un membre. Vous pouvez y ajouter des photos et une fiche dans « Proches ».';
    b.innerHTML = '<a href="/" style="color:#fff;text-decoration:none;background:#ffffff26;border-radius:18px;padding:6px 12px;flex:none">← Aalami</a><span style="flex:1;min-width:0"></span>';
    b.querySelector('span').textContent = txt;
  }

  window.claude = {
    use: async function (name) {
      if (token && !me) { try { me = await call('GET', '/api/me'); } catch (e) { token = ''; } }
      if (!uid && me) { uid = me.id; history.replaceState(null, '', location.pathname + '?u=' + encodeURIComponent(uid)); }
      if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
      return name === 'db' ? db : name === 'assets' ? assets : null;
    }
  };
})();
