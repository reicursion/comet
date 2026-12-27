// Sign-in, saving and syncing with Firebase, in the same account and database as Orbit. The screens only use what is on Store.
// Everything sits under users/<your id>, where Orbit's rules let nobody else in. Comet writes only its own comet* collections,
// plus study time (studies) and a Notion subject you start using (subjects), both exactly as Orbit writes them.
(function () {
  const LISTS = ['subjects', 'cometDecks', 'cometTests', 'cometPapers'], DOCS = ['prefs/main', 'prefs/school', 'prefs/link', 'prefs/study', 'prefs/countdown', 'cometPrefs/main'];
  let auth, db, base, changed = () => {}, stops = [], kept = false, pending = 0;
  const failed = [], pics = new Map();
  const Store = { state: 'opening', stage: 'start', slow: false, error: null, email: '', lists: {}, docs: {}, start, put, remove, retry, pic, savePic, dropPic, all, swap, signIn, signUp, forgot, signOut, busy: () => pending > 0, kept: () => kept };
  window.Store = Store;
  const reset = () => { LISTS.forEach((c) => { Store.lists[c] = new Map(); }); DOCS.forEach((d) => { Store.docs[d] = {}; }); pics.clear(); };
  reset();
  const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v);
  // null inside a patch removes that field, at any depth.
  const merge = (old, p) => { const out = { ...old }; for (const k in p) if (p[k] === null) delete out[k]; else out[k] = isMap(p[k]) ? merge(isMap(out[k]) ? out[k] : {}, p[k]) : p[k]; return out; };
  const wire = (p) => { const out = {}; for (const k in p) out[k] = p[k] === null ? firebase.firestore.FieldValue.delete() : isMap(p[k]) ? wire(p[k]) : p[k]; return out; };
  const show = (col, id, f) => { if (Store.lists[col]) { const m = new Map(Store.lists[col]), v = f(m.get(id)); v ? m.set(id, v) : m.delete(id); Store.lists[col] = m; } else if (Store.docs[col + '/' + id]) Store.docs[col + '/' + id] = f(Store.docs[col + '/' + id]) || {}; };

  // Several changes that belong together are saved together: [[col, id, patch], ...], where patch null removes the entry.
  // Answers can be saved faster than Firebase repeats them back, so what is on the screen isn't replaced by an older copy while a save is on its way.
  const saving = {}, held = {}, settle = (c) => { if (!--saving[c] && held[c]) { const f = held[c]; held[c] = null; f(); } };
  function put(...args) {
    const list = Array.isArray(args[0]) ? args[0] : [args]; list.forEach(([col, id, p]) => show(col, id, (old) => p && merge(old, p)));
    write(() => { const b = db.batch(); list.forEach(([col, id, p]) => { const at = base.collection(col).doc(id); p ? b.set(at, wire(p), { merge: true }) : b.delete(at); }); return b.commit(); }, [...new Set(list.map((x) => x[0]))]); changed();
  }
  function remove(col, id) { put(col, id, null); }
  function write(go, cols = []) {
    pending++; cols.forEach((c) => { saving[c] = (saving[c] || 0) + 1; }); const over = () => { pending--; cols.forEach(settle); };
    go().then(() => { over(); if (!failed.length) Store.error = null; changed(); }, (e) => { over(); failed.push(go); Store.error = e?.code === 'resource-exhausted' ? 'full' : 'unsaved'; changed(); });
  }
  function retry() { const again = failed.splice(0); Store.error = null; again.forEach((go) => write(go)); changed(); }

  // Pictures are fetched only when a card shows one, and from this device when it is already here.
  async function pic(id) {
    if (pics.has(id)) return pics.get(id); const at = base.collection('cometPics').doc(id);
    let s = await at.get({ source: 'cache' }).catch(() => null); if (!s?.exists) s = await at.get();
    const img = s.exists ? s.data().img : ''; pics.set(id, img); return img;
  }
  function savePic(id, img) { pics.set(id, img); write(() => base.collection('cometPics').doc(id).set({ img, t: Date.now() })); }
  function dropPic(id) { write(() => base.collection('cometPics').doc(id).delete()); }

  const MINE = ['cometDecks', 'cometTests', 'cometPapers', 'cometPrefs', 'cometPics'];
  async function all() { const out = {}; for (const c of MINE) out[c] = (await base.collection(c).get({ source: 'server' })).docs.map((d) => ({ id: d.id, ...d.data() })); return out; }
  // Brings a saved copy back. It adds and overwrites what the copy holds, and removes nothing.
  async function swap(copy) {
    const list = MINE.flatMap((c) => (Array.isArray(copy[c]) ? copy[c] : []).filter((x) => x && typeof x.id === 'string' && x.id).map(({ id, ...d }) => [c, id, d]));
    let b = db.batch(), n = 0, size = 0;
    for (const [c, id, d] of list) { const s = JSON.stringify(d).length; if (n && (n >= 200 || size + s > 5e6)) { await b.commit(); b = db.batch(); n = size = 0; } b.set(base.collection(c).doc(id), d); n++; size += s; }
    if (n) await b.commit(); pics.clear(); return list.length;
  }

  function open(user) {
    stops.forEach((f) => f()); stops = []; reset(); Store.email = user.email; Store.state = 'opening'; base = db.collection('users').doc(user.uid);
    const waiting = new Set([...LISTS, ...DOCS]), slow = setTimeout(() => { Store.slow = true; changed(); }, 10000);
    const here = (k) => { waiting.delete(k); if (!waiting.size && Store.state === 'opening') { clearTimeout(slow); Store.slow = false; Store.state = 'ready'; } changed(); };
    const lost = () => { clearTimeout(slow); if (auth.currentUser) Store.state = 'lost'; changed(); };
    LISTS.forEach((c) => stops.push(base.collection(c).onSnapshot((s) => { const take = () => { Store.lists[c] = new Map(s.docs.map((d) => [d.id, d.data()])); here(c); }; if (saving[c] && Store.state === 'ready') held[c] = take; else { held[c] = null; take(); } }, lost)));
    DOCS.forEach((k) => stops.push(base.collection(k.split('/')[0]).doc(k.split('/')[1]).onSnapshot((s) => { Store.docs[k] = s.data() || {}; here(k); }, lost)));
    changed();
  }

  function flag(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { return null; } }
  async function setup() { // Firebase's public setup values. deploy.sh leaves a copy beside the app.
    let r = await fetch('/config.json').catch(() => null); if (!r?.ok || !/json/.test(r.headers.get('content-type') || '')) r = await fetch('/__/firebase/init.json'); if (!r.ok) throw 0; return r.json();
  }
  Store.setup = setup;
  async function start(onChange) {
    changed = onChange;
    try {
      Store.stage = 'setup file';
      const { authDomain, ...conf } = await setup(), app = firebase.initializeApp(conf);
      auth = app.auth(); db = app.firestore(); auth._delegate._popupRedirectResolver = null; // only email and password, so Google's pop-up file isn't needed
      if (location.hostname === 'localhost') { auth.useEmulator('http://localhost:9099', { disableWarnings: true }); db.useEmulator('localhost', 8080); }
      // iPhone storage can occasionally freeze. If it does, open once without the offline copy instead of waiting forever.
      Store.stage = 'device storage'; const plain = flag('plain'); flag('plain', null);
      if (!plain) {
        const got = await Promise.race([db.enablePersistence({ synchronizeTabs: true }).then(() => 'yes', () => 'no'), new Promise((r) => setTimeout(() => r('stuck'), 7000))]);
        if (got === 'stuck') { flag('plain', '1'); return location.reload(); } kept = got === 'yes';
      }
      Store.stage = 'sign-in';
      auth.onAuthStateChanged((u) => { Store.stage = 'cards'; if (u) open(u); else { stops.forEach((f) => f()); stops = []; base = null; reset(); Store.state = 'signedout'; changed(); } });
    } catch { Store.state = 'offline'; changed(); }
  }
  function signIn(email, pass) { return auth.signInWithEmailAndPassword(email, pass); }
  function signUp(email, pass) { return auth.createUserWithEmailAndPassword(email, pass); }
  function forgot(email) { return auth.sendPasswordResetEmail(email); }
  // Signing out also clears the copy kept on this device, so it waits until everything is synced.
  async function signOut() {
    if (pending) return false; stops.forEach((f) => f()); stops = [];
    await auth.signOut(); await db.terminate(); await db.clearPersistence().catch(() => {}); try { sessionStorage.removeItem('notes'); } catch { /* fine */ } location.hash = ''; location.reload(); return true;
  }
})();
