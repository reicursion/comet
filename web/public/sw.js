// Keeps the app itself on the device, so it opens at once and without internet. Your cards are kept separately by Firestore.
// Every change needs a new NAME: that is how a device learns that there is something new.
const NAME = 'comet-1', FILES = ['/', '/boot.js', '/old.js', '/small.css', '/logic.js', '/icons.js', '/rich.js', '/store.js', '/sounds.js', '/ai.js', '/app.js', '/home.js', '/round.js', '/path.js', '/exam.js', '/vault.js', '/notes.js', '/noteframe.js', '/refresh.js', '/listen.js', '/add.js', '/start.js', '/setup.json', '/manifest.json', '/icon-192.png', '/lib/preact.js', '/lib/fsrs.js', '/lib/firebase-app-compat.js', '/lib/firebase-auth-compat.js', '/lib/firebase-firestore-compat.js', '/lib/mono.woff2', '/lib/mono-ext.woff2'], SETUP = ['/config.json', '/__/firebase/init.json'];
// The whole set comes from the server together, so old and new files never mix.
addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))).then(() => Promise.all(SETUP.map((u) => c.add(u).catch(() => {})))))); });
addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== NAME).map((n) => caches.delete(n)))).then(() => clients.claim())); });
// A newer version waits until the open page says it is a good moment (start.js).
addEventListener('message', (e) => { if (e.data === 'go') skipWaiting(); });
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), key = e.request.mode === 'navigate' ? '/' : u.pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname === '/note-view.html' || ![...FILES, ...SETUP].includes(key)) return;
  e.respondWith(answer(key));
});
async function answer(key) {
  const old = await caches.open(NAME).then((c) => c.match(key)).catch(() => null); if (old) return old;
  try { return await fetch(key, { cache: 'no-cache' }); } catch {
    return new Response('<!DOCTYPE html><meta name="viewport" content="width=device-width"><p style="font:16px monospace;padding:40px 20px">You seem to be offline. Connect to the internet, then close and reopen the app.', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}
