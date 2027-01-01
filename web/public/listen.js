// Listen mode: the device reads the question, waits while you think, then reads the answer. Nothing leaves the device, and it doesn't change a card's memory, because nothing was answered.
const L = { scope: '', list: [], i: 0, side: '', on: false, dead: false, log: [], start: 0 }; let waitKey, ear = 0, awake;
const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const earPrefs = () => ({ wait: 5, rate: 1, ...keep.get('listen') });
// Read line by line, because browsers cut off long texts.
const spoken = (s) => C.plain(s || '').replace(/([.!?;])\s+/g, '$1\n').split(/\n+/).map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').replace(/\|/g, ', ').trim()).filter((x) => /[\p{L}\p{N}]/u.test(x));
function startListen(scope, starred, whole) {
  const all = within(scope, starred).filter((c) => C.plain(askOf(c)).trim() && C.plain(tellOf(c)).trim()); if (!all.length) return; const picked = whole ? C.shuffle(all) : C.pick(all, Date.now(), { isDue, near });
  Object.assign(L, { scope, starred, whole, list: (mine().order ? inOrder(picked) : picked).map((c) => c.id), i: 0, dead: !canSpeak(), log: [], start: Date.now() }); if (S.path !== 'listen') go('listen'); hear();
}
function hush() { ear++; clearTimeout(waitKey); if (canSpeak()) speechSynthesis.cancel(); }
function say_(lines, then) {
  const me = ear, [s, ...more] = lines; if (!s) return then(); const u = new SpeechSynthesisUtterance(s); u.lang = 'en-US'; u.rate = earPrefs().rate; let heard = false;
  u.onstart = () => { heard = true; }; u.onend = () => { if (me === ear) say_(more, then); }; u.onerror = (e) => { if (me === ear && !['canceled', 'interrupted'].includes(e.error)) { L.dead = true; quietEar(); } }; L.now = u; speechSynthesis.speak(u);
  setTimeout(() => { if (me === ear && !heard && L.now === u && !speechSynthesis.speaking) { L.dead = true; quietEar(); } }, 6000);
}
function hear() {
  hush(); if (L.dead) return draw(); const c = cardOf(L.list[L.i]); if (!c) { if (L.i < L.list.length) { L.i++; return hear(); } return earDone(); } const me = ear, from = Date.now();
  L.on = true; L.side = 'ask'; draw(); navigator.wakeLock?.request('screen').then((w) => { if (L.on) { awake?.release(); awake = w; } else w.release(); }, () => {});
  say_(spoken(askOf(c)), () => { L.side = 'think'; draw(); waitKey = setTimeout(() => { if (me !== ear) return; L.side = 'tell'; draw(); say_(spoken(tellOf(c)), () => { L.log.push({ sub: c.sub, mod: c.mod, ms: Math.min(12e4, Date.now() - from) }); waitKey = setTimeout(() => { if (me === ear) { L.i++; hear(); } }, Math.min(1200, earPrefs().wait * 400)); }); }, earPrefs().wait * 1000); });
}
function quietEar() { hush(); L.on = false; awake?.release(); awake = null; draw(); }
const hop_ = (n) => { L.i = Math.max(0, Math.min(L.list.length - 1, L.i + n)); play('tap'); hear(); };
function earDone() { earTime(); L.side = 'done'; L.i = L.list.length; play('done'); quietEar(); }
// Listening counts as study time in Orbit, the same way a round does.
function earTime() {
  const t = orbit('study'), log = L.log.filter((x) => subOf(x.sub)); L.log = []; if (!log.length || (t.on && t.s && t.s <= Date.now())) return; const at = L.start; L.start = Date.now();
  Store.put(C.sittings(log, at).flatMap((x, k) => [...keptSub(x.sub), ['studies', `c${at}-${k}`, { ...x, g: 'c' + at, d: dayOf(x.s), t: x.s, from: 'comet' }]]));
}
function Listen() {
  useEffect(() => () => { earTime(); hush(); L.on = false; awake?.release(); awake = null; }, []); const p = earPrefs(), set_ = (x) => { keep.set('listen', { ...p, ...x }); draw(); };
  if (!L.list.length) return html`<div class="page"><${Top} t="Listen"/><p>Choose <b>Listen</b> under the modes of a subject or module.</p></div>`;
  const over = L.side === 'done', c = cardOf(L.list[L.i]), shown = L.side === 'tell';
  return html`<div class="page round"><${Top} t=${over ? 'Listen' : `${L.i + 1} of ${L.list.length}`} sub=${scopeName(L.scope)}/>
    ${L.dead ? html`<p role="alert">This device has no voice that Comet can use. On a computer, try Edge or Chrome. On an iPhone or iPad, check that a voice is on under Accessibility, Spoken Content.</p>`
    : over ? html`<h2>That was all ${many(L.list.length, 'card')}</h2><p>Listening doesn't change when cards come back. A round does.</p><div class="foot"><button class="main" data-snd="start" onClick=${() => startRound(L.scope, 'mixed', L.starred)}><${Icon} n="cards"/>Study these</button><button class="line" data-snd="start" onClick=${() => startListen(L.scope, L.starred, L.whole)}>Listen to more</button></div>`
    : html`<div class="bar"><i style=${`width:${L.i / L.list.length * 100}%`}></i></div><div class="flash listening" aria-live="off">${c && html`<b class="term"><${Rich} s=${askOf(c)}/></b>${shown ? html`<hr/><${Rich} s=${tellOf(c)}/>${!L.on && html`<small>Paused</small>`}` : html`<small>${!L.on ? 'Paused' : L.side === 'think' ? 'Think of the answer' : 'Reading the question'}</small>`}`}</div>
      <div class="three"><button class="line" data-snd="none" disabled=${!L.i} onClick=${() => hop_(-1)}>Back</button><button class="main" data-snd="tap" onClick=${() => L.on ? quietEar() : hear()}>${L.on ? 'Pause' : 'Play'}</button><button class="line" data-snd="none" disabled=${L.i >= L.list.length - 1} onClick=${() => hop_(1)}>Next</button></div>`}
    ${!L.dead && !over && html`<div class="stack"><b>Time to think</b><${Pick} l="Time to think" now=${p.wait} on=${(wait) => set_({ wait })} of=${[[3, '3 sec'], [5, '5 sec'], [10, '10 sec']]}/><b>Speed</b><${Pick} l="Speed" now=${p.rate} on=${(rate) => set_({ rate })} of=${[[0.8, 'Slower'], [1, 'Normal'], [1.25, 'Faster']]}/></div>`}</div>`;
}
