const express = require('express');
const Parser = require('rss-parser');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const SOURCES = require('./feeds');

const PORT = process.env.PORT || 3000;
const REFRESH_MIN = Number(process.env.REFRESH_MIN || 10);
const PER_SOURCE = 25;
const DB_FILE = path.join(__dirname, 'data.json');

/* ---------- stockage (fichier JSON) ---------- */
let db = { users: [], posts: [], likes: {}, comments: {}, mem: {} };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }; } catch {}
let saveTimer;
const save = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(DB_FILE, JSON.stringify(db), () => {}), 200);
};

/* ---------- flux RSS ---------- */
const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'Aalami/1.0 (+RSS reader)' },
  customFields: { item: [['media:content', 'media'], ['media:thumbnail', 'thumb']] },
});
const news = new Map();          // sourceId -> items[]
const status = {};               // sourceId -> { ok, error, at }

const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const strip = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const imageOf = it =>
  it.enclosure?.url || it.media?.$?.url || it.thumb?.$?.url || null;

async function loadSource(src) {
  try {
    const feed = await parser.parseURL(src.url);
    const items = feed.items.slice(0, PER_SOURCE).map(it => {
      let title = it.title || '';
      // Google News ajoute " - Reuters" à la fin du titre
      if (src.id === 'reuters') title = title.replace(/\s+-\s+Reuters$/, '');
      return {
        id: 'n_' + hash(it.link || it.guid || title),
        type: 'news',
        source: src.id,
        title,
        summary: strip(it.contentSnippet || it.summary || it.content).slice(0, 400),
        link: it.link,
        image: imageOf(it),
        t: Date.parse(it.isoDate || it.pubDate) || Date.now(),
      };
    });
    news.set(src.id, items);
    status[src.id] = { ok: true, count: items.length, at: Date.now() };
  } catch (e) {
    status[src.id] = { ok: false, error: e.message, at: Date.now() };
    console.warn(`[${src.id}] ${e.message}`);
  }
}
const refresh = () => Promise.all(SOURCES.map(loadSource));

/* ---------- API ---------- */
const app = express();
app.use(express.json({ limit: '6mb' }));
const BLOBS = path.join(__dirname, 'uploads'); fs.mkdirSync(BLOBS, { recursive: true });
app.use(express.static(path.join(__dirname, 'public')));

const decorate = (item, user) => {
  const likes = db.likes[item.id] || [];
  return { ...item, likes: likes.length, liked: !!user && likes.includes(user), comments: db.comments[item.id] || [] };
};

app.get('/api/sources', (req, res) =>
  res.json(SOURCES.map(({ id, name, color }) => ({ id, name, color, ...status[id] }))));

app.get('/api/feed', (req, res) => {
  const me = db.users.find(x => x.token && x.token === req.get('X-Token'));
  const user = me ? me.id : '';
  const only = req.query.source ? String(req.query.source).split(',') : null;
  let items = [];
  if (!only || only.includes('posts')) items.push(...db.posts);
  for (const [id, list] of news) if (!only || only.includes(id)) items.push(...list);
  const q = String(req.query.q || '').toLowerCase();
  if (q) items = items.filter(i => `${i.title || ''} ${i.summary || ''} ${i.text || ''} ${i.userId ? nameOf(db.users.find(u => u.id === i.userId) || {}) : ''}`.toLowerCase().includes(q));
  items.sort((a, b) => b.t - a.t);
  res.json(items.slice(0, 150).map(i => decorate(i, user)));
});

const clean = (s, max) => String(s || '').trim().slice(0, max);
const isImg = v => typeof v === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,/.test(v);
const REL = ['Mari','Épouse','Fils','Fille','Père','Mère','Frère','Sœur','Grand-père','Grand-mère','Oncle','Tante','Cousin','Cousine','Ami','Amie','Collègue','Voisin','Voisine','Autre'];
const pub = u => u && ({ id: u.id, first: u.first, last: u.last, rel: u.rel, from: u.from, to: u.to, note: u.note, photo: u.photo, t: u.t });
const nameOf = u => [u.first, u.last].filter(Boolean).join(' ');

// Authentification : jeton remis à l'inscription, envoyé dans l'en-tête X-Token
const auth = (req, res, next) => {
  const u = db.users.find(x => x.token && x.token === req.get('X-Token'));
  if (!u) return res.status(401).json({ error: 'Inscription requise' });
  req.user = u; next();
};

/* inscription : la fiche « Nouvelle fiche » */
app.post('/api/users', (req, res) => {
  const b = req.body || {};
  const u = {
    id: 'u_' + crypto.randomUUID(), token: crypto.randomBytes(24).toString('hex'),
    first: clean(b.first, 40), last: clean(b.last, 40),
    rel: REL.includes(b.rel) ? b.rel : 'Autre',
    from: parseInt(b.from) || null, to: parseInt(b.to) || null,
    note: clean(b.note, 3000), photo: isImg(b.photo) ? b.photo : null, t: Date.now(),
  };
  if (!u.first && !u.last) return res.status(400).json({ error: 'Indiquez au moins un prénom ou un nom.' });
  db.users.push(u); save();
  res.json({ ...pub(u), token: u.token });
});
app.get('/api/users', (req, res) => res.json(db.users.map(pub)));
app.get('/api/me', auth, (req, res) => res.json(pub(req.user)));

