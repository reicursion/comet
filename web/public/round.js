// A round: up to ten cards, one after the other, in one mode or a mix. A missed card comes back a few cards later, until it's right. After a set, the next one has what is still waiting.
let R = null;
// The order the cards have in their modules, subject by subject. With whole, the ones answered today still go last.
function inOrder(list, whole) { const at = new Map(subs().list.flatMap((s) => decksOf(s.id)).map((d, i) => [d.id, i])), last = (c) => whole && c.l && dayOf(c.l) === today() ? 1 : 0; return [...list].sort((a, b) => last(a) - last(b) || (at.get(a.mod) ?? 1e4) - (at.get(b.mod) ?? 1e4) || (a.id < b.id ? -1 : 1)); }
// The cards a mode can use. When none fit, all of them, in a way that works for each.
function fits(scope, mode, starred) {
  const all = within(scope, starred); if (mode === 'mixed' || mode === 'cards') return all; const by = {}; cards().forEach((c) => (by[c.sub] ||= []).push(c));
  const l = all.filter((c) => C.can(mode, c, by[c.sub] || [])); return l.length > (mode === 'match' ? 1 : 0) ? l : all;
}
// Five for a quick drill: from the topics you missed or guessed in practice tests first, and the ones that were hard in a real exam, then the ones closest to being forgotten.
function weakest(scope, all) {
  const miss = {}, now = Date.now(), t = test(scope.slice(2)); if (t) hardTopics(t.sub).forEach((n) => { miss[n] = 2; }); papersOf(scope.slice(2)).filter((p) => p.done).slice(-3).forEach((p) => p.qs.forEach((q, i) => { if (!C.graded(q, p.ans[i]) || p.guess?.[i]) miss[C.norm(q.p)] = (miss[C.norm(q.p)] || 0) + 1; }));
  const w = new Map(all.map((c) => [c, (c.r ? 1 - C.recall(c, now) : 0.12) + Math.min(5, miss[C.norm(topicName(c))] || 0) * 0.06 + Math.random() * 0.03 - (c.l && dayOf(c.l) === today() ? 1 : 0)])); return [...all].sort((a, b) => w.get(b) - w.get(a)).slice(0, 5);
}
// Cards you confuse with each other, the most often first: { a, b, n }. Each card remembers the wrong terms you picked for it.
const mixKey = (c) => c.sub + '|' + C.norm(C.plain(c.t).trim().slice(0, 80));
function mixOf(scope, starred) {
  const by = new Map(cards().map((c) => [mixKey(c), c])), out = new Map(); within(scope, starred).forEach((c) => Object.entries(c.mix || {}).forEach(([k, n]) => { const o = by.get(c.sub + '|' + C.norm(k)); if (!o || o.id === c.id || n < 1) return; const key = [c.id, o.id].sort().join('|'), x = out.get(key) || { a: c, b: o, n: 0 }; x.n += n; out.set(key, x); }));
  return [...out.values()].sort((x, y) => y.n - x.n);
}
// A mix-up drill: up to five pairs side by side first, then a question on each of the two with only those two as choices.
function mixItems(pairs) {
  const two = (c, o) => ({ id: c.id, mode: 'quiz', opts: C.shuffle([c.t, o.t]), two: o.id, show: true, back: false, typed: '', res: null });
  return [...pairs.map(({ a, b }) => ({ id: a.id, other: b.id, mode: 'vs', free: true, res: null })), ...C.shuffle(pairs.flatMap(({ a, b }) => [two(a, b), two(b, a)]))];
}
// Still to do: cards that are ready, and ones never studied.
const pending = (l) => l.filter((c) => !c.r || isDue(c)).length;
// With whole, a round has every card instead of ten. The ones already answered today go last, so stopping halfway loses nothing.
// With mins, it has about as many as you answer in that time, and it ends at the first answer after it.
const FIVE = 5, fiveSize = () => Math.max(3, Math.min(15, Math.round(FIVE * 6e4 / (mine().per || 20000)))), spent = () => R.log.reduce((n, x) => n + x.ms, 0), timeUp = () => !!R.mins && spent() >= R.mins * 6e4;
function startRound(scope, mode, starred = false, whole = false, mins = 0) {
  const now = Date.now(), pool = cards(), mixed = mode === 'mix' ? mixOf(scope, starred).slice(0, 5) : null, all = mixed ? mixed.map((x) => x.a) : fits(scope, mode, starred); if (!all.length) return; leaveRound();
  const picked = mixed ? all : whole ? C.shuffle(all).map((c) => [c, c.l && dayOf(c.l) === today() ? 1 : 0]).sort((a, b) => a[1] - b[1]).map((x) => x[0]) : scope[0] === 'd' ? weakest(scope, all) : scope.startsWith('x:') ? [...all].filter((c) => c.r).sort((a, b) => C.recall(a, now) - C.recall(b, now)).slice(0, C.ROUND) : C.pick(all, now, { isDue, near, size: mins ? Math.min(fiveSize(), pending(all)) || fiveSize() : Math.min(C.ROUND, pending(all)) || C.ROUND }), list = mine().order ? inOrder(picked, whole) : picked;
  R = { scope, mode, starred, whole, mins, start: now, seen: now, log: [], got: 0, soon: 0, luck: 0, xp: 0, from: mine().xp || 0, i: 0, n: list.length, done: false, was: share(within(scope)) };
  if (mixed) { R.items = mixItems(mixed); R.n = mixed.length * 2; } else if (mode === 'match') R.pairs = pairsOf(list); else R.items = list.map((c) => ask(c, mode, pool));
  if (S.path === 'round') { document.getElementById('main')?.scrollTo(0, 0); draw(); } else go('round');
}
const ask = (c, mode, pool = cards()) => ({ id: c.id, back: false, typed: '', res: null, ...C.question(c, mode, pool.filter((x) => x.sub === c.sub)) });
const waiting = (n) => { const d = C.addDays(today(), n); if (R.busyOf !== cardMemo.a) { R.busyOf = cardMemo.a; R.busy = {}; cards().forEach((c) => { if (c.r) { const k = dayOf(c.due); R.busy[k] = (R.busy[k] || 0) + 1; } }); } return R.busy[d] || 0; };

