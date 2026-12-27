// Opens the app, and keeps it up to date.
document.getElementById('app').textContent = ''; // the plain "Opening…" that shows until this file runs
Store.start(draw); draw();
// Redraws every few minutes, so what is due and the day change on time.
setInterval(() => { if (!document.hidden) draw(); }, 180000);
addEventListener('beforeunload', (e) => { if ((Store.busy() && !Store.kept()) || A.list || A.wait) e.preventDefault(); });
['online', 'offline', 'visibilitychange'].forEach((k) => addEventListener(k, () => draw()));
// Saving the app's files for offline use waits until the app is open, so it can't slow down the first launch.
const settled = setInterval(() => { if (Store.state === 'opening') return; clearInterval(settled); hideTrouble(); setTimeout(() => navigator.serviceWorker?.register('/sw.js').then(newer).catch(() => {}), 2000); }, 300);
// A newer copy is shown at a quiet moment: before you touch anything, or once you look away. Never during a round, while cards are being made, or with something typed or unsent.
const NEWER = { reg: null, used: false, asked: false, late: false, had: !!navigator.serviceWorker?.controller };
const quiet = () => !Store.busy() && !(R && !R.done) && !A.list && !A.wait && !A.text && !A.files.length && !A.t && !A.m && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea');
function showNewer() {
  if ((NEWER.used && !document.hidden) || !quiet()) return;
  if (NEWER.late) return location.reload();
  if (NEWER.reg?.waiting) { NEWER.asked = true; NEWER.reg.waiting.postMessage('go'); }
}
function newer(reg) {
  NEWER.reg = reg; showNewer();
  reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') showNewer(); }); });
}
['pointerdown', 'keydown'].forEach((k) => addEventListener(k, () => { NEWER.used = true; }, true));
addEventListener('visibilitychange', () => { if (document.hidden) showNewer(); });
navigator.serviceWorker?.addEventListener('controllerchange', () => { if (!NEWER.had) { NEWER.had = true; return; } NEWER.late = true; if (NEWER.asked && quiet()) location.reload(); else showNewer(); });
