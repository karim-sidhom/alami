/* =====================================================================
   kieda-compte.js — UN compte Kieda pour toutes les applis *.kieda.online
   · connexion par EMPREINTE (passkey WebAuthn : doigt, visage ou code du téléphone)
   · ou par SCHÉMA Alami (grille 4×4, au moins 6 points)
   · aucun e-mail, aucun numéro, ni Gmail ni Facebook
   Serveur : Supabase Auth (passkeys) — voir la notice de configuration.
   Utilisation dans une appli :  <script src="kieda-compte.js" defer></script>
     puis KiedaCompte.mount(conteneur, élémentAvant)  → ajoute le bouton 👤
     KiedaCompte.open() · KiedaCompte.user() · KiedaCompte.onChange(fn)
   ===================================================================== */
(function () {
  'use strict';
  if (window.KiedaCompte) return;

  var CFG = {
    url: 'https://dpmgtuhgwmnuhefwatbf.supabase.co',
    key: 'sb_publishable_cmj3m3go11BMP07E6SLUSw_Aw-c4R2U',
    lib: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js',
    mailDomain: 'compte.kieda.online',   // adresse technique invisible : identifiant@compte.kieda.online (aucun e-mail envoyé)
    rpDomain: 'kieda.online',             // l'empreinte ne marche que sur kieda.online et ses sous-domaines
    minDots: 6, grid: 4
  };
  var STORE_KEY = 'sb-dpmgtuhgwmnuhefwatbf-auth-token';

  /* ---------- langues (fr par défaut) ---------- */
  var D = {
    'Mon compte Kieda': { ar: 'حسابي في كيدا', en: 'My Kieda account', zh: '我的 Kieda 账户' },
    'Un seul compte pour toutes les applis Kieda. Sans e-mail, sans numéro.': { ar: 'حساب واحد لكل تطبيقات كيدا. بلا بريد إلكتروني ولا رقم هاتف.', en: 'One account for every Kieda app. No email, no phone number.', zh: '一个账户通用所有 Kieda 应用。无需邮箱，无需手机号。' },
    'Me connecter avec mon empreinte': { ar: 'الدخول ببصمتي', en: 'Sign in with my fingerprint', zh: '用指纹登录' },
    'Me connecter avec mon schéma': { ar: 'الدخول بنقشي', en: 'Sign in with my pattern', zh: '用图案登录' },
    'Créer mon compte': { ar: 'إنشاء حسابي', en: 'Create my account', zh: '创建账户' },
    'Mon identifiant': { ar: 'معرّفي', en: 'My ID', zh: '我的账号名' },
    'Choisis ton identifiant': { ar: 'اختر معرّفك', en: 'Choose your ID', zh: '选择你的账号名' },
    'Lettres, chiffres, point ou tiret, 3 à 20 caractères.': { ar: 'حروف لاتينية وأرقام ونقطة أو شرطة، من 3 إلى 20 حرفًا.', en: 'Letters, digits, dot or dash, 3 to 20 characters.', zh: '字母、数字、点或连字符，3 到 20 个字符。' },
    'Continuer': { ar: 'متابعة', en: 'Continue', zh: '继续' },
    'Retour': { ar: 'رجوع', en: 'Back', zh: '返回' },
    'Fermer': { ar: 'إغلاق', en: 'Close', zh: '关闭' },
    'Dessine ton schéma (au moins 6 points)': { ar: 'ارسم نقشك (6 نقاط على الأقل)', en: 'Draw your pattern (at least 6 dots)', zh: '画出你的图案（至少 6 个点）' },
    'Dessine-le une deuxième fois': { ar: 'ارسمه مرة ثانية', en: 'Draw it a second time', zh: '再画一次' },
    'Dessine ton schéma': { ar: 'ارسم نقشك', en: 'Draw your pattern', zh: '画出你的图案' },
    'Trop court : au moins 6 points.': { ar: 'قصير جدًا: 6 نقاط على الأقل.', en: 'Too short: at least 6 dots.', zh: '太短：至少 6 个点。' },
    'Les deux schémas sont différents. Recommence.': { ar: 'النقشان مختلفان. أعد المحاولة.', en: 'The two patterns differ. Start again.', zh: '两次图案不一致，请重画。' },
    'Création du compte…': { ar: 'جارٍ إنشاء الحساب…', en: 'Creating the account…', zh: '正在创建账户…' },
    'Connexion…': { ar: 'جارٍ الاتصال…', en: 'Connecting…', zh: '连接中…' },
    'Compte créé ✓': { ar: 'تم إنشاء الحساب ✓', en: 'Account created ✓', zh: '账户已创建 ✓' },
    'Ajoute ton empreinte : la prochaine fois, un seul geste suffira.': { ar: 'أضف بصمتك: في المرة القادمة تكفي لمسة واحدة.', en: 'Add your fingerprint: next time, one touch is enough.', zh: '添加指纹：下次一触即可登录。' },
    'Ajouter mon empreinte': { ar: 'إضافة بصمتي', en: 'Add my fingerprint', zh: '添加我的指纹' },
    'Plus tard': { ar: 'لاحقًا', en: 'Later', zh: '以后再说' },
    'Empreinte ajoutée ✓': { ar: 'تمت إضافة البصمة ✓', en: 'Fingerprint added ✓', zh: '指纹已添加 ✓' },
    'Connecté ✓': { ar: 'تم الدخول ✓', en: 'Signed in ✓', zh: '已登录 ✓' },
    'Empreintes de mes appareils': { ar: 'بصمات أجهزتي', en: 'My devices’ fingerprints', zh: '我设备上的指纹' },
    'Aucune empreinte pour le moment.': { ar: 'لا توجد بصمة بعد.', en: 'No fingerprint yet.', zh: '暂无指纹。' },
    'Ajouter l’empreinte de cet appareil': { ar: 'إضافة بصمة هذا الجهاز', en: 'Add this device’s fingerprint', zh: '添加本设备指纹' },
    'Changer mon schéma': { ar: 'تغيير نقشي', en: 'Change my pattern', zh: '更改图案' },
    'Schéma changé ✓': { ar: 'تم تغيير النقش ✓', en: 'Pattern changed ✓', zh: '图案已更改 ✓' },
    'Me déconnecter': { ar: 'تسجيل الخروج', en: 'Sign out', zh: '退出登录' },
    'Supprimer': { ar: 'حذف', en: 'Delete', zh: '删除' },
    'Supprimer cette empreinte ?': { ar: 'حذف هذه البصمة؟', en: 'Delete this fingerprint?', zh: '删除此指纹？' },
    'Cet identifiant est déjà pris.': { ar: 'هذا المعرّف مأخوذ.', en: 'This ID is already taken.', zh: '该账号名已被占用。' },
    'Identifiant ou schéma incorrect.': { ar: 'المعرّف أو النقش غير صحيح.', en: 'Wrong ID or pattern.', zh: '账号名或图案错误。' },
    'Trop d’essais. Attends quelques minutes.': { ar: 'محاولات كثيرة. انتظر بضع دقائق.', en: 'Too many tries. Wait a few minutes.', zh: '尝试次数过多，请稍等几分钟。' },
    'Pas de connexion internet.': { ar: 'لا يوجد اتصال بالإنترنت.', en: 'No internet connection.', zh: '没有网络连接。' },
    'L’empreinte n’est pas encore activée sur le serveur.': { ar: 'البصمة غير مفعّلة بعد على الخادم.', en: 'Fingerprint is not enabled on the server yet.', zh: '服务器尚未启用指纹。' },
    'L’empreinte marche seulement sur kieda.online.': { ar: 'البصمة تعمل فقط على kieda.online.', en: 'Fingerprint only works on kieda.online.', zh: '指纹仅在 kieda.online 上可用。' },
    'Cet appareil ne gère pas l’empreinte. Utilise ton schéma.': { ar: 'هذا الجهاز لا يدعم البصمة. استعمل نقشك.', en: 'This device can’t use fingerprints. Use your pattern.', zh: '此设备不支持指纹，请使用图案。' },
    'Aucune empreinte Kieda sur cet appareil. Connecte-toi avec ton schéma, puis ajoute-la.': { ar: 'لا توجد بصمة كيدا على هذا الجهاز. ادخل بنقشك ثم أضفها.', en: 'No Kieda fingerprint on this device. Sign in with your pattern, then add it.', zh: '此设备上没有 Kieda 指纹。请先用图案登录，再添加指纹。' },
    'Cette empreinte est déjà enregistrée.': { ar: 'هذه البصمة مسجّلة من قبل.', en: 'This fingerprint is already registered.', zh: '该指纹已注册。' },
    'Trop d’empreintes : supprime un ancien appareil.': { ar: 'بصمات كثيرة: احذف جهازًا قديمًا.', en: 'Too many fingerprints: delete an old device.', zh: '指纹过多：请删除旧设备。' },
    'Réglage serveur manquant : désactive « Confirm email » dans Supabase.': { ar: 'إعداد ناقص في الخادم: عطّل «Confirm email» في Supabase.', en: 'Server setting missing: turn off “Confirm email” in Supabase.', zh: '服务器设置缺失：请在 Supabase 关闭 “Confirm email”。' },
    'Une erreur est survenue. Réessaie.': { ar: 'حدث خطأ. أعد المحاولة.', en: 'Something went wrong. Try again.', zh: '出错了，请重试。' },
    'Ton profil Alami est retrouvé, la page se recharge…': { ar: 'تم العثور على ملفك في عالمي، الصفحة تُعاد…', en: 'Your Alami profile was found, reloading…', zh: '已找到你的 Alami 资料，正在刷新…' },
    'Mon compte': { ar: 'حسابي', en: 'My account', zh: '我的账户' },
    'Connecté sur cet appareil': { ar: 'متصل على هذا الجهاز', en: 'Signed in on this device', zh: '已在本设备登录' },
    'Le même compte marche sur toutes les applis Kieda.': { ar: 'نفس الحساب يعمل على كل تطبيقات كيدا.', en: 'The same account works on every Kieda app.', zh: '同一账户适用于所有 Kieda 应用。' },
    'appareil': { ar: 'جهاز', en: 'device', zh: '设备' },
    'utilisé le': { ar: 'استُعمل في', en: 'used on', zh: '使用于' },
    'ajouté le': { ar: 'أُضيف في', en: 'added on', zh: '添加于' },
    'Effacer': { ar: 'مسح', en: 'Clear', zh: '清除' }
  };
  function lang() { var l = (document.documentElement.lang || 'fr').slice(0, 2); return D['Retour'][l] ? l : 'fr'; }
  function t(s) { var l = lang(); return l === 'fr' ? s : (D[s] && D[s][l]) || s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Supabase (chargé seulement quand on en a besoin) ---------- */
  var sb = null, loading = null, current = null, subs = [];
  function client() {
    if (sb) return Promise.resolve(sb);
    if (loading) return loading;
    loading = new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = CFG.lib; s.async = true;
      s.onload = function () {
        try {
          sb = window.supabase.createClient(CFG.url, CFG.key, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, experimental: { passkey: true } }
          });
          sb.auth.onAuthStateChange(function (ev, session) { setUser(session ? session.user : null); });
          ok(sb);
        } catch (e) { loading = null; ko(e); }
      };
      s.onerror = function () { loading = null; ko(new Error('network')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function hasStoredSession() { try { return !!localStorage.getItem(STORE_KEY); } catch (e) { return false; } }
  function setUser(u) {
    var was = current && current.id, now = u && u.id;
    current = u || null; paintBtn();
    if (was !== now) subs.forEach(function (f) { try { f(current); } catch (e) {} });
  }

  /* ---------- identifiant et schéma → identifiants techniques ---------- */
  function cleanId(s) { return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, ''); }
  function validId(s) { return /^[a-z0-9](?:[a-z0-9._-]{1,18})[a-z0-9]$/.test(s); }
  function mailOf(id) { return id + '@' + CFG.mailDomain; }
  // le schéma n'est jamais envoyé tel quel : on envoie une empreinte SHA-256 de « identifiant + schéma »
  function secretOf(id, seq) {
    var txt = 'kieda-schema-v1|' + id + '|' + CFG.grid + '|' + seq.join('-');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (b) {
      return 'ks1-' + Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  /* ---------- erreurs en langage simple ---------- */
  function say(err) {
    if (!err) return t('Une erreur est survenue. Réessaie.');
    var code = err.code || err.error_code || '', msg = String(err.message || ''), name = err.name || '';
    var inner = err.cause || err.originalError || {};
    if (name === 'NotAllowedError' || inner.name === 'NotAllowedError' || /ERROR_CEREMONY_ABORTED|cancel|not allowed|timed out/i.test(msg + (inner.message || ''))) return '';   // annulé par la personne : rien à dire
    if (name === 'SecurityError' || inner.name === 'SecurityError' || /relying party|rp ?id|not a valid domain|SecurityError/i.test(msg + (inner.message || ''))) return t('L’empreinte marche seulement sur kieda.online.');
    if (/user_already_exists|already registered|already been registered/i.test(code + msg)) return t('Cet identifiant est déjà pris.');
    if (/invalid_credentials|invalid login/i.test(code + msg)) return t('Identifiant ou schéma incorrect.');
    if (/passkey_disabled/.test(code)) return t('L’empreinte n’est pas encore activée sur le serveur.');
    if (/webauthn_credential_not_found/.test(code)) return t('Aucune empreinte Kieda sur cet appareil. Connecte-toi avec ton schéma, puis ajoute-la.');
    if (/webauthn_credential_exists/.test(code)) return t('Cette empreinte est déjà enregistrée.');
    if (/too_many_passkeys/.test(code)) return t('Trop d’empreintes : supprime un ancien appareil.');
    if (/email_not_confirmed/.test(code)) return t('Réglage serveur manquant : désactive « Confirm email » dans Supabase.');
    if (/rate|429|too many/i.test(code + msg) || err.status === 429) return t('Trop d’essais. Attends quelques minutes.');
    if (/WebAuthn/i.test(msg) && /support/i.test(msg)) return t('Cet appareil ne gère pas l’empreinte. Utilise ton schéma.');
    if (/network|fetch|Failed to fetch|load failed/i.test(msg) || !navigator.onLine) return t('Pas de connexion internet.');
    return t('Une erreur est survenue. Réessaie.');
  }
  function canFinger() { return !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext); }
  function onKieda() { var h = location.hostname; return h === CFG.rpDomain || h.slice(-(CFG.rpDomain.length + 1)) === '.' + CFG.rpDomain || h === 'localhost' || h === '127.0.0.1'; }

  /* ---------- lien avec le profil Alami (le même profil sur tous les appareils) ---------- */
  function linkAlami(u, fresh) {
    var A = window.AalamiStore; if (!A || !u || !A.uid) return false;
    var meta = (u.user_metadata || {}).alami_uid, local = A.uid();
    if (meta && meta !== local) {
      if (A.setUid) A.setUid(meta); else try { localStorage.setItem('aalami-uid', meta); } catch (e) {}
      toast(t('Ton profil Alami est retrouvé, la page se recharge…'));
      setTimeout(function () { location.reload(); }, 900);
      return true;
    }
    if (!meta && local && fresh) sb.auth.updateUser({ data: { alami_uid: local } }).catch(function () {});
    return false;
  }

  /* ---------- styles ---------- */
  var CSS = '' +
    '.kc-btn{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:#ffffff26;color:#fff;display:grid;place-items:center;cursor:pointer;position:relative;padding:0}' +
    '.kc-btn svg{width:21px;height:21px}.kc-btn.on::after{content:"";position:absolute;right:2px;bottom:2px;width:10px;height:10px;border-radius:50%;background:#3fd17a;box-shadow:0 0 0 2px #163683}' +
    '.kc-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(6,14,40,.62);display:grid;place-items:center;padding:14px;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    '.kc-card{width:min(400px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:linear-gradient(160deg,#132f7a,#0d2457 70%);color:#fff;border:2px solid #d9b45a;border-radius:22px;padding:20px 18px 16px;box-shadow:0 20px 60px rgba(0,0,0,.45);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.kc-card h2{margin:0 0 4px;font-size:20px;color:#f3d68c;display:flex;align-items:center;gap:9px}.kc-card h2 svg{width:24px;height:24px}' +
    '.kc-card p{margin:6px 0 14px;color:#dbe4ff}.kc-sm{font-size:13px;color:#b9c6ef}' +
    '.kc-b{display:flex;width:100%;align-items:center;justify-content:center;gap:10px;min-height:48px;margin:8px 0;border-radius:14px;border:1px solid #d9b45a;background:#ffffff14;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;padding:0 14px}' +
    '.kc-b svg{width:24px;height:24px;flex:none}.kc-b.gold{background:linear-gradient(180deg,#f6dd8e,#d4a73d);color:#2b1d00;border-color:#f3d68c}' +
    '.kc-b.link{border:0;background:none;color:#f3d68c;text-decoration:underline;min-height:36px}.kc-b:disabled{opacity:.55;cursor:default}' +
    '.kc-in{width:100%;box-sizing:border-box;min-height:46px;border-radius:12px;border:1px solid #d9b45a;background:#0a1c49;color:#fff;font:600 16px system-ui,sans-serif;padding:0 12px;margin:4px 0}' +
    '.kc-in::placeholder{color:#8fa0d6}.kc-lbl{font-size:13px;color:#f3d68c;font-weight:600}' +
    '.kc-msg{min-height:20px;margin:8px 0 0;font-size:14px;color:#ffd6d6;text-align:center}.kc-msg.ok{color:#a9f0c4}' +
    '.kc-pad{display:block;margin:6px auto 2px;width:min(260px,72vw);height:auto;touch-action:none;-webkit-user-select:none;user-select:none;cursor:pointer}' +
    '.kc-pad .d{fill:#e9c46a}.kc-pad .h{fill:#e9c46a33}.kc-pad .d.on{fill:#fff3c4}.kc-pad .ln{stroke:#f3d68c;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;fill:none;opacity:.9}' +
    '.kc-pad.bad .ln{stroke:#ff8a8a}.kc-pad.bad .d.on{fill:#ff8a8a}' +
    '.kc-row{display:flex;gap:8px}.kc-row .kc-b{flex:1}' +
    '.kc-dev{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid #ffffff2a;border-radius:12px;margin:6px 0;background:#ffffff0d}' +
    '.kc-dev b{display:block}.kc-dev small{color:#b9c6ef}.kc-dev button{margin-inline-start:auto;border:0;background:#ffffff1f;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;flex:none}' +
    '.kc-id{display:inline-block;background:#ffffff1a;border:1px solid #d9b45a;border-radius:10px;padding:2px 10px;font-weight:700;color:#f3d68c}' +
    '.kc-x{position:absolute;top:10px;inset-inline-end:10px;border:0;background:#ffffff1f;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px}' +
    '.kc-card{position:relative}.kc-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147482500;background:#0d2457;color:#fff;border:1px solid #d9b45a;border-radius:14px;padding:10px 16px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)}';
  function css() { if (document.getElementById('kcCss')) return; var s = document.createElement('style'); s.id = 'kcCss'; s.textContent = CSS; document.head.appendChild(s); }

  var IC = {
    user: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.3-8 5.2V21h16v-1.8c0-2.9-3.6-5.2-8-5.2Z"/></svg>',
    finger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.2A7.5 7.5 0 0 1 19.5 11v1.5"/><path d="M4.5 9.5A7.6 7.6 0 0 0 4.5 14"/><path d="M8 18.5c1-1.8 1.5-3.8 1.5-6a2.5 2.5 0 0 1 5 0c0 1-.1 2-.3 3"/><path d="M12 12.5c0 3.2-.9 6.1-2.6 8.4"/><path d="M17 12.5c0 2.6-.5 5-1.4 7.2"/><path d="M7 11.8a5 5 0 0 1 10-.3"/><path d="M13.6 21c.5-1.2.9-2.5 1.1-3.8"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M5 5 12 12 19 5M12 12v7" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>'
  };

  /* ---------- bouton dans l'en-tête ---------- */
  var btn = null;
  function paintBtn() {
    if (!btn) return;
    btn.classList.toggle('on', !!current);
    var l = current ? t('Mon compte') + ' · ' + idOf(current) : t('Mon compte Kieda');
    btn.title = l; btn.setAttribute('aria-label', l);
  }
  function idOf(u) { return (u && ((u.user_metadata || {}).kieda_id || String(u.email || '').split('@')[0])) || ''; }
  function mount(parent, before) {
    css();
    if (btn && btn.isConnected) return btn;
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'kc-btn'; btn.id = 'kcBtn'; btn.setAttribute('data-notr', '');
    btn.innerHTML = IC.user;
    btn.addEventListener('click', function () { open(); });
    if (parent) parent.insertBefore(btn, before || null);
    paintBtn();
    return btn;
  }

  /* ---------- petit message ---------- */
  function toast(s) {
    if (!s) return; css();
    var d = document.createElement('div'); d.className = 'kc-toast'; d.setAttribute('role', 'status'); d.textContent = s;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200);
  }

  /* ---------- grille de schéma 4×4 ---------- */
  function pad(onDone) {
    var N = CFG.grid, S = 100, M = 50, R = 9, HIT = 30, size = M * 2 + S * (N - 1);
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size); svg.setAttribute('class', 'kc-pad');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', t('Dessine ton schéma'));
    var line = document.createElementNS(ns, 'polyline'); line.setAttribute('class', 'ln'); svg.appendChild(line);
    var dots = [];
    for (var i = 0; i < N * N; i++) {
      var cx = M + (i % N) * S, cy = M + Math.floor(i / N) * S;
      var h = document.createElementNS(ns, 'circle'); h.setAttribute('class', 'h'); h.setAttribute('cx', cx); h.setAttribute('cy', cy); h.setAttribute('r', 22); svg.appendChild(h);
      var c = document.createElementNS(ns, 'circle'); c.setAttribute('class', 'd'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', R); svg.appendChild(c);
      dots.push({ x: cx, y: cy, el: c });
    }
    var seq = [], drawing = false, tip = null;
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * size / r.width, y: (e.clientY - r.top) * size / r.height }; }
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var x = a % b; a = b; b = x; } return a; }
    function add(k) {
      if (seq.indexOf(k) >= 0) return;
      if (seq.length) {   // comme sur un téléphone : un point survolé entre deux points est pris aussi
        var a = seq[seq.length - 1], ax = a % N, ay = Math.floor(a / N), bx = k % N, by = Math.floor(k / N), dx = bx - ax, dy = by - ay, g = gcd(dx, dy);
        for (var s = 1; s < g; s++) { var m = (ay + dy / g * s) * N + (ax + dx / g * s); if (seq.indexOf(m) < 0) { seq.push(m); dots[m].el.classList.add('on'); } }
      }
      seq.push(k); dots[k].el.classList.add('on');
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    }
    function hit(p) { for (var i = 0; i < dots.length; i++) { var dx = dots[i].x - p.x, dy = dots[i].y - p.y; if (dx * dx + dy * dy <= HIT * HIT) return i; } return -1; }
    function paint() {
      var pts = seq.map(function (k) { return dots[k].x + ',' + dots[k].y; });
      if (drawing && tip && seq.length) pts.push(tip.x + ',' + tip.y);
      line.setAttribute('points', pts.join(' '));
    }
    function reset() { seq = []; tip = null; dots.forEach(function (d) { d.el.classList.remove('on'); }); svg.classList.remove('bad'); paint(); }
    svg.addEventListener('pointerdown', function (e) {
      e.preventDefault(); reset(); drawing = true;
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      var p = pt(e), k = hit(p); if (k >= 0) add(k); tip = p; paint();
    });
    svg.addEventListener('pointermove', function (e) {
      if (!drawing) return; e.preventDefault();
      var p = pt(e), k = hit(p); if (k >= 0) add(k); tip = p; paint();
    });
    function end() { if (!drawing) return; drawing = false; tip = null; paint(); if (seq.length) onDone(seq.slice(), api); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    var api = {
      el: svg, reset: reset,
      bad: function () { svg.classList.add('bad'); setTimeout(reset, 900); },
      // pour les tests automatiques et l'accessibilité clavier
      draw: function (list) { reset(); list.forEach(add); paint(); onDone(seq.slice(), api); }
    };
    return api;
  }

  /* ---------- fenêtre ---------- */
  var ov = null, card = null, busy = false;
  function close() { if (ov) { ov.remove(); ov = null; card = null; } document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function shell(html) {
    css();
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'kc-ov'; ov.id = 'kcBox'; ov.setAttribute('data-notr', '');
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.addEventListener('click', function (e) { if (e.target === ov && !busy) close(); });
      card = document.createElement('div'); card.className = 'kc-card'; ov.appendChild(card);
      document.body.appendChild(ov); document.addEventListener('keydown', onKey);
    }
    var d = lang() === 'ar' ? 'rtl' : 'ltr'; card.setAttribute('dir', d);
    card.innerHTML = '<button type="button" class="kc-x" aria-label="' + esc(t('Fermer')) + '">✕</button>' + html;
    card.querySelector('.kc-x').onclick = function () { if (!busy) close(); };
    return card;
  }
  function msg(s, ok) { var m = card && card.querySelector('.kc-msg'); if (m) { m.textContent = s || ''; m.classList.toggle('ok', !!ok); } }
  function lock(on) { busy = on; if (card) card.querySelectorAll('button,input').forEach(function (b) { if (!b.classList.contains('kc-x')) b.disabled = on; }); }
  function head(title) { return '<h2>' + IC.user + esc(title) + '</h2>'; }

  function open() {
    css();
    if (current) return showMe();
    shell(head(t('Mon compte Kieda')) + '<p class="kc-sm">' + esc(t('Un seul compte pour toutes les applis Kieda. Sans e-mail, sans numéro.')) + '</p>' +
      (canFinger() ? '<button type="button" class="kc-b gold" data-a="finger">' + IC.finger + esc(t('Me connecter avec mon empreinte')) + '</button>' : '') +
      '<button type="button" class="kc-b" data-a="schema">' + IC.grid + esc(t('Me connecter avec mon schéma')) + '</button>' +
      '<button type="button" class="kc-b link" data-a="create">' + esc(t('Créer mon compte')) + '</button><div class="kc-msg" aria-live="polite"></div>');
    card.querySelector('[data-a=schema]').onclick = loginSchema;
    card.querySelector('[data-a=create]').onclick = function () { createId(); };
    var f = card.querySelector('[data-a=finger]'); if (f) f.onclick = loginFinger;
    // la session déjà présente se charge en arrière-plan
    client().catch(function () {});
  }

  function loginFinger() {
    if (!onKieda()) { msg(t('L’empreinte marche seulement sur kieda.online.')); return; }
    lock(true); msg(t('Connexion…'), true);
    client().then(function (c) { return c.auth.signInWithPasskey(); }).then(function (r) {
      lock(false);
      // annulé ou aucune empreinte Kieda sur ce téléphone (le navigateur ne fait pas la différence) : on explique quoi faire
      if (r.error) { msg(say(r.error) || t('Aucune empreinte Kieda sur cet appareil. Connecte-toi avec ton schéma, puis ajoute-la.')); return; }
      done(r.data.user, t('Connecté ✓'));
    }).catch(function (e) { lock(false); msg(say(e) || t('Aucune empreinte Kieda sur cet appareil. Connecte-toi avec ton schéma, puis ajoute-la.')); });
  }

  function loginSchema() {
    shell(head(t('Me connecter avec mon schéma')) +
      '<label class="kc-lbl" for="kcId">' + esc(t('Mon identifiant')) + '</label><input class="kc-in" id="kcId" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr">' +
      '<p class="kc-sm" style="text-align:center;margin:10px 0 0">' + esc(t('Dessine ton schéma')) + '</p><div id="kcPad"></div><div class="kc-msg" aria-live="polite"></div>' +
      '<button type="button" class="kc-b link" data-a="back">' + esc(t('Retour')) + '</button>');
    var inp = card.querySelector('#kcId');
    try { inp.value = localStorage.getItem('kieda-last-id') || ''; } catch (e) {}
    card.querySelector('[data-a=back]').onclick = open;
    var p = pad(function (seq, P) {
      var id = cleanId(inp.value);
      if (!validId(id)) { P.bad(); msg(t('Lettres, chiffres, point ou tiret, 3 à 20 caractères.')); inp.focus(); return; }
      if (seq.length < CFG.minDots) { P.bad(); msg(t('Trop court : au moins 6 points.')); return; }
      lock(true); msg(t('Connexion…'), true);
      Promise.all([client(), secretOf(id, seq)]).then(function (a) {
        return a[0].auth.signInWithPassword({ email: mailOf(id), password: a[1] });
      }).then(function (r) {
        lock(false);
        if (r.error) { P.bad(); msg(say(r.error)); return; }
        try { localStorage.setItem('kieda-last-id', id); } catch (e) {}
        done(r.data.user, t('Connecté ✓'), true);
      }).catch(function (e) { lock(false); P.bad(); msg(say(e)); });
    });
    card.querySelector('#kcPad').appendChild(p.el);
    if (!inp.value) inp.focus();
  }

  function suggestId() {
    try {
      var n = (window.KiedaCompte.suggestName && window.KiedaCompte.suggestName()) || localStorage.getItem('pair_name') || '';
      return cleanId(n).slice(0, 20);
    } catch (e) { return ''; }
  }

  function createId(prefill) {
    shell(head(t('Créer mon compte')) +
      '<label class="kc-lbl" for="kcId">' + esc(t('Choisis ton identifiant')) + '</label><input class="kc-in" id="kcId" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" maxlength="20">' +
      '<p class="kc-sm">' + esc(t('Lettres, chiffres, point ou tiret, 3 à 20 caractères.')) + '</p>' +
      '<button type="button" class="kc-b gold" data-a="next">' + esc(t('Continuer')) + '</button><div class="kc-msg" aria-live="polite"></div>' +
      '<button type="button" class="kc-b link" data-a="back">' + esc(t('Retour')) + '</button>');
    var inp = card.querySelector('#kcId');
    inp.value = prefill || suggestId();
    card.querySelector('[data-a=back]').onclick = open;
    function next() { var id = cleanId(inp.value); inp.value = id; if (!validId(id)) { msg(t('Lettres, chiffres, point ou tiret, 3 à 20 caractères.')); inp.focus(); return; } createSchema(id); }
    card.querySelector('[data-a=next]').onclick = next;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') next(); });
    inp.focus();
  }

  function createSchema(id, changing) {
    var first = null;
    var title = changing ? t('Changer mon schéma') : t('Créer mon compte');
    shell(head(title) + '<p style="text-align:center;margin:4px 0 0"><span class="kc-id" dir="ltr">' + esc(id) + '</span></p>' +
      '<p class="kc-sm" id="kcStep" style="text-align:center;margin:10px 0 0">' + esc(t('Dessine ton schéma (au moins 6 points)')) + '</p><div id="kcPad"></div><div class="kc-msg" aria-live="polite"></div>' +
      '<button type="button" class="kc-b link" data-a="back">' + esc(t('Retour')) + '</button>');
    card.querySelector('[data-a=back]').onclick = function () { if (changing) showMe(); else createId(id); };
    var step = card.querySelector('#kcStep');
    var p = pad(function (seq, P) {
      if (seq.length < CFG.minDots) { P.bad(); msg(t('Trop court : au moins 6 points.')); return; }
      if (!first) { first = seq; msg(''); step.textContent = t('Dessine-le une deuxième fois'); setTimeout(P.reset, 250); return; }
      if (first.join('-') !== seq.join('-')) { first = null; P.bad(); step.textContent = t('Dessine ton schéma (au moins 6 points)'); msg(t('Les deux schémas sont différents. Recommence.')); return; }
      lock(true); msg(changing ? t('Connexion…') : t('Création du compte…'), true);
      Promise.all([client(), secretOf(id, seq)]).then(function (a) {
        var c = a[0], pw = a[1];
        if (changing) return c.auth.updateUser({ password: pw }).then(function (r) { lock(false); if (r.error) { P.bad(); msg(say(r.error)); return; } toast(t('Schéma changé ✓')); showMe(); });
        var local = window.AalamiStore && window.AalamiStore.uid ? window.AalamiStore.uid() : '';
        return c.auth.signUp({ email: mailOf(id), password: pw, options: { data: { kieda_id: id, alami_uid: local || undefined, app: location.hostname } } }).then(function (r) {
          lock(false);
          if (r.error) { P.bad(); msg(say(r.error)); return; }
          // compte déjà existant : Supabase peut répondre « ok » sans identité → identifiant pris
          if (r.data && r.data.user && Array.isArray(r.data.user.identities) && !r.data.user.identities.length) { P.bad(); msg(t('Cet identifiant est déjà pris.')); return; }
          if (!r.data || !r.data.session) { P.bad(); msg(t('Réglage serveur manquant : désactive « Confirm email » dans Supabase.')); return; }
          try { localStorage.setItem('kieda-last-id', id); } catch (e) {}
          setUser(r.data.user);
          offerFinger(true);
        });
      }).catch(function (e) { lock(false); P.bad(); msg(say(e)); });
    });
    card.querySelector('#kcPad').appendChild(p.el);
  }

  function offerFinger(isNew) {
    if (!canFinger() || !onKieda()) { done(current, isNew ? t('Compte créé ✓') : t('Connecté ✓'), true); return; }
    shell(head(isNew ? t('Compte créé ✓') : t('Ajouter mon empreinte')) +
      '<p>' + esc(t('Ajoute ton empreinte : la prochaine fois, un seul geste suffira.')) + '</p>' +
      '<button type="button" class="kc-b gold" data-a="add">' + IC.finger + esc(t('Ajouter mon empreinte')) + '</button>' +
      '<button type="button" class="kc-b link" data-a="later">' + esc(t('Plus tard')) + '</button><div class="kc-msg" aria-live="polite"></div>');
    card.querySelector('[data-a=later]').onclick = function () { done(current, isNew ? t('Compte créé ✓') : '', true); };
    card.querySelector('[data-a=add]').onclick = function () {
      addFinger().then(function (ok) { if (ok) done(current, t('Empreinte ajoutée ✓'), true); });
    };
  }

  function addFinger() {
    if (!onKieda()) { msg(t('L’empreinte marche seulement sur kieda.online.')); return Promise.resolve(false); }
    lock(true); msg(t('Connexion…'), true);
    return client().then(function (c) { return c.auth.registerPasskey(); }).then(function (r) {
      lock(false);
      if (r.error) { msg(say(r.error)); return false; }
      return true;
    }).catch(function (e) { lock(false); msg(say(e)); return false; });
  }

  function done(u, text, fresh) {
    close(); if (text) toast(text);
    if (u) linkAlami(u, fresh);
  }

  function showMe() {
    if (!current) return open();
    var id = idOf(current);
    shell(head(t('Mon compte')) +
      '<p style="margin:2px 0 4px"><span class="kc-id" dir="ltr">' + esc(id) + '</span></p><p class="kc-sm" style="margin-top:4px">' + esc(t('Connecté sur cet appareil')) + ' · ' + esc(t('Le même compte marche sur toutes les applis Kieda.')) + '</p>' +
      '<div class="kc-lbl" style="margin-top:12px">' + esc(t('Empreintes de mes appareils')) + '</div><div id="kcDevs"><p class="kc-sm">…</p></div>' +
      (canFinger() ? '<button type="button" class="kc-b gold" data-a="add">' + IC.finger + esc(t('Ajouter l’empreinte de cet appareil')) + '</button>' : '') +
      '<button type="button" class="kc-b" data-a="schema">' + IC.grid + esc(t('Changer mon schéma')) + '</button>' +
      '<button type="button" class="kc-b link" data-a="out">' + esc(t('Me déconnecter')) + '</button><div class="kc-msg" aria-live="polite"></div>');
    var a = card.querySelector('[data-a=add]');
    if (a) a.onclick = function () { addFinger().then(function (ok) { if (ok) { toast(t('Empreinte ajoutée ✓')); showMe(); } }); };
    card.querySelector('[data-a=schema]').onclick = function () { createSchema(id, true); };
    card.querySelector('[data-a=out]').onclick = function () {
      lock(true);
      client().then(function (c) { return c.auth.signOut(); }).then(function () { lock(false); setUser(null); close(); })
        .catch(function (e) { lock(false); msg(say(e)); });
    };
    listDevices();
  }

  function fmtDate(s) { try { return new Date(s).toLocaleDateString(document.documentElement.lang || 'fr', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function listDevices() {
    client().then(function (c) { return c.auth.passkey.list(); }).then(function (r) {
      var box = card && card.querySelector('#kcDevs'); if (!box) return;
      var list = (r && r.data) || [];
      if (r && r.error) { box.innerHTML = '<p class="kc-sm">' + esc(say(r.error)) + '</p>'; return; }
      if (!list.length) { box.innerHTML = '<p class="kc-sm">' + esc(t('Aucune empreinte pour le moment.')) + '</p>'; return; }
      box.innerHTML = list.map(function (k) {
        var when = k.last_used_at ? t('utilisé le') + ' ' + fmtDate(k.last_used_at) : t('ajouté le') + ' ' + fmtDate(k.created_at);
        return '<div class="kc-dev">' + IC.finger.replace('<svg ', '<svg width="22" height="22" ') + '<span><b dir="auto">' + esc(k.friendly_name || t('appareil')) + '</b><small>' + esc(when) + '</small></span><button type="button" data-del="' + esc(k.id) + '" aria-label="' + esc(t('Supprimer')) + '">✕</button></div>';
      }).join('');
      box.querySelectorAll('[data-del]').forEach(function (b) {
        b.onclick = function () {
          if (!confirm(t('Supprimer cette empreinte ?'))) return;
          lock(true);
          sb.auth.passkey.delete({ passkeyId: b.getAttribute('data-del') }).then(function (r) { lock(false); if (r && r.error) { msg(say(r.error)); return; } listDevices(); })
            .catch(function (e) { lock(false); msg(say(e)); });
        };
      });
    }).catch(function (e) { var box = card && card.querySelector('#kcDevs'); if (box) box.innerHTML = '<p class="kc-sm">' + esc(say(e)) + '</p>'; });
  }

  /* ---------- démarrage : si une session existe, on la reprend sans rien demander ---------- */
  function boot() {
    if (!hasStoredSession()) return;
    client().then(function (c) { return c.auth.getSession(); }).then(function (r) {
      var s = r && r.data && r.data.session; setUser(s ? s.user : null);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.KiedaCompte = {
    mount: mount, open: open, close: close,
    user: function () { return current; },
    id: function () { return idOf(current); },
    onChange: function (f) { if (typeof f === 'function') subs.push(f); },
    // pour les tests
    _cfg: CFG, _secretOf: secretOf, _cleanId: cleanId
  };
})();