// Saves one answer: the card's memory and the EXP. A second try in the same round is only practice.
// A right answer that was a guess is remembered like a miss, so it returns soon, but it counts as a guess (g) and not as a miss. why is the reason you gave: k didn't know, x mixed up, r misread.
function record(c, grade, again, picked, { guess, why } = {}) {
  const now = Date.now(), ms = Math.min(60000, now - R.seen); R.seen = now; R.log.push({ sub: c.sub, mod: c.mod, ms }); if (again) return; (R.ids ||= new Set()).add(c.id);
  const xp = grade === 3 ? C.EXP.right : C.EXP.try, per = Math.round((mine().per || ms) * 0.95 + ms * 0.05); R.xp += xp; grade === 1 ? R.soon++ : R.got++; if (guess) R.luck++;
  const high = !!(mine().examRet && near(c) !== null), mix = grade === 1 && picked ? C.confused(c, picked) : null;
  const saves = [['cometPrefs', 'main', { xp: (mine().xp || 0) + xp, per }]]; if (cardOf(c.id)) saves.push(['cometDecks', c.mod, { cards: { [c.id]: { ...C.review(c, grade, now, waiting, high), ...(mix ? { mix } : {}), ...(guess ? { b: C.missed(c), g: (c.g || 0) + 1 } : {}), ...(why ? { wy: { [why]: (c.wy?.[why] || 0) + 1 } } : {}) } } }]); Store.put(saves);
}
const item = () => R.items[R.i];
function next() {
  const it = item(), c = cardOf(it.id); if (it.res && c) settle(it, c);
  R.i++; while (R.i < R.items.length && !cardOf(item().id)) R.i++; // a card deleted meanwhile
  R.seen = Date.now(); if (R.i >= R.items.length || timeUp()) finish(); else draw();
}
// The answer counts once you move on, so "I was right" can still change it.
function settle(it, c) {
  if (it.saved) return; it.saved = true; const guess = it.res.ok && !!it.res.guess, good = it.res.ok && !guess; record(c, good ? it.res.grade || 3 : 1, it.again || it.free, !it.res.ok ? it.res.t : '', { guess, why: it.res.ok ? '' : whyNow(it) });
  if (good && it.two && !it.again) { const o = cardOf(it.two), k = o && Object.keys(c.mix || {}).find((x) => C.norm(x) === C.norm(C.plain(o.t).trim().slice(0, 80))); if (k) Store.put('cometDecks', c.mod, { cards: { [c.id]: { mix: { [k]: c.mix[k] - 1 || null } } } }); }
  if (!good) R.items.splice(Math.min(R.items.length, R.i + 4), 0, { ...(it.two ? { ...it, opts: C.shuffle(it.opts), res: null, saved: false, why: '' } : ask(c, it.mode)), again: true, show: true });
}
function answer(ok, more = {}) { const it = item(); if (it.res) return; it.res = { ok, ...more }; play(ok ? 'yes' : 'no'); draw(); }
// Says so instead of guessing. It shows the answer, and the reason is filled in by itself.
const dunno = () => answer(false, { idk: true });
const Dunno = () => html`<button key="dunno" type="button" class="link" data-snd="none" onClick=${dunno}>I don't know<${Kh} k="D"/></button>`;
const WHYS = [['k', "Didn't know it"], ['x', 'Mixed it up'], ['r', 'Misread it']], whyNow = (it) => it.why ?? (it.res.idk ? 'k' : '');
const WhyPills = ({ now, on }) => html`<div class="whys" role="group" aria-label="Why did you miss it?"><small>Why did you miss it?</small><div>${WHYS.map(([k, n]) => html`<button type="button" class="pill" key=${k} aria-pressed=${now === k} onClick=${() => on(now === k ? '' : k)}>${n}</button>`)}</div></div>`;
const lucky = () => { const it = item(); if (!it?.res?.ok || it.res.mine || it.again) return; it.res.guess = !it.res.guess; play('tap'); draw(); };
// Under every answer: a right one can be marked as a guess, a wrong one can say why.
const After = ({ it }) => it.again || it.res.mine ? null : it.res.ok ? html`<div class="whys"><button type="button" class="pill" aria-pressed=${!!it.res.guess} onClick=${lucky}>I guessed<${Kh} k="G"/></button>${it.res.guess && html`<small role="status">Then it comes back in a few cards.</small>`}</div>` : html`<${WhyPills} now=${whyNow(it)} on=${(k) => { it.why = k; draw(); }}/>`;
function rate(grade) { const it = item(); if (it.res) return; it.res = { ok: grade > 1, grade }; play(grade === 3 ? 'yes' : grade === 2 ? 'almost' : 'no'); next(); }
function flip() { item().back = !item().back; item().looked = true; draw(); }
function finish() { R.done = true; studied(); const up = C.level(R.from + R.xp).n > C.level(R.from).n; play(up && !mine().noxp ? 'level' : 'done'); draw(); }
function leaveRound() { if (!R || R.done) return; if (R.items) { const it = item(), c = it && cardOf(it.id); if (it?.res && c) settle(it, c); } else paid(); studied(); R = null; }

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
  R.n = l.length; return sets.map((s) => ({ a: C.shuffle(s.map((c) => c.id)), b: C.shuffle(s.map((c) => c.id)), ok: [], miss: [], mx: {}, sel: null, bad: null }));
}
// A matched pair is saved with the next tap, so "I guessed" can still change it.
function paid() { const w = R.owed; R.owed = null; if (!w) return; const c = cardOf(w.id); if (c) record(c, w.miss || w.guess ? 1 : 3, false, w.miss && w.mx ? cardOf(w.mx)?.t : '', { guess: !w.miss && w.guess, why: w.idk ? 'k' : '' }); }
function matched(p, id, idk) { paid(); p.ok.push(id); p.bad = null; R.owed = { id, miss: p.miss.includes(id), mx: p.mx[id], idk }; if (p.ok.length === p.a.length) { paid(); R.i++; R.seen = Date.now(); if (R.i === R.pairs.length) return finish(); } draw(); }
function giveUp() { const p = R.pairs[R.i], id = p.sel?.id; if (!id) return; p.sel = null; if (!p.miss.includes(id)) p.miss.push(id); play('no'); matched(p, id, true); }
function choose(side, id) {
  const p = R.pairs[R.i]; if (p.ok.includes(id)) return; if (!p.sel || p.sel.side === side) { p.sel = p.sel?.id === id ? null : { side, id }; p.bad = null; play('tap'); return draw(); }
  const other = p.sel.id; p.sel = null;
  if (other === id) { play('yes'); return matched(p, id); } paid(); { [id, other].forEach((x, i) => { if (!p.miss.includes(x)) p.miss.push(x); p.mx[x] = [other, id][i]; }); p.bad = [side === 'a' ? id : other, side === 'a' ? other : id]; play('no'); } draw();
}

