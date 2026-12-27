// A round: up to ten cards, one after the other, in one mode or a mix. Missed cards come back before it ends.
let R = null;
// The order the cards have in their modules, subject by subject. With whole, the ones answered today still go last.
function inOrder(list, whole) { const at = new Map(subs().list.flatMap((s) => decksOf(s.id)).map((d, i) => [d.id, i])), last = (c) => whole && c.l && dayOf(c.l) === today() ? 1 : 0; return [...list].sort((a, b) => last(a) - last(b) || (at.get(a.mod) ?? 1e4) - (at.get(b.mod) ?? 1e4) || (a.id < b.id ? -1 : 1)); }
// With whole, a round has every card instead of ten. The ones already answered today go last, so stopping halfway loses nothing.
function startRound(scope, mode, starred = false, whole = false) {
  const now = Date.now(), pool = cards(); let all = within(scope, starred); if (!all.length) return; leaveRound();
  if (['fill', 'quiz', 'tf'].includes(mode)) { const fit = all.filter((c) => C.can(mode, c, pool.filter((x) => x.sub === c.sub))); if (fit.length) all = fit; }
  const picked = whole ? C.shuffle(all).map((c) => [c, c.l && dayOf(c.l) === today() ? 1 : 0]).sort((a, b) => a[1] - b[1]).map((x) => x[0]) : scope.startsWith('x:') ? [...all].filter((c) => c.r).sort((a, b) => C.recall(a, now) - C.recall(b, now)).slice(0, C.ROUND) : C.pick(all, now, { isDue, near }), list = mine().order ? inOrder(picked, whole) : picked;
  R = { scope, mode, starred, whole, start: now, seen: now, log: [], got: 0, soon: 0, xp: 0, from: mine().xp || 0, i: 0, n: list.length, done: false, saved: 0 };
  if (mode === 'match') R.pairs = pairsOf(list); else R.items = list.map((c) => ask(c, mode, pool));
  if (S.path === 'round') { document.getElementById('main')?.scrollTo(0, 0); draw(); } else go('round');
}
const ask = (c, mode, pool = cards()) => ({ id: c.id, back: false, typed: '', res: null, ...C.question(c, mode, pool.filter((x) => x.sub === c.sub)) });
const waiting = (n) => { const d = C.addDays(today(), n); if (R.busyOf !== cardMemo.a) { R.busyOf = cardMemo.a; R.busy = {}; cards().forEach((c) => { if (c.r) { const k = dayOf(c.due); R.busy[k] = (R.busy[k] || 0) + 1; } }); } return R.busy[d] || 0; };

// Saves one answer: the card's memory and the EXP. A second try in the same round is only practice.
function record(c, grade, again) {
  const now = Date.now(), ms = Math.min(60000, now - R.seen); R.seen = now; R.log.push({ sub: c.sub, mod: c.mod, ms }); if (again) return;
  const xp = grade === 3 ? C.EXP.right : C.EXP.try, per = Math.round((mine().per || ms) * 0.95 + ms * 0.05); R.xp += xp; grade === 1 ? R.soon++ : R.got++;
  const saves = [['cometPrefs', 'main', { xp: (mine().xp || 0) + xp, per }]]; if (cardOf(c.id)) saves.push(['cometDecks', c.mod, { cards: { [c.id]: C.review(c, grade, now, waiting) } }]); Store.put(saves);
}
const item = () => R.items[R.i];
function next() {
  const it = item(), c = cardOf(it.id); if (it.res && c) settle(it, c);
  R.i++; while (R.i < R.items.length && !cardOf(item().id)) R.i++; // a card deleted meanwhile
  R.seen = Date.now(); if (R.i >= R.items.length) finish(); else draw();
}
// The answer counts once you move on, so "I was right" can still change it.
function settle(it, c) {
  if (it.saved) return; it.saved = true; record(c, it.res.ok ? it.res.grade || 3 : 1, it.again);
  if (!it.res.ok && (it.tries || 0) < 2) R.items.push({ ...ask(c, it.mode), again: true, tries: (it.tries || 0) + 1 });
}
function answer(ok, more = {}) { const it = item(); if (it.res) return; it.res = { ok, ...more }; play(ok ? 'yes' : 'no'); draw(); }
function rate(grade) { const it = item(); if (it.res) return; it.res = { ok: grade > 1, grade }; play(grade === 3 ? 'yes' : grade === 2 ? 'almost' : 'no'); next(); }
function flip() { item().back = !item().back; item().looked = true; draw(); }
function finish() { R.done = true; studied(); const up = C.level(R.from + R.xp).n > C.level(R.from).n; play(up && !mine().noxp ? 'level' : 'done'); draw(); }
function leaveRound() { if (!R || R.done) return; if (R.items) { const it = item(), c = it && cardOf(it.id); if (it?.res && c) settle(it, c); } studied(); R = null; }

