// Shows Comet with sample entries and no account, to try it on a practice iPhone with an old iOS. Each page that opens reports what went wrong.
// node tests/old-phone.js 5055, then open http://localhost:5055/?screen=…
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../web/public');
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain' };
// Runs in the page, before the app's own files: a store in memory, and a note of everything that goes wrong.
const STORE = `(${function () {
  let changed = () => {};
  const merge = (old, p) => { const out = { ...old }; for (const k in p) if (p[k] === null) delete out[k]; else out[k] = p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) ? merge(out[k] || {}, p[k]) : p[k]; return out; };
  const S = window.Store = { state: 'ready', stage: '', slow: false, error: null, email: 'you@example.com', lists: {}, docs: {}, start(f) { changed = f; f(); }, put(...a) { (Array.isArray(a[0]) ? a[0] : [a]).forEach(([c, i, p]) => { if (S.lists[c]) { const m = new Map(S.lists[c]); p ? m.set(i, merge(m.get(i), p)) : m.delete(i); S.lists[c] = m; } else S.docs[c + '/' + i] = p ? merge(S.docs[c + '/' + i], p) : {}; }); changed(); }, remove(c, i) { S.put(c, i, null); }, retry() {}, pic: async () => '', savePic() {}, dropPic() {}, all: async () => ({}), swap: async () => 0, signOut() {}, busy: () => false, kept: () => true };
  ['subjects', 'cometDecks', 'cometTests', 'cometPapers'].forEach((c) => { S.lists[c] = new Map(); }); ['prefs/main', 'prefs/school', 'prefs/link', 'prefs/study', 'prefs/countdown', 'cometPrefs/main'].forEach((d) => { S.docs[d] = {}; });
  window.practice = (shown) => {
    const now = Date.now(), cards = Object.fromEntries([['Serotonin', 'Mainly regulates mood, sleep, and appetite'], ['Dopamine', 'Involved in reward and motivation'], ['GABA', 'The main inhibitory neurotransmitter'], ['Glutamate', 'The main excitatory neurotransmitter'], ['Endorphins', 'Dull pain and lift mood']].map(([t, m], i) => ['b' + i, { t, m, ...(i < 3 ? { s: 6, d: 5, l: now - 2 * 864e5, due: now - 864e5, r: 3, x: 0 } : {}) }]));
    S.put([['subjects', 'ap', { n: 'Abnormal Psychology', c: 'pink', t: 1 }], ['subjects', 'st', { n: 'Statistics', c: 'blue', t: 2 }], ['cometDecks', 'm4', { sub: 'ap', n: '4. Brain chemicals', o: 1, cards }], ['cometTests', 't1', { n: 'Midterm', sub: 'ap', d: C.addDays(today(), 9), mods: ['m4'], t: 1 }]]);
    const round = { flash: 'cards', quiz: 'quiz', match: 'match' }[shown]; if (round) startRound('m:m4', round); else go({ start: '', subject: 's/ap', module: 'm/m4' }[shown] ?? shown);
  };
}})()`;
const WATCH = `(${function () {
  const bad = []; addEventListener('error', (e) => bad.push(e.message ? e.message + ' ' + e.filename + ':' + e.lineno : 'Could not load ' + e.target.src), true); addEventListener('unhandledrejection', (e) => bad.push('Promise: ' + (e.reason?.message || e.reason)));
  addEventListener('load', () => setTimeout(() => {
    const shown = new URLSearchParams(location.search).get('screen') || 'start';
    try { window.practice(shown); } catch (e) { bad.push(String(e)); }
    setTimeout(() => {
      const left = [document.querySelector('style').textContent, ...[...document.querySelectorAll('[style],[fill]')].map((e) => e.style.cssText + ' ' + e.getAttribute('fill'))].some((s) => /light-dark|color-mix/.test(s)), main = document.getElementById('main');
      const wide = [...document.querySelectorAll('main,header,nav')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.tagName);
      fetch('/report', { method: 'POST', body: JSON.stringify({ shown, ios: (navigator.userAgent.match(/Version\/[\d.]+/) || [''])[0], screen: screen.width + 'x' + screen.height, old: !!window.Old, left, wide, text: (main?.innerText || '').length, bar: getComputedStyle(document.querySelector('nav button, nav a') || document.body).color, bad }) });
    }, 1500);
  }, 1500));
}})()`;
http.createServer((q, r) => {
  const u = q.url.split('?')[0], send = (type, body) => r.writeHead(200, { 'Content-Type': TYPE[type], 'Cache-Control': 'no-store' }).end(body);
  if (u === '/report') { let s = ''; q.on('data', (x) => { s += x; }); q.on('end', () => { console.log(s); r.end(); }); return; }
  if (u === '/store.js') return send('js', STORE); if (u === '/watch.js') return send('js', WATCH); if (u === '/sw.js') return r.writeHead(404).end();
  const f = path.join(root, u === '/' ? 'index.html' : u); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
  const body = fs.readFileSync(f); send(path.extname(f).slice(1), u === '/' ? String(body).replace('<script src="/boot.js">', '<script src="/watch.js"></script><script src="/boot.js">') : body);
}).listen(+process.argv[2] || 5055);