function Pic({ id, occ, reveal }) {
  const [img, setImg] = useState(null), [open, setOpen] = useState({});
  useEffect(() => { let on = true; setImg(null); setOpen({}); Store.pic(id).then((x) => on && setImg(x), () => on && setImg('')); return () => { on = false; }; }, [id]);
  if (!img) return html`<div class="shot none">${img === null ? 'Loading the picture…' : "The picture isn't on this device. It shows when you're online."}</div>`;
  if (!occ?.length) return html`<img class="shot" src=${img} alt="Picture on this card"/>`;
  return html`<div class="occwrap"><img class="shot" src=${img} alt="Picture on this card"/>${occ.map(([x, y, w, h], i) => html`<button type="button" key=${i} class=${'occbox' + (reveal || open[i] ? ' open' : '')} aria-label=${reveal || open[i] ? `Hidden area ${i + 1} revealed` : `Reveal hidden area ${i + 1}`} style=${`left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`} onClick=${(e) => { e.stopPropagation(); setOpen((o) => ({ ...o, [i]: !o[i] })); }}>${reveal || open[i] ? '' : '?'}</button>`)}</div>`;
}
const Front = ({ c, side, reveal }) => c.pic && !c.ps === !side ? html`<${Pic} id=${c.pic} occ=${c.occ} reveal=${reveal ?? !!side}/>` : null;
// The buttons under the box have keys, so a tap on one never lands on the one that replaces it.
function Typed({ it, c, children }) {
  const ref = useRef(); useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [it]);
  const others = cards().filter((x) => x.sub === c.sub && x.id !== c.id && C.norm(x.t) !== C.norm(c.t)).map((x) => x.t), want = it.asks ? it.asks[it.k].w : c.t;
  // With several blanks, each one is typed in turn, and the card counts as right when all of them were.
  const check = (ok, idk) => { if (!it.asks) return answer(ok, idk ? { idk } : ok ? {} : { t: others.find((x) => C.norm(x) === C.norm(it.typed)) || '' }); it.hits.push(ok); if (it.k === it.asks.length - 1) return answer(it.hits.every(Boolean), idk ? { idk } : {}); it.k++; it.typed = ''; play(ok ? 'yes' : 'no'); draw(); ref.current?.focus(); };
  return html`<form class="answering" onSubmit=${(e) => { e.preventDefault(); if (it.res) return next(); if (it.typed.trim()) check(C.judge(it.typed, want, it.asks && it.side !== 'cz' ? it.asks.filter((x) => C.norm(x.w) !== C.norm(want)).map((x) => x.w) : others)); }}><div class="asks">${children}
      <label for="typed">${it.asks?.length > 1 ? `Blank ${it.k + 1} of ${it.asks.length}` : 'Your answer'}</label><input id="typed" ref=${ref} class=${it.res ? it.res.ok ? 'good' : 'off' : ''} readonly=${!!it.res} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint=${it.res ? 'next' : 'done'} value=${it.typed} onInput=${(e) => { it.typed = e.target.value; draw(); }}/>${it.res && html`<${Verdict} it=${it} c=${c}/>`}</div>
    <div class="foot">${it.res ? html`${!it.res.ok && html`<button key="mine" type="button" class="line" data-snd="none" onClick=${() => { it.res = { ok: true, mine: true }; if (it.hits) it.hits = it.hits.map(() => true); play('yes'); draw(); }}>I was right</button>`}<button key="next" class="main">Next</button>` : html`<button key="check" class="main" data-snd="none" disabled=${!it.typed.trim()}>Check</button><button key="dunno" type="button" class="link" data-snd="none" onClick=${() => check(false, true)}>I don't know</button>`}</div></form>`;
}
const Exp = ({ it }) => !mine().noxp && !it.again && html`<b class="xp">+${it.res.ok && !it.res.guess && (it.res.grade || 3) === 3 ? C.EXP.right : C.EXP.try} EXP</b>`;
// Why the answer is right, and what the one you picked really is.
const Why = ({ it, c }) => { const n = it.res?.t && !it.res.ok && C.norm(it.res.t), x = n && cards().find((y) => y.sub === c.sub && !y.q && C.norm(y.t) === n), oft = n && Object.entries(c.mix || {}).some(([k, v]) => C.norm(k) === n && v >= 1); return html`${c.y && html`<div class="why"><b>Why</b><${Rich} s=${c.y}/></div>`}${x && html`<div class="why"><b><${Line} s=${x.t}/>${oft ? ' (often mixed up)' : ''}</b><${Rich} s=${x.m}/></div>`}`; };
const Later = ({ it }) => !it.res.ok && html`<small role="status">It comes back in a few cards.</small>`;
function Verdict({ it, c }) {
  const missed = it.asks ? it.asks.filter((_, i) => !it.hits[i]).map((x) => x.w) : [c.t], one = missed[0] || '';
  return html`<div class=${'verdict ' + (it.res.ok ? 'good' : 'off')} role="status"><div class="between"><b>${it.res.ok ? 'Right' : 'Not this time'}</b><${Exp} it=${it}/></div>${!it.res.ok ? html`<span>The answer is <b>${it.asks ? missed.join(', ') : html`<${Line} s=${one}/>`}</b></span>` : !it.asks && C.norm(it.typed || c.t) !== C.norm(c.t) && html`<b><${Line} s=${c.t}/></b>`}<${Front} c=${c} side=${true} reveal=${true}/><${Later} it=${it}/></div><${After} it=${it}/><${Why} it=${it} c=${c}/>`;
}
const Kh = ({ k }) => betaUi() && html`<kbd class="kh" data-k=${k} aria-hidden="true"></kbd>`;
// Recalling first helps more than recognizing, so the choices wait behind a button.
const Hidden = ({ it, c }) => html`<div class="asks think-first"><${Front} c=${c} reveal=${false}/><h2 class="q"><${Rich} s=${c.m}/></h2></div><div class="think"><${Icon} n="bulb" s="38"/><b>Think of the answer first</b><span>Say it in your head, then check.</span></div><div class="foot"><button class="main" data-snd="flip" onClick=${() => { it.show = true; draw(); }}>Show options<${Kh} k="Space"/></button><${Dunno}/></div>`;
const thinks = (it) => !it.show && !it.res && !mine().quick && (it.mode === 'quiz' || it.mode === 'pick');
function tick(t) {
  const it = item(), c = cardOf(it.id); if (it.res || !c || it.got.includes(t) || it.bad.includes(t)) return; const ok = C.items(c.t).includes(t); (ok ? it.got : it.bad).push(t);
  if (it.got.length === it.of) answer(it.bad.length < 2, { grade: it.bad.length ? 2 : 3 }); else { play(ok ? 'yes' : 'no'); draw(); }
}
// Saying True to a wrong pair means the two are mixed up.
const says = (yes) => { const it = item(); answer(yes === it.yes, yes && !it.yes ? { t: it.claim } : {}); };
const compared = () => { const it = item(); if (it.looked) { it.res = { ok: true }; next(); } else { it.looked = true; draw(); } };
const VIEWS = {
  cards: ({ it, c }) => { const back = it.back; return html`<button class="flash" data-snd="flip" onClick=${flip} aria-label=${back ? 'Flip back' : 'Show answer'}>${back ? html`<${Front} c=${c} side=${true} reveal=${true}/><div class="kq"><${Rich} s=${askOf(c)}/></div><hr/><${Rich} s=${tellOf(c)}/>` : html`<${Front} c=${c} reveal=${false}/><b class="term"><${Rich} s=${askOf(c)}/></b><small>Think of the answer, then tap</small>`}</button>${it.looked && c.y && html`<div class="why"><b>Why</b><${Rich} s=${c.y}/></div>`}
    <div class="foot">${it.looked ? html`<div class="three"><button class="line" data-snd="none" onClick=${() => rate(1)}>Again<${Kh} k="1"/></button><button class="line" data-snd="none" onClick=${() => rate(2)}>Almost<${Kh} k="2"/></button><button class="main" data-snd="none" onClick=${() => rate(3)}>Got it<${Kh} k="3"/></button></div>` : html`<button class="line" data-snd="flip" onClick=${flip}>Show answer<${Kh} k="Space"/></button>`}</div>`; },
  quiz: ({ it, c }) => html`<div class="asks"><${Front} c=${c} reveal=${!!it.res}/><h2 class="q"><${Rich} s=${c.m}/></h2><div class="opts">${it.opts.map((t, idx) => { const right = C.norm(t) === C.norm(c.t); return html`<button key=${t} data-snd="none" disabled=${!!it.res} class=${it.res ? right ? 'good' : it.res.t === t ? 'off' : '' : ''} onClick=${() => answer(right, { t })}><${Kh} k=${idx + 1}/><span class="grow"><${Line} s=${t}/></span>${it.res && right && html`${it.res.ok && html`<${Exp} it=${it}/>`}<${Icon} n="check"/>`}${it.res && !right && it.res.t === t && html`<small>Your pick</small>`}</button>`; })}</div>${it.res && html`<${Front} c=${c} side=${true} reveal=${true}/><${After} it=${it}/><${Why} it=${it} c=${c}/><${Later} it=${it}/>`}</div><div class="foot">${it.res ? html`<button class="main" onClick=${next}>Next<${Kh} k="Enter"/></button>` : html`<${Dunno}/>`}</div>`,
  pick: ({ it, c }) => { const left = it.of - it.got.length; return html`<div class="asks"><${Front} c=${c} reveal=${!!it.res}/><h2 class="q"><${Rich} s=${c.m}/></h2><small>Select all that apply</small><div class="opts">${it.opts.map((t) => { const got = it.got.includes(t), bad = it.bad.includes(t), shown = it.res && !got && C.items(c.t).includes(t); return html`<button key=${t} data-snd="none" disabled=${!!it.res || got || bad} class=${got || shown ? 'good' : bad ? 'meh' : ''} onClick=${() => tick(t)}><span class="grow"><${Line} s=${t}/></span>${got ? html`<${Icon} n="check"/>` : bad ? html`<small>Not this one</small>` : shown && html`<small>This one too</small>`}</button>`; })}</div>
    <div class="between" role="status"><small>${it.res ? left ? `You found ${it.got.length} of ${it.of}` : `You found all ${it.of}` : it.got.length ? `${left} more to find` : `There are ${it.of}`}</small>${it.res && html`<${Exp} it=${it}/>`}</div>${it.res && html`<${Front} c=${c} side=${true} reveal=${true}/><${After} it=${it}/><${Why} it=${it} c=${c}/><${Later} it=${it}/>`}</div><div class="foot">${it.res ? html`<button class="main" onClick=${next}>Next<${Kh} k="Enter"/></button>` : it.got.length ? html`<button class="link" data-snd="none" onClick=${() => answer(false)}>Show the rest</button>` : html`<${Dunno}/>`}</div>`; },
  tf: ({ it, c }) => html`<div class="asks"><${Front} c=${c} reveal=${!!it.res}/><h2 class="q"><${Rich} s=${c.m}/></h2><div class="claim"><${Line} s=${it.claim}/></div>${it.res && html`<div class=${'verdict ' + (it.res.ok ? 'good' : 'off')} role="status"><div class="between"><b>${it.res.ok ? 'Right' : 'Not this time'}</b><${Exp} it=${it}/></div><span>${it.yes ? 'They belong together.' : html`It is <b><${Line} s=${c.t}/></b>`}</span><${Front} c=${c} side=${true} reveal=${true}/><${Later} it=${it}/></div><${After} it=${it}/><${Why} it=${it} c=${c}/>`}</div><div class="foot">${it.res ? html`<button class="main" onClick=${next}>Next<${Kh} k="Enter"/></button>` : html`<div class="two"><button class="line" data-snd="none" onClick=${() => says(true)}>True<${Kh} k="1"/></button><button class="line" data-snd="none" onClick=${() => says(false)}>False<${Kh} k="2"/></button></div><${Dunno}/>`}</div>`,
  // Two you mixed up, side by side.
  vs: ({ it, c }) => { const o = cardOf(it.other); return html`<div class="asks"><h2 class="q">How are these two different?</h2><div class="versus">${[c, o].filter(Boolean).map((x) => html`<div key=${x.id}><b><${Line} s=${x.t}/></b>${it.looked && html`<${Front} c=${x}/><${Rich} s=${x.m}/>${x.y && html`<small><${Rich} s=${x.y}/></small>`}`}</div>`)}</div>${!it.looked && html`<div class="think"><${Icon} n="bulb" s="38"/><b>Say the difference in your head</b><span>Then check.</span></div>`}</div><div class="foot">${it.looked ? html`<button class="main" onClick=${compared}>Next<${Kh} k="Enter"/></button>` : html`<button class="main" data-snd="flip" onClick=${compared}>Show both<${Kh} k="Space"/></button>`}</div>`; },
  ident: ({ it, c }) => html`<${Typed} it=${it} c=${c}><${Front} c=${c} reveal=${!!it.res}/><h2 class="q"><${Rich} s=${c.m}/></h2><//>`,
  fill: ({ it, c }) => {
    const Gap = (i, w) => { const at = it.asks.findIndex((x) => x.n === i); if (at < 0) return html`<mark>${w}</mark>`; const past = at < it.k || it.res; return html`<span class=${'gap ' + (past ? it.hits[at] ? 'good' : 'off' : at === it.k ? 'now' : '')}>${past ? w : ''}</span>`; };
    if (it.side === 'cz') { const [a, b] = C.blank(c) || [c.m + ' ', '']; return html`<${Typed} it=${it} c=${c}><${Front} c=${c} reveal=${!!it.res}/><h2 class="q">${a}${Gap(0, C.plain(c.t))}${b}</h2><//>`; }
    return html`<${Typed} it=${it} c=${c}><${Front} c=${c} reveal=${!!it.res}/><div class="gapcard"><div class="kq"><${Rich} s=${askOf(c)}/></div><hr/><${Rich} s=${tellOf(c)} gap=${Gap}/></div><//>`;
  },
};
function Match() {
  const p = R.pairs[R.i], tile = (side, id) => { const c = cardOf(id), on = p.sel?.side === side && p.sel.id === id, bad = p.bad?.[side === 'a' ? 0 : 1] === id; return html`<button key=${side + id} data-snd="none" disabled=${p.ok.includes(id)} aria-pressed=${on} class=${p.ok.includes(id) ? 'good' : bad ? 'off' : ''} onClick=${() => choose(side, id)}>${c && html`<${Line} s=${side === 'a' ? c.t : c.m}/>`}</button>`; };
  const w = R.owed; return html`<p>Tap a term, then its meaning.</p><div class="match">${p.a.map((id, i) => html`${tile('a', id)}${tile('b', p.b[i])}`)}</div><div class="foot">${p.sel ? html`<button type="button" class="link" data-snd="none" onClick=${giveUp}>I don't know this one</button>` : w && !w.miss && html`<div class="whys"><button type="button" class="pill" aria-pressed=${!!w.guess} onClick=${() => { w.guess = !w.guess; play('tap'); draw(); }}>I guessed that one</button></div>`}${w?.idk && html`<small role="status"><b><${Line} s=${cardOf(w.id)?.t || ''}/></b>: <${Line} s=${cardOf(w.id)?.m || ''}/></small>`}</div>`;
}
// The dates come from the cards just studied: the middle one, if every review goes well.
const far = (n) => n === 1 ? 'Tomorrow' : n < 21 ? `In ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : n < 340 ? `In ${Math.round(n / 30)} months` : 'In a year';
function Comeback({ list }) {
  const l = C.comeback(list, Date.now(), dayOf); if (!l) return null; const P = [0, ...l].map((n, i) => ({ n, x: 34 + i * 70, y: 112 - 92 * Math.log1p(i * 1.6) / Math.log1p(6.4) })), line = P.map((p, i) => i ? `C${p.x - 35} ${P[i - 1].y - (P[i - 1].y - p.y) * 0.35} ${p.x - 30} ${p.y + 4} ${p.x} ${p.y}` : `M${p.x} ${p.y}`).join(''), say = (n) => n ? far(n) : 'Today';
  const t = upcoming().find((x) => list.some((c) => x.mods.includes(c.mod))), soon = t && list.filter((c) => t.mods.includes(c.mod) && dayOf(c.due) < t.d).length;
  return html`<section class="box"><h2>When these come back</h2><svg class="plot" viewBox="0 0 350 150" role="img" aria-label=${P.map((p) => say(p.n)).join(', ')}><path class="grid" d="M10 122H340"/><path class="keep" d=${line}/>${P.map((p) => html`<path class="grid" d=${`M${p.x} ${p.y + 8}V122`}/><circle class="k" cx=${p.x} cy=${p.y} r="5"/>`)}${P.map((p, i) => { const [a, ...b] = say(p.n).split(/ (?=\S+$)/); return html`<text x=${p.x} y="137" text-anchor="middle">${b.length ? a : a}</text>${b.length > 0 && html`<text x=${p.x} y="150" text-anchor="middle">${b[0]}</text>`}`; })}</svg><small>The gaps grow as you remember them. The dates are estimates.${soon > 0 ? ` ${soon === list.length ? 'All of these come' : soon === 1 ? 'One of these comes' : `${soon} of these come`} back before your ${t.n}.` : ''}</small></section>`;
}
function Done() {
  const now = R.from + R.xp, l = C.level(now), up = l.n > C.level(R.from).n, m = Math.max(1, Math.round(R.log.reduce((n, x) => n + x.ms, 0) / 6e4)), all = within(R.scope), left = R.whole || R.mins || R.scope[0] === 'd' || R.mode === 'mix' ? 0 : pending(fits(R.scope, R.mode, R.starred)), again = () => startRound(R.scope, R.mode, R.starred, R.whole, R.mins), p = share(all), did = [...(R.ids || [])].map(cardOf).filter(Boolean), n = Math.min(C.ROUND, left);
  return html`<div class="page done tone" style=${'mp'.includes(R.scope[0]) && deck(R.scope.slice(2).split('/')[0]) ? hue(deck(R.scope.slice(2).split('/')[0]).sub) : '--c:var(--hot)'}><div><h1>${R.mins ? 'You did it' : R.whole ? 'All done' : 'Set done'}</h1><p>${R.got} right the first time${R.soon ? `, ${R.soon} after another try` : ''}.${R.luck ? ` ${R.luck === 1 ? '1 guess' : `${R.luck} guesses`}.` : ''} ${many(m, 'minute')}. ${R.timer ? "Orbit's timer is already counting this time." : R.kept ? 'The time is in your Study stats.' : ''}</p></div>
    ${all.length > 0 && html`<div class="after"><${Ring} p=${p} s=${64} w=${7}/><div class="grow"><b>${scopeName(R.scope)}</b><small>${p > R.was ? `${R.was}% studied before this set. ` : ''}${left ? `${many(left, 'card')} left.` : R.scope[0] === 'd' ? 'A quick drill of your weakest cards.' : R.mins ? 'Stopping here is fine. What you answered is saved.' : R.mode === 'mix' ? mixOf(R.scope, R.starred).length ? `${many(mixOf(R.scope, R.starred).length, 'pair')} still mixed up.` : 'No mix-ups left here.' : 'Nothing left for today.'}</small></div></div>`}
    <${Comeback} list=${did}/>
    ${!mine().noxp && html`<div class="level"><div class="between"><b>+${R.xp} EXP</b><small>${up ? `You reached level ${l.n}` : `Level ${l.n}`}, ${l.in} of ${l.of}</small></div><div class="bar"><i style=${`width:${l.in / l.of * 100}%`}></i></div></div>`}
    <div class="foot">${left ? html`<button class="main" data-snd="start" onClick=${again}><${Icon} n="cards"/>Next ${many(n, 'card')}</button><button class="line" onClick=${back}>Stop here</button>` : html`<button class="main" onClick=${back}>Finish</button><button class="line" data-snd="start" onClick=${again}>${R.mins ? `${R.mins} more minutes` : R.whole ? 'All again' : R.scope[0] === 'd' ? 'Another 5' : 'Practice more'}</button>`}</div></div>`;
}
function Round() {
  if (!R) return html`<div class="page"><${Top} t="Round"/><p>That round is over. What you answered is saved.</p><button class="main" data-snd="start" disabled=${!within('all').length} onClick=${() => startRound('all', 'mixed')}>Start a round</button></div>`;
  if (R.done) return html`<${Done}/>`;
  if (R.pairs) { const n = R.pairs.reduce((k, p) => k + p.ok.length, 0); return html`<div class="page round"><${Top} t=${`${n} of ${R.n}`}/><div class="bar"><i style=${`width:${n / R.n * 100}%`}></i></div><${Match}/></div>`; }
  const it = item(), c = cardOf(it.id); if (!c) { queueMicrotask(next); return null; }
  const V = thinks(it) ? Hidden : VIEWS[it.mode], seen = R.items.slice(0, R.i + 1), k = seen.filter((x) => !x.again && !x.free).length, ok = seen.filter((x) => x.res?.ok && !x.res.guess && !x.free).length; return html`<div class="page round"><${Top} t=${R.mins && !it.again ? 'Just 5 minutes' : it.again ? 'One more try' : it.free ? 'Compare' : `${k} of ${R.n}`}><${Star} c=${c}/><//><div class="bar"><i style=${`width:${Math.min(1, R.mins ? Math.max(spent() / (R.mins * 6e4), (k - 1) / R.n) : ok / R.n) * 100}%`}></i></div><${V} key=${R.start + '-' + R.i} it=${it} c=${c}/></div>`;
}
// On a keyboard: Space flips, 1 2 3 4 answer, Enter goes on, S stars.
addEventListener('keydown', (e) => {
  if (S.path !== 'round' || !R || R.done || R.pairs || S.dialog || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input, textarea, select')) return; const it = item(), k = e.key.toLowerCase(); if (!it) return;
  if (k === 's') { const c = cardOf(it.id); if (c) { play('star'); star(c); } return; }
  if (it.mode === 'cards') { if (k === ' ' || (k === 'enter' && !it.looked)) { e.preventDefault(); play('flip'); flip(); } else if (it.looked && '123'.includes(k)) rate(+k); return; }
  if (k === 'd' && !it.res) return dunno(); if (k === 'g' && it.res) return lucky();
  if (thinks(it)) { if (k === ' ' || k === 'enter') { e.preventDefault(); play('flip'); it.show = true; draw(); } return; }
  if (it.mode === 'vs') { if (k === ' ' || k === 'enter') { e.preventDefault(); play(it.looked ? 'tap' : 'flip'); compared(); } return; }
  if (it.res) { if (k === 'enter' || k === ' ') { e.preventDefault(); play('tap'); next(); } return; }
  if (it.mode === 'pick' && it.opts[k - 1]) return tick(it.opts[k - 1]);
  const c = cardOf(it.id); if (it.mode === 'quiz' && it.opts[k - 1]) { const t = it.opts[k - 1]; answer(C.norm(t) === C.norm(c.t), { t }); } if (it.mode === 'tf' && (k === '1' || k === 't')) says(true); if (it.mode === 'tf' && (k === '2' || k === 'f')) says(false);
});