// The time goes to Orbit's Study stats, under each card's subject, unless Orbit's own timer is already counting it.
function studied() {
  if (!R.log.length) return; const t = orbit('study'); if (t.on && t.s && t.s <= Date.now()) { R.timer = true; return; }
  const l = C.sittings(R.log.filter((x) => subOf(x.sub)), R.start); if (!l.length) return; R.kept = true;
  const only = (sub) => { const m = [...new Set(R.log.filter((x) => x.sub === sub).map((x) => x.mod))]; return m.length === 1 && m[0] ? { mod: m[0] } : {}; }; // named only when it was all one module
  Store.put(l.flatMap((x, k) => [...keptSub(x.sub), ['studies', `c${R.start}-${k}`, { ...x, ...only(x.sub), g: 'c' + R.start, d: dayOf(x.s), t: x.s, from: 'comet' }]]));
}
addEventListener('visibilitychange', () => { if (R && !R.done) { if (document.hidden) studied(); else R.seen = Date.now(); } });

function pairsOf(list) {
  const seen = new Set(), l = list.filter((c) => { const k = C.norm(c.t); return !seen.has(k) && seen.add(k); }), sets = []; for (let i = 0; i < l.length; i += 5) sets.push(l.slice(i, i + 5)); if (sets.length > 1 && sets.at(-1).length < 2) sets.at(-2).push(...sets.pop());
  R.n = l.length; return sets.map((s) => ({ a: C.shuffle(s.map((c) => c.id)), b: C.shuffle(s.map((c) => c.id)), ok: [], miss: [], sel: null, bad: null }));
}
function choose(side, id) {
  const p = R.pairs[R.i]; if (p.ok.includes(id)) return; if (!p.sel || p.sel.side === side) { p.sel = p.sel?.id === id ? null : { side, id }; p.bad = null; play('tap'); return draw(); }
  const other = p.sel.id; p.sel = null;
  if (other === id) { p.ok.push(id); p.bad = null; play('yes'); const c = cardOf(id); if (c) record(c, p.miss.includes(id) ? 1 : 3); } else { [id, other].forEach((x) => { if (!p.miss.includes(x)) p.miss.push(x); }); p.bad = [side === 'a' ? id : other, side === 'a' ? other : id]; play('no'); }
  if (p.ok.length === p.a.length) { R.i++; R.seen = Date.now(); if (R.i === R.pairs.length) return finish(); } draw();
}

