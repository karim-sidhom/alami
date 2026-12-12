/* Aalami — accès aux données.
   Même base Supabase et même table (ala_store) que la messagerie.
   Rubriques (colonne kind) utilisées par Aalami :
     aa_user           membres                    clé = id du membre
     aa_post           posts                      clé = id du post
     aa_like           j'aime                     clé = élément~membre
     aa_cmt            commentaires               clé = id du commentaire
     aa_m_patient      parcours : identité        clé = id du membre
     aa_m_places       parcours : lieux           clé = membre~id
     aa_m_people       parcours : proches         clé = membre~id
     aa_m_media        parcours : photos/vidéos   clé = membre~id            */
(function () {
  var HOST = 'dpmgtuhgwmnuhefwatbf.supabase.co', KEY = 'sb_publishable_cmj3m3go11BMP07E6SLUSw_Aw-c4R2U';
  var REST = 'https://' + HOST + '/rest/v1/ala_store';
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };

  async function list(kind, prefix, limit) {
    var u = REST + '?kind=eq.' + kind + (prefix ? '&key=like.' + encodeURIComponent(prefix + '*') : '') +
      '&select=key,data,updated_at&order=updated_at.desc&limit=' + (limit || 2000);
    var r = await fetch(u, { headers: { apikey: KEY }, cache: 'no-store' });
    if (!r.ok) throw new Error('Base injoignable (' + r.status + ')');
    return r.json();
  }
  async function get(kind, key) {
    var r = await fetch(REST + '?kind=eq.' + kind + '&key=eq.' + encodeURIComponent(key) + '&select=key,data&limit=1', { headers: { apikey: KEY }, cache: 'no-store' });
    if (!r.ok) throw new Error('Base injoignable (' + r.status + ')');
    var rows = await r.json(); return rows[0] ? rows[0].data : null;
  }
  async function put(kind, key, data) {
    var r = await fetch(REST + '?on_conflict=kind,key', {
      method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=minimal' }, H),
      body: JSON.stringify([{ kind: kind, key: key, data: data, updated_at: new Date().toISOString() }])
    });
    if (!r.ok) throw new Error('Enregistrement impossible (' + r.status + ')');
  }
  function newId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(10)), function (b) { return (b % 36).toString(36); }).join('');
  }
  function uid() { try { return localStorage.getItem('aalami-uid') || ''; } catch (e) { return ''; } }
  function setUid(v) { try { localStorage.setItem('aalami-uid', v); } catch (e) {} }

  async function users() { return (await list('aa_user')).map(function (r) { return Object.assign({ id: r.key }, r.data); }); }
  async function createUser(first) {
    var id = 'u' + newId(), d = { first: String(first).trim().slice(0, 60), t: Date.now() };
    await put('aa_user', id, d); setUid(id);
    return Object.assign({ id: id }, d);
  }
  async function updateUser(id, patch) {
    var cur = (await get('aa_user', id)) || {};
    await put('aa_user', id, Object.assign(cur, patch));
  }

  /* image → JPEG réduit, en data-URL */
  function shrink(file, max, q) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', q || 0.8));
        };
        im.onerror = function () { rej(new Error('Image illisible')); };
        im.src = fr.result;
      };
      fr.onerror = function () { rej(new Error('Lecture impossible')); };
      fr.readAsDataURL(file);
    });
  }
  function readData(file) {
    return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { rej(new Error('Lecture impossible')); }; fr.readAsDataURL(file); });
  }

  window.AalamiStore = { list: list, get: get, put: put, newId: newId, uid: uid, setUid: setUid, users: users, createUser: createUser, updateUser: updateUser, shrink: shrink, readData: readData };
})();