app.post('/api/posts', auth, (req, res) => {
  const text = clean(req.body.text, 5000), image = isImg(req.body.image) ? req.body.image : null;
  if (!text && !image) return res.status(400).json({ error: 'Texte ou image requis' });
  const post = { id: 'p_' + crypto.randomUUID(), type: 'post', userId: req.user.id, text, image, t: Date.now() };
  db.posts.unshift(post); save();
  res.json(decorate(post, req.user.id));
});

app.delete('/api/posts/:id', auth, (req, res) => {
  const p = db.posts.find(x => x.id === req.params.id);
  if (!p) return res.status(404).end();
  if (p.userId !== req.user.id) return res.status(403).json({ error: 'Seul l’auteur peut supprimer' });
  db.posts = db.posts.filter(x => x !== p);
  delete db.likes[p.id]; delete db.comments[p.id]; save();
  res.json({ ok: true });
});

app.post('/api/items/:id/like', auth, (req, res) => {
  const l = db.likes[req.params.id] ||= [];
  const i = l.indexOf(req.user.id);
  i >= 0 ? l.splice(i, 1) : l.push(req.user.id);
  save();
  res.json({ likes: l.length, liked: i < 0 });
});

app.post('/api/items/:id/comments', auth, (req, res) => {
  const text = clean(req.body.text, 2000);
  if (!text) return res.status(400).end();
  const c = { userId: req.user.id, text, t: Date.now() };
  (db.comments[req.params.id] ||= []).push(c); save();
  res.json(c);
});


/* ---------- Parcours de vie (appli « Retrouver la mémoire ») : un par membre ---------- */
const COLS = ['places', 'people', 'media'];
const memOf = uid => (db.mem[uid] ||= { places: [], people: [], media: [], patient: {} });
const userExists = uid => db.users.some(u => u.id === uid);
// le propriétaire gère son parcours ; les autres membres peuvent ajouter des fiches de proches et des photos
const canAdd = (req, col) => req.user.id === req.params.uid || col === 'people' || col === 'media';
const json = (v, max) => { const s = JSON.stringify(v ?? {}); if (s.length > max) throw new Error('Trop volumineux'); return JSON.parse(s); };

app.get('/api/mem/:uid/patient', (req, res) => res.json(memOf(req.params.uid).patient || {}));
app.put('/api/mem/:uid/patient', auth, (req, res) => {
  if (req.user.id !== req.params.uid) return res.status(403).json({ error: 'Réservé au propriétaire du parcours' });
  const p = json(req.body, 2000), m = memOf(req.params.uid);
  m.patient = { name: clean(p.name, 60), birth: clean(p.birth, 6), country: clean(p.country, 4) };
  if (m.patient.name) { req.user.first = m.patient.name; req.user.last = ''; }
  save(); res.json(m.patient);
});
app.get('/api/mem/:uid/:col', (req, res) => {
  if (!COLS.includes(req.params.col)) return res.status(404).end();
  res.json(memOf(req.params.uid)[req.params.col]);
});
app.post('/api/mem/:uid/:col', auth, (req, res) => {
  const col = req.params.col;
  if (!COLS.includes(col) || !userExists(req.params.uid)) return res.status(404).end();
  if (!canAdd(req, col)) return res.status(403).json({ error: 'Réservé au propriétaire du parcours' });
  try {
    const d = json(req.body, 20000);
    if (col === 'media' && d.url && !/^https:\/\//.test(d.url)) delete d.url;
    const doc = { ...d, id: crypto.randomUUID().slice(0, 12), by: req.user.id };
    memOf(req.params.uid)[col].push(doc); save();
    res.json({ id: doc.id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.patch('/api/mem/:uid/:col/:id', auth, (req, res) => {
  if (req.user.id !== req.params.uid) return res.status(403).json({ error: 'Réservé au propriétaire du parcours' });
  const list = memOf(req.params.uid)[req.params.col], d = list && list.find(x => x.id === req.params.id);
  if (!d) return res.status(404).end();
  try { Object.assign(d, json(req.body, 20000), { id: d.id }); save(); res.json({ ok: true }); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

/* photos et vidéos du parcours : fichiers sur disque */
const MIME_OK = /^(image\/(jpeg|png|webp|gif|heic)|video\/(mp4|webm|quicktime))$/;
app.post('/api/blob', auth, express.raw({ type: '*/*', limit: '200mb' }), (req, res) => {
  const type = String(req.get('Content-Type') || '').split(';')[0];
  if (!MIME_OK.test(type) || !req.body?.length) return res.status(400).json({ error: 'Type de fichier non accepté' });
  const id = crypto.randomUUID();
  fs.writeFile(path.join(BLOBS, id), req.body, err => {
    if (err) return res.status(500).end();
    fs.writeFile(path.join(BLOBS, id + '.type'), type, () => res.json({ id }));
  });
});
app.get('/_blob/:id', (req, res) => {
  const id = req.params.id; if (!/^[0-9a-f-]{36}$/.test(id)) return res.status(404).end();
  fs.readFile(path.join(BLOBS, id + '.type'), 'utf8', (err, type) => {
    if (err) return res.status(404).end();
    res.type(type); res.sendFile(path.join(BLOBS, id));
  });
});

refresh().then(() => console.log('Flux chargés :', status));
setInterval(refresh, REFRESH_MIN * 60e3);
app.listen(PORT, () => console.log(`Aalami sur http://localhost:${PORT}`));