function Pic({ id }) {
  const [img, setImg] = useState(null); useEffect(() => { let on = true; setImg(null); Store.pic(id).then((x) => on && setImg(x), () => on && setImg('')); return () => { on = false; }; }, [id]);
  return img ? html`<img class="shot" src=${img} alt="Picture on this card"/>` : html`<div class="shot none">${img === null ? 'Loading the picture…' : "The picture isn't on this device. It shows when you're online."}</div>`;
}
const Front = ({ c, side }) => c.pic && !c.ps === !side ? html`<${Pic} id=${c.pic}/>` : null;
// The buttons under the box have keys, so a tap on one never lands on the one that replaces it.
function Typed({ it, c, children }) {
  const ref = useRef(); useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [it]);
  const others = cards().filter((x) => x.sub === c.sub && x.id !== c.id && C.norm(x.t) !== C.norm(c.t)).map((x) => x.t);
  return html`<form class="answering" onSubmit=${(e) => { e.preventDefault(); if (it.res) return next(); if (it.typed.trim()) answer(C.judge(it.typed, c.t, others)); }}><div class="asks">${children}
      <label for="typed">Your answer</label><input id="typed" ref=${ref} class=${it.res ? it.res.ok ? 'good' : 'off' : ''} readonly=${!!it.res} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint=${it.res ? 'next' : 'done'} value=${it.typed} onInput=${(e) => { it.typed = e.target.value; draw(); }}/>${it.res && html`<${Verdict} it=${it} c=${c}/>`}</div>
    <div class="foot">${it.res ? html`${!it.res.ok && html`<button key="mine" type="button" class="line" data-snd="none" onClick=${() => { it.res = { ok: true, mine: true }; play('yes'); draw(); }}>I was right</button>`}<button key="next" class="main">Next</button>` : html`<button key="check" class="main" data-snd="none" disabled=${!it.typed.trim()}>Check</button><button key="dunno" type="button" class="link" data-snd="none" onClick=${() => answer(false)}>I don't know</button>`}</div></form>`;
}
const Exp = ({ it }) => !mine().noxp && !it.again && html`<b class="xp">+${it.res.ok ? C.EXP.right : C.EXP.try} EXP</b>`;
const Verdict = ({ it, c }) => html`<div class=${'verdict ' + (it.res.ok ? 'good' : 'off')} role="status"><div class="between"><b>${it.res.ok ? 'Right' : 'Not this time'}</b><${Exp} it=${it}/></div>${(!it.res.ok || C.norm(it.typed || c.t) !== C.norm(c.t)) && html`<span>${it.res.ok ? '' : 'The answer is '}<b>${c.t}</b></span>`}<${Front} c=${c} side=${true}/>${!it.res.ok && !it.again && html`<small>It comes back later in this round.</small>`}</div>`;
const VIEWS = {
  cards: ({ it, c }) => { const back = it.back, a = c.q ? c.m : c.t, b = c.q ? c.t : c.m; return html`<button class="flash" data-snd="flip" onClick=${flip} aria-label=${back ? 'Flip back' : 'Show answer'}>${back ? html`<${Front} c=${c} side=${true}/><b>${b}</b><small>${a}</small>` : html`<${Front} c=${c}/><b class="term">${a}</b><small>Tap to flip</small>`}</button>
    <div class="foot">${it.looked ? html`<div class="three"><button class="line" data-snd="none" onClick=${() => rate(1)}>Again</button><button class="line" data-snd="none" onClick=${() => rate(2)}>Almost</button><button class="main" data-snd="none" onClick=${() => rate(3)}>Got it</button></div>` : html`<button class="line" data-snd="flip" onClick=${flip}>Show answer</button>`}</div>`; },
  quiz: ({ it, c }) => html`<div class="asks"><${Front} c=${c}/><h2 class="q">${c.m}</h2><div class="opts">${it.opts.map((t) => { const right = C.norm(t) === C.norm(c.t); return html`<button key=${t} data-snd="none" disabled=${!!it.res} class=${it.res ? right ? 'good' : it.res.t === t ? 'off' : '' : ''} onClick=${() => answer(right, { t })}><span class="grow">${t}</span>${it.res && right && html`${it.res.ok && html`<${Exp} it=${it}/>`}<${Icon} n="check"/>`}${it.res && !right && it.res.t === t && html`<small>Your pick</small>`}</button>`; })}</div>${it.res && html`<${Front} c=${c} side=${true}/>`}${it.res && !it.res.ok && !it.again && html`<small role="status">It comes back later in this round.</small>`}</div><div class="foot">${it.res && html`<button class="main" onClick=${next}>Next</button>`}</div>`,
  tf: ({ it, c }) => html`<div class="asks"><${Front} c=${c}/><h2 class="q">${c.m}</h2><div class="claim">${it.claim}</div>${it.res && html`<div class=${'verdict ' + (it.res.ok ? 'good' : 'off')} role="status"><div class="between"><b>${it.res.ok ? 'Right' : 'Not this time'}</b><${Exp} it=${it}/></div><span>${it.yes ? 'They belong together.' : html`It is <b>${c.t}</b>`}</span><${Front} c=${c} side=${true}/></div>`}</div><div class="foot">${it.res ? html`<button class="main" onClick=${next}>Next</button>` : html`<div class="two"><button class="line" data-snd="none" onClick=${() => answer(it.yes)}>True</button><button class="line" data-snd="none" onClick=${() => answer(!it.yes)}>False</button></div>`}</div>`,
  ident: ({ it, c }) => html`<${Typed} it=${it} c=${c}><${Front} c=${c}/><h2 class="q">${c.m}</h2><//>`,
  fill: ({ it, c }) => { const [a, b] = C.blank(c) || [c.m + ' ', '']; return html`<${Typed} it=${it} c=${c}><${Front} c=${c}/><h2 class="q">${a}<span class="gap">${it.res ? c.t : ''}</span>${b}</h2><//>`; },
};
function Match() {
  const p = R.pairs[R.i], tile = (side, id) => { const c = cardOf(id), on = p.sel?.side === side && p.sel.id === id, bad = p.bad?.[side === 'a' ? 0 : 1] === id; return html`<button key=${side + id} data-snd="none" disabled=${p.ok.includes(id)} aria-pressed=${on} class=${p.ok.includes(id) ? 'good' : bad ? 'off' : ''} onClick=${() => choose(side, id)}>${c ? side === 'a' ? c.t : c.m : ''}</button>`; };
  return html`<p>Tap a term, then its meaning.</p><div class="match">${p.a.map((id, i) => html`${tile('a', id)}${tile('b', p.b[i])}`)}</div>`;
}
function Done() {
  const now = R.from + R.xp, l = C.level(now), up = l.n > C.level(R.from).n, ms = R.log.reduce((n, x) => n + x.ms, 0), m = Math.max(1, Math.round(ms / 6e4)), stars = R.items ? new Set(R.items.map((x) => x.id).filter((id) => cardOf(id)?.star)).size : 0, again = () => startRound(R.scope, R.mode, R.starred, R.whole);
  return html`<div class="page done"><div><h1>Round done</h1><p>${many(R.n, 'card')}, ${many(m, 'minute')}. ${R.timer ? "Orbit's timer is already counting this time." : R.kept ? 'The time is in your Study stats.' : ''}</p></div>
    ${!mine().noxp && html`<div class="hero"><h2>+${R.xp} EXP</h2><div class="level"><div class="between"><b>${up ? `You reached level ${l.n}` : `Level ${l.n}`}</b><small>${l.in} of ${l.of} EXP</small></div><div class="bar"><i style=${`width:${l.in / l.of * 100}%`}></i></div></div></div>`}
    <div class="rows"><div class="plainrow"><span class="grow">Got it</span><b>${R.got}</b></div><div class="plainrow"><span class="grow">Coming back soon</span><b>${R.soon}</b></div>${stars > 0 && html`<div class="plainrow"><span class="grow">Starred</span><b>${stars}</b></div>`}</div>
    <div class="foot"><button class="main" onClick=${back}>Finish</button><button class="line" data-snd="start" onClick=${again}>${R.whole ? 'All again' : 'Another round'}</button></div></div>`;
}
function Round() {
  if (!R) return html`<div class="page"><${Top} t="Round"/><p>That round is over. What you answered is saved.</p><button class="main" data-snd="start" disabled=${!within('all').length} onClick=${() => startRound('all', 'mixed')}>Start a round</button></div>`;
  if (R.done) return html`<${Done}/>`;
  if (R.pairs) { const n = R.pairs.reduce((k, p) => k + p.ok.length, 0); return html`<div class="page round"><${Top} t=${`${n} of ${R.n}`}/><div class="bar"><i style=${`width:${n / R.n * 100}%`}></i></div><${Match}/></div>`; }
  const it = item(), c = cardOf(it.id); if (!c) { queueMicrotask(next); return null; }
  const V = VIEWS[it.mode]; return html`<div class="page round"><${Top} t=${it.again ? 'One more try' : `${R.i + 1} of ${R.n}`}><${Star} c=${c}/><//><div class="bar"><i style=${`width:${Math.min(1, (R.i + (it.res ? 1 : 0)) / R.items.length) * 100}%`}></i></div><${V} key=${R.start + '-' + R.i} it=${it} c=${c}/></div>`;
}
// On a keyboard: Space flips, 1 2 3 4 answer, Enter goes on, S stars.
addEventListener('keydown', (e) => {
  if (S.path !== 'round' || !R || R.done || R.pairs || S.dialog || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input, textarea, select')) return; const it = item(), k = e.key.toLowerCase(); if (!it) return;
  if (k === 's') { const c = cardOf(it.id); if (c) { play('star'); star(c); } return; }
  if (it.mode === 'cards') { if (k === ' ' || (k === 'enter' && !it.looked)) { e.preventDefault(); play('flip'); flip(); } else if (it.looked && '123'.includes(k)) rate(+k); return; }
  if (it.res) { if (k === 'enter' || k === ' ') { e.preventDefault(); play('tap'); next(); } return; }
  const c = cardOf(it.id); if (it.mode === 'quiz' && it.opts[k - 1]) { const t = it.opts[k - 1]; answer(C.norm(t) === C.norm(c.t), { t }); } if (it.mode === 'tf' && (k === '1' || k === 't')) answer(it.yes); if (it.mode === 'tf' && (k === '2' || k === 'f')) answer(!it.yes);
});
