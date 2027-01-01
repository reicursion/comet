// What you have saved, and every screen except the round itself (round.js) and adding cards (add.js).
const S = { path: location.hash.slice(1), toast: null, dialog: null, login: { email: '', pass: '', make: false, wait: false, msg: '' }, only: '', all: false, span: 7, bar: 0, msg: '', find: '', menu: '', ask: '', topic: '' };
const set = (p) => { Object.assign(S, p); draw(); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// Moving between pages uses the browser's own history, so the phone's back swipe works.
const deep = () => history.state?.n || 0;
function show(path) { if (path === S.path) return draw(); if (S.path === 'round') leaveRound(); Object.assign(S, { path, only: '', all: false, dialog: null, msg: '', bar: 0, find: '', menu: '', ask: '', topic: '' }); document.getElementById('main')?.scrollTo(0, 0); draw(); }
const go = (path) => { history.pushState({ n: deep() + 1 }, '', '#' + path); show(path); };
const swapTo = (path) => { history.replaceState(history.state, '', '#' + path); show(path); };
const back = () => { if (deep()) history.back(); else swapTo(''); };
addEventListener('popstate', () => show(location.hash.slice(1)));

// Days, as Orbit counts them.
const orbit = (k) => Store.docs['prefs/' + k], mine = () => Store.docs['cometPrefs/main'];
const dayOf = (t) => { C.setZone(orbit('main').home || 'Asia/Manila'); return C.appDay(t, orbit('main').rollover ?? 9); };
const today = () => dayOf(Date.now()), isDue = (c) => c.r > 0 && dayOf(c.due) <= today();
const say = (d) => C.say(d, { weekday: 'short', month: 'short', day: 'numeric' }), left = (d) => { const n = C.between(today(), d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : many(n, 'day'); };

// Subjects: yours in Orbit, and the ones Orbit's own script reads from Notion. Comet keeps only the subject names from that answer.
const NOTION = { busy: false, tried: 0 }, notion = () => { const k = keep.get('notion'); return k && orbit('link').url && k.url === orbit('link').url ? k : { list: [], auto: '' }; };
async function fetchNotion() {
  const l = orbit('link'), old = notion(); if (!l.url || !l.key || NOTION.busy || Date.now() - NOTION.tried < 6e5 || Date.now() - (old.at || 0) < 216e5 || !navigator.onLine || !/^https:\/\/script\.google\.com\//.test(l.url)) return;
  NOTION.busy = true; NOTION.tried = Date.now();
  try {
    const now = Date.now(), r = await fetch(l.url, { method: 'POST', body: JSON.stringify({ key: l.key, from: now, to: now + 1, ops: [] }), credentials: 'omit' }), out = JSON.parse(await r.text());
    if (Array.isArray(out.subjects)) {
      const count = {}; (out.deadlines || []).forEach((x) => { if (x.st === 'Submitted' || x.st === 'Closed') return; const t = (out.subjects.find((y) => y.id === x.sid) || out.subjects.find((y) => y.n === x.sub))?.term; if (t) count[t] = (count[t] || 0) + 1; });
      keep.set('notion', { url: l.url, at: now, list: out.subjects.map(({ id, n, code, term, c }) => ({ id, n, code, term, c })), auto: Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || '' }); subsMemo = {};
    }
  } catch { /* the saved ones still show */ }
  NOTION.busy = false; draw();
}
const TONES = { gray: '#a6a299', lightgray: '#c7c4bd', brown: '#9f6b53', yellow: '#cb912f', orange: '#d9730d', green: '#448361', blue: '#337ea9', purple: '#9065b0', pink: '#c14c8a', red: '#d44c47' };
let subsMemo = {};
function subs() {
  const a = Store.lists.subjects, b = notion(), pick = orbit('school').term || '';
  if (subsMemo.a === a && subsMemo.at === b.at && subsMemo.pick === pick) return subsMemo;
  const term = pick || b.auto || [...new Set(b.list.map((x) => x.term).filter(Boolean))].sort(C.termSort).pop() || 'All';
  const list = C.mergeSubjects([...a].map(([id, x]) => ({ id, ...x })).sort((x, y) => x.t - y.t), b.list, term === 'All' ? '' : term);
  return subsMemo = { a, at: b.at, pick, term, list, by: new Map(list.map((x) => [x.id, x])) };
}
const subOf = (id) => subs().by.get(id), subName = (id) => subOf(id)?.sn || subOf(id)?.n || 'Removed subject', tone = (id) => TONES[subOf(id)?.c] || '#cc7b91';
// The term chosen on the first screen. Until one is chosen, or when it's gone from Orbit, it's the current one.
const termsNow = () => C.terms(subs().list, subs().term), termNow = () => { const t = mine().term; return t && (t === 'All' || termsNow().includes(t)) ? t : subs().term; };
const subsNow = () => { const used = new Set(decks().map((d) => d.sub)); return subs().list.filter((x) => (!x.off && (C.inTerm(x.term, subs().term) || C.inTerm(x.term, termNow()))) || (used.has(x.id) && !x.off)); };
// A subject from Notion is saved once you do something with it, the same way Orbit does.
const keptSub = (id) => { const x = subOf(id); return x?.fresh ? [['subjects', id, { n: x.n, nid: x.nid, ...(x.code ? { code: x.code } : {}), ...(x.term ? { term: x.term } : {}), t: Date.now() }]] : []; };

// Modules hold their own cards: cometDecks/<id> { sub, n, o order, cards: { <id>: { t answer, m meaning or question, q is a question, cz sentence, star, pic, ps picture on the answer side, s d l due r x memory } } }
// An archived one (arch) keeps everything but shows up nowhere until it is brought back.
const allDecks = () => [...Store.lists.cometDecks].map(([id, d]) => ({ id, ...d, cards: d.cards || {} })).sort((a, b) => (a.o || 0) - (b.o || 0));
const decks = () => allDecks().filter((d) => !d.arch), archived = (sub) => allDecks().filter((d) => d.arch && (!sub || d.sub === sub));
const deck = (id) => decks().find((d) => d.id === id), decksOf = (sub) => decks().filter((d) => d.sub === sub);
let cardMemo = {};
function cards() {
  const a = Store.lists.cometDecks; if (cardMemo.a === a) return cardMemo.list;
  cardMemo = { a, list: [...a].filter(([, d]) => !d.arch).flatMap(([mod, d]) => Object.entries(d.cards || {}).sort((x, y) => x[0] < y[0] ? -1 : 1).map(([id, c]) => ({ ...c, id, mod, sub: d.sub }))) }; return cardMemo.list;
}
const cardOf = (id) => cards().find((c) => c.id === id);
// The number in front of a module's name shows beside the name, never in it.
const part = (d) => C.numbered(d?.n || 'Module'), titleOf = (id) => part(deck(id)).n, modLine = (d) => part(d).no ? `Module ${part(d).no}` : 'Module';
const FULL = 500; // a module is one saved entry, which has a size limit

// Quizzes and exams: cometTests/<id> { sub, n, d date, cd the countdown in Orbit it follows, mods }
const counts = () => orbit('countdown').list || [];
const tests = () => [...Store.lists.cometTests].map(([id, t]) => { const c = t.cd && counts().find((x) => x.i === t.cd); return { id, ...t, d: c?.d || t.d, live: !!c, mods: (t.mods || []).filter((m) => Store.lists.cometDecks.has(m) && !Store.lists.cometDecks.get(m).arch) }; }).sort((a, b) => a.d < b.d ? -1 : 1);
const upcoming = () => tests().filter((t) => t.d >= today()), test = (id) => tests().find((t) => t.id === id);
const near = (c) => { const t = upcoming().find((x) => x.mods.includes(c.mod)); return t ? C.between(today(), t.d) : null; };
const modWords = (t) => { const l = decks().filter((d) => t.mods.includes(d.id)).map((d) => part(d).n); return !l.length ? 'No modules ticked yet' : l.length <= 2 ? l.join(', ') : many(l.length, 'module'); };

// A scope is what a round or a chart covers: all, star, fade, s:<subject>, m:<module>, t:<test>.
function within(scope, starred = false) {
  const [k, id] = scope.split(/:(.*)/s), l = cards().filter((c) => k === 's' ? c.sub === id : k === 'm' ? c.mod === id : k === 'p' ? id === c.mod + '/' + c.p : k === 't' || k === 'd' ? test(id)?.mods.includes(c.mod) : k === 'star' ? c.star : k === 'x' ? id.split(',').includes(c.mod) : !subOf(c.sub)?.off);
  return starred ? l.filter((c) => c.star) : l;
}
const scopeName = (scope) => { const [k, id] = scope.split(/:(.*)/s); return k === 's' ? subName(id) : k === 'm' ? titleOf(id) : k === 'p' ? id.slice(id.indexOf('/') + 1) : k === 't' || k === 'd' ? test(id)?.n || 'Exam' : k === 'star' ? 'Starred' : k === 'x' ? 'Fading cards' : 'All cards'; };

let toastTimer;
function toast(text, undo, after) { clearTimeout(toastTimer); S.toast?.after?.(); S.toast = { text, undo, after }; draw(); toastTimer = setTimeout(() => { after?.(); set({ toast: null }); }, undo ? 6000 : 3000); }
const Toast = () => S.toast && html`<div class="toast" role="status"><span>${S.toast.text}</span>${S.toast.undo && html`<button data-snd="back" onClick=${() => { clearTimeout(toastTimer); const u = S.toast.undo; S.toast = null; u(); draw(); }}>Undo</button>`}</div>`;

const Top = ({ t, id, sub, children }) => html`<div class="top"><button class="icon" aria-label="Back" data-snd="back" onClick=${back}><${Icon} n="left" s="22" c="dim"/></button><div class="grow"><h1>${id && html`<${Dot} id=${id}/>`}<span>${t}</span></h1>${sub && html`<small>${sub}</small>`}</div>${children}</div>`;
const Dot = ({ id }) => html`<i class="dot" style=${`background:${tone(id)}`}></i>`;
const Star = ({ c }) => html`<button class="icon star" data-snd="star" aria-pressed=${!!c.star} aria-label=${(c.star ? 'Remove star from ' : 'Star ') + C.plain(c.t)} onClick=${(e) => { e.stopPropagation(); star(c); }}><${Icon} n="star" s="22" on=${c.star}/></button>`;
const star = (c) => Store.put('cometDecks', c.mod, { cards: { [c.id]: { star: cardOf(c.id)?.star ? null : true } } });
const Row = ({ to, act, i, c, id, n, sub, end, snd = 'open', ...rest }) => html`<button class="row" data-snd=${snd} onClick=${act || (() => go(to))} ...${rest}>${id !== undefined ? html`<${Dot} id=${id}/>` : i && html`<${Icon} n=${i} on=${i === 'star'} c=${c}/>`}<span class="grow">${n}${sub && html`<small>${sub}</small>`}</span>${end && html`<small>${end}</small>`}<${Icon} n="right" s="16"/></button>`;
// A laptop or a wide iPad in the new layout, where a page can show two things side by side.
const WIDE = matchMedia('(min-width:900px)'), wide = () => betaUi() && WIDE.matches; WIDE.addEventListener('change', () => draw());
// On a laptop a page fills the window in two columns, and only a column scrolls. Elsewhere the same parts stand under each other.
const pg = (more = '') => 'page' + more + (wide() ? ' wide fit' : ''), Two = ({ a, b, c = '' }) => wide() ? html`<div class=${'panes ' + c} key=${'two' + S.path}><div class="pane">${a}</div><div class="pane">${b}</div></div>` : html`${a}${b}`;
const betaUi = () => keep.get('betaUi') !== 'off';
const Level = ({ compact }) => { const l = C.level(mine().xp); return compact
  ? html`<div class="level slim"><b>Level ${l.n}</b><div class="bar" role="progressbar" aria-label="EXP" aria-valuenow=${l.in} aria-valuemax=${l.of}><i style=${`width:${l.in / l.of * 100}%`}></i></div><small>${l.in} / ${l.of} EXP</small></div>`
  : html`<div class="level"><div class="between"><b>Level ${l.n}</b><small>${l.in} of ${l.of} EXP</small></div><div class="bar" role="progressbar" aria-label="EXP" aria-valuenow=${l.in} aria-valuemax=${l.of}><i style=${`width:${l.in / l.of * 100}%`}></i></div></div>`; };
addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || S.dialog || e.target.matches?.('input, textarea, select') || ['round', 'sheet'].includes(S.path.split('/')[0])) return;
  const el = document.getElementById('find-home') || document.getElementById('find-all') || document.getElementById('find');
  if (el) { e.preventDefault(); el.focus(); }
});


const remember = (scope) => { const l = within(scope).filter((c) => c.r), now = Date.now(); return l.length ? Math.round(l.reduce((n, c) => n + C.recall(c, now), 0) / l.length * 100) + '%' : 'New'; };
const Order = () => html`<div class="pick" role="group" aria-label="Order">${[['', 'Shuffled'], [true, 'In order']].map(([k, n]) => html`<button aria-pressed=${!!mine().order === !!k} onClick=${() => Store.put('cometPrefs', 'main', { order: k || null })}>${n}</button>`)}</div>`;
// Every card at once. Not shown when a normal round already has them all.
const All = ({ scope, mode, n, starred }) => n > C.ROUND && html`<button class="line" data-snd="start" onClick=${() => startRound(scope, mode, starred, true)}><${Icon} n="sync"/>Study all ${many(n, 'card')}</button><${Order}/>`;
const MODES = [['mixed', 'Mixed', 'A bit of everything'], ['cards', 'Flashcards', 'Flip and rate yourself'], ['quiz', 'Multiple choice', 'Pick from four answers'], ['pick', 'Select all that apply', 'Find everything on a list'], ['fill', 'Fill in the blank', 'Type the highlighted or missing words'], ['ident', 'Identification', 'Read the meaning, name the term'], ['tf', 'True or false', 'Decide if it is right'], ['match', 'Matching', 'Pair terms with meanings'], ['mix', 'Mix-ups', 'Tell apart the ones you confuse'], ['listen', 'Listen', 'Hear the question, think, then hear the answer'], ['cases', 'Situations', 'Ten short cases, written by Gemini from these cards']];
const MODEICON = { mixed: ['sync', 'purple'], cards: ['cards', 'blue'], quiz: ['todo', 'teal'], fill: ['pencil', 'orange'], ident: ['eye', 'pink'], pick: ['spread', 'blue'], tf: ['check', 'teal'], match: ['link', 'purple'], mix: ['flip', 'pink'], listen: ['sound', 'blue'], cases: ['bulb', 'orange'] };
// Every mode in the open: on a subject, a module and an exam as tiles, and for the starred cards as a page of its own.
// Mixed has no tile, because the big button beside them already starts it.
function ModeSet({ scope, full }) {
  const only = S.only === 'star' && scope !== 'star', list = within(scope, only), pairs = mixOf(scope, only), stars = scope !== 'star' && (only || within(scope, true).length > 0), pool = cards().filter((c) => list.some((x) => x.sub === c.sub)), has = (k) => k === 'mixed' || k === 'cards' || k === 'cases' || k === 'listen' || (k === 'mix' ? pairs.length > 0 : k === 'match' ? new Set(list.filter((c) => C.can('match', c, pool)).map((c) => C.norm(c.t))).size > 1 : list.some((c) => C.can(k, c, pool)));
  const need = { quiz: 'Needs a few more cards', tf: 'Needs one more card', fill: 'Highlight key terms on the cards first', pick: 'Needs cards with a list as the answer', ident: 'These answers are too long to type', match: 'Needs one more short card', mix: 'Nothing mixed up yet' }, open = casesOf(scope);
  const rows = MODES.filter(([k]) => full || k !== 'mixed').map(([k, n, what]) => { const ok = list.length > 0 && has(k), now = k === 'mix' && pairs.length && !full ? many(pairs.length, 'pair') : k !== 'cases' ? '' : P.busy === 'cases' ? `Writing them. ${P.n} of ${P.of} so far` : P.for === 'cases' && P.msg ? P.msg : open ? `Go on: ${Object.keys(open.ans).length} of ${open.qs.length} answered` : ''; return { k, n, i: MODEICON[k][0], c: MODEICON[k][1], sub: now || (ok || !list.length ? full ? what : '' : need[k]), off: !ok || (k === 'cases' && !!P.busy), act: () => k === 'cases' ? open ? go('sheet/' + open.id) : makeCases(scope, only) : k === 'listen' ? startListen(scope, only, S.all && list.length > C.ROUND) : startRound(scope, k, only, S.all && list.length > C.ROUND) }; });
  return html`<div class="modeopts">${list.length > C.ROUND && html`<div class="pick" role="group" aria-label="How many"><button aria-pressed=${!S.all} onClick=${() => set({ all: false })}>Sets of ${C.ROUND}</button><button aria-pressed=${S.all} onClick=${() => set({ all: true })}>All ${list.length}</button></div>`}${list.length > 1 && html`<${Order}/>`}</div>
    ${full ? html`<div class="rows">${rows.map((x) => html`<${Row} key=${x.k} i=${x.i} c=${x.c} n=${x.n} sub=${x.sub} disabled=${x.off} snd="start" act=${x.act}/>`)}</div>` : html`<div class="modes">${rows.map((x) => html`<button class="mode" key=${x.k} style=${`--c:var(--${x.c})`} data-snd="start" disabled=${x.off} onClick=${x.act}><${Icon} n=${x.i}/><span>${x.n}${x.sub && html`<small>${x.sub}</small>`}</span></button>`)}</div>`}
    ${stars && html`<label class="check plain"><input type="checkbox" checked=${only} onChange=${() => set({ only: only ? '' : 'star' })}/><span>Starred cards only</span></label>`}`;
}
const Modes = ({ scope }) => html`<div class=${pg(' sheetlike')}><${Top} t="Modes"/><p>${scopeName(scope)}, ${many(within(scope).length, 'card')}</p><${ModeSet} scope=${scope} full=${true}/></div>`;

const Stats = ({ now }) => html`<div class="top home"><h1>Stats</h1></div><${Seg} l="Stats" now=${now} of=${[['memory', 'Memory', 'chart', 'teal'], ['ahead', 'Cards ahead', 'bars', 'orange']]} on=${swapTo}/>`;
const Cover = ({ scope, path }) => html`<label class="between"><span>Show</span><select id="cover" value=${scope} onChange=${(e) => { swapTo(path + '/' + e.target.value); }}><option value="all">All cards</option>${upcoming().filter((t) => t.mods.length).map((t) => html`<option value=${'t:' + t.id}>${t.n}</option>`)}${subsNow().map((x) => html`<option value=${'s:' + x.id}>${subName(x.id)}</option>`)}</select></label>`;
function Memory({ scope = 'all' }) {
  const list = within(scope), now = Date.now(), t = scope[0] === 't' ? test(scope.slice(2)) : null, days = t && t.d > today() ? Math.min(60, C.between(today(), t.d)) : 14, v = C.curve(list, now, days), pc = (x) => Math.round(x * 100) + '%';
  const mods = decks().map((d) => { const l = list.filter((c) => c.mod === d.id && c.r); return { d, r: l.length ? l.reduce((n, c) => n + C.recall(c, now), 0) / l.length : null }; }).filter((x) => x.r !== null).sort((a, b) => a.r - b.r);
  if (!v) return html`<div class=${pg()}><${Stats} now="memory"/><${Cover} scope=${scope} path="memory"/><p>Study a few cards first. Then this shows how much you'd likely remember, and what is fading.</p></div>`;
  const low = Math.max(0, Math.floor(Math.min(...v.without, ...v.with) * 4 - 0.01) / 4), X = (n) => 40 + n / days * 296, Y = (r) => 24 + (1 - r) / (1 - low) * 120, path = (l) => l.map((r, n) => (n ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(r).toFixed(1)).join(''), a = v.with.at(-1), b = v.without.at(-1), close = Y(b) - Y(a) < 34, over = Math.max(11, Math.min(...v.with.filter((_, n) => X(n) > 170).map(Y)) - 9);
  return html`<div class=${pg()}><${Stats} now="memory"/><${Two} a=${html`<${Cover} scope=${scope} path="memory"/><div><div class="huge">${pc(v.now)}</div><span>What you'd likely remember today of the ${many(v.known, 'card')} you've studied</span></div>
    <svg class="plot" viewBox="0 0 350 176" role="img" aria-label=${`Now ${pc(v.now)}. In ${days} days, ${pc(a)} with daily rounds and ${pc(b)} without.`}>${[1, (1 + low) / 2, low].map((r) => html`<g><path class="grid" d=${`M40 ${Y(r)}H336`}/><text x="32" y=${Y(r) + 4} text-anchor="end">${pc(r)}</text></g>`)}<path class="fade" d=${path(v.without)}/><path class="keep" d=${path(v.with)}/><circle class="k" cx=${X(days)} cy=${Y(a)} r="4"/><circle class="f" cx=${X(days)} cy=${Y(b)} r="4"/><text class="b" x="330" y=${over} text-anchor="end">With daily rounds ${pc(a)}</text><text class="b" x="330" y=${Math.min(158, Y(b) + (close ? 26 : 18))} text-anchor="end">Without ${pc(b)}</text><text x="40" y="172">Today</text><text x="336" y="172" text-anchor="end">${C.say(C.addDays(today(), days), { month: 'short', day: 'numeric' })}</text></svg>
    `} b=${html`<${Reasons} scope=${scope}/><section><h2>Fading first</h2><div class="rows">${mods.map(({ d, r }) => html`<button class="fades" key=${d.id} data-snd="open" onClick=${() => go('m/' + d.id)}><span class="between"><b>${part(d).n}</b><b>${pc(r)}</b></span><span class="bar tone" style=${hue(d.sub)}><i style=${`width:${r * 100}%`}></i></span></button>`)}</div>${v.fresh > 0 && html`<small>${many(v.fresh, 'new card')} not counted yet.</small>`}</section>
    <div class="foot"><button class="main" data-snd="start" onClick=${() => startRound('x:' + mods.slice(0, 3).map((x) => x.d.id).join(','), 'mixed')}>Review the fading ones</button><small>These are estimates. They get better the more you answer.</small></div>`}/></div>`;
}
let aheadMemo = {};
function aheadNow() { const l = within('all'), d = today(); if (aheadMemo.a === cardMemo.a && aheadMemo.d === d && aheadMemo.s === subs()) return aheadMemo.v; aheadMemo = { a: cardMemo.a, d, s: subs(), v: C.ahead(l, Date.now(), { dayOf }) }; return aheadMemo.v; }
const lasts = (n) => { const m = Math.max(1, Math.round(n * (mine().per || 20000) / 6e4)); return m < 90 ? many(m, 'minute') : `${Math.round(m / 30) / 2} hours`; };
function Ahead() {
  const days = aheadNow(), week = S.span === 7, bars = week ? days.slice(0, 7).map((x, i) => ({ ...x, w: i ? C.say(x.d, { weekday: 'short' }) : 'Today', full: i ? say(x.d) : 'Today' })) : [0, 1, 2, 3].map((k) => { const l = days.slice(k * 7, k * 7 + 7), by = {}; l.forEach((x) => Object.entries(x.by).forEach(([s, n]) => { by[s] = (by[s] || 0) + n; })); return { d: l[0].d, n: l.reduce((n, x) => n + x.n, 0), by, w: k ? C.say(l[0].d, { month: 'short', day: 'numeric' }) : 'This week', full: k ? `Week of ${C.say(l[0].d, { month: 'short', day: 'numeric' })}` : 'The next 7 days' }; });
  const total = bars.reduce((n, x) => n + x.n, 0), top = Math.max(1, ...bars.map((x) => x.n)), at = bars[Math.min(S.bar, bars.length - 1)];
  return html`<div class=${pg()}><${Stats} now="ahead"/><${Two} a=${html`<div class="pick"><button aria-pressed=${week} onClick=${() => set({ span: 7, bar: 0 })}>7 days</button><button aria-pressed=${!week} onClick=${() => set({ span: 28, bar: 0 })}>4 weeks</button></div>
    <div><div class="huge">${many(total, 'card')}</div><span>in the next ${week ? '7 days' : '4 weeks'}${total ? `, about ${lasts(total)}` : ''}</span></div>
    <div class="bars" role="group" aria-label="Cards ahead">${bars.map((x, i) => html`<button key=${x.d} aria-pressed=${x === at} aria-label=${`${x.full}, ${many(x.n, 'card')}`} onClick=${() => set({ bar: i })}><b>${x.n}</b><i style=${`height:${Math.round(x.n / top * 150)}px`}></i><small>${x.w}</small></button>`)}</div>
    `} b=${html`<section><h2>${at.full}, ${many(at.n, 'card')}</h2><div class="rows">${Object.entries(at.by).sort((a, b) => b[1] - a[1]).map(([s, n]) => html`<div class="plainrow" key=${s}><${Dot} id=${s}/><span class="grow">${subName(s)}</span><b>${n}</b></div>`)}</div></section><div class="foot"><small>An estimate, if you study every day. It includes up to 10 new cards a day, and changes as you answer and add cards.</small></div>`}/></div>`;
}

async function saveFile(name, data, type = 'application/json') {
  const file = new File([data], name, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function backup() { set({ msg: 'Collecting your cards…' }); try { await saveFile(`comet-copy-${today()}.json`, JSON.stringify({ app: 'comet', saved: new Date().toISOString(), ...await Store.all() })); Store.put('cometPrefs', 'main', { lastBackup: Date.now() }); set({ msg: 'Copy ready.' }); } catch { set({ msg: "Couldn't reach everything just now. Check your internet and try again." }); } }
async function restore(file) { if (!file) return; try { const x = JSON.parse(await file.text()); if (x.app !== 'comet') throw 0; set({ msg: 'Bringing it back…' }); await Store.swap(x); set({ msg: 'Done. Cards from the copy are back.' }); } catch (e) { set({ msg: e === 0 || e instanceof SyntaxError ? "That file isn't a copy from Comet." : "Couldn't finish. Check your internet and try again." }); } }
const Pick = ({ of, now, on, l }) => html`<div class="pick" role="group" aria-label=${l} style=${`--n:${of.length}`}>${of.map(([k, t]) => html`<button type="button" key=${k} data-snd="none" aria-pressed=${now === k} onClick=${() => { on(k); play('tap'); }}>${t}</button>`)}</div>`;
function Settings() {
  const p = soundPrefs(), sound = (x) => { keep.set('sounds', { ...soundPrefs(), ...x }); draw(); }, look = (x) => { Look.set(x); draw(); };
  const backed = mine().lastBackup, stale = backed && Date.now() - backed > 30 * C.DAY;
  return html`<div class=${pg()}><${Top} t="Settings"/><${Two} a=${html`
    <section><h2>Sounds</h2><${Pick} l="Sounds" now=${p.on} on=${(on) => sound({ on })} of=${[['all', 'All'], ['rounds', 'Only rounds'], ['none', 'None']]}/>${p.on !== 'none' && html`<label class="between"><span>Volume</span><input id="vol" type="range" min="5" max="100" step="5" value=${p.vol} onInput=${(e) => sound({ vol: +e.target.value })} onChange=${() => play('yes')}/></label>`}<small>On this device. Only rounds keeps the sounds for answers and finished rounds.</small></section>
    <section><h2>Look</h2><${Pick} l="Look" now=${Look.theme} on=${(theme) => look({ theme })} of=${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]}/><div class="between"><span>Text size</span><div class="step"><button class="line" aria-label="Smaller" disabled=${Look.size <= 70} onClick=${() => look({ size: Look.size - 5 })}><${Icon} n="down"/></button><output>${Look.size}%</output><button class="line" aria-label="Larger" disabled=${Look.size >= 130} onClick=${() => look({ size: Look.size + 5 })}><${Icon} n="up"/></button></div></div><label class="check plain"><input id="betaui" type="checkbox" checked=${betaUi()} onChange=${() => { keep.set('betaUi', betaUi() ? 'off' : 'on'); draw(); }}/><span>New layout (beta)</span></label></section>
    `} b=${html`
    <section><h2>Studying</h2><label class="check plain"><input id="think" type="checkbox" checked=${!mine().quick} onChange=${() => Store.put('cometPrefs', 'main', { quick: mine().quick ? null : true })}/><span>Think of the answer first, before the options show</span></label><label class="check plain"><input id="sitmiss" type="checkbox" checked=${!mine().nosit} onChange=${() => Store.put('cometPrefs', 'main', { nosit: mine().nosit ? null : true })}/><span>Count Situations misses in the refresher sheet</span></label><label class="check plain"><input id="examret" type="checkbox" checked=${!!mine().examRet} onChange=${() => Store.put('cometPrefs', 'main', { examRet: mine().examRet ? null : true })}/><span>Tighter review gaps for upcoming exams</span></label></section>
    <section><h2>EXP</h2><label class="check plain"><input id="xp" type="checkbox" checked=${!mine().noxp} onChange=${() => Store.put('cometPrefs', 'main', { noxp: mine().noxp ? null : true })}/><span>Show EXP and levels</span></label></section>
    <section><h2>Copy of your cards</h2><div class="two"><button class="line" data-snd="save" onClick=${backup}><${Icon} n="save"/>Save a copy</button><label class="line file"><${Icon} n="up"/>Bring one back<input id="restore" type="file" accept=".json,application/json" onChange=${(e) => { restore(e.target.files[0]); e.target.value = ''; }}/></label></div>${backed ? html`<small>${stale ? `Last saved ${say(dayOf(backed))} — over 30 days ago. Consider saving a fresh copy.` : `Last saved ${say(dayOf(backed))}.`}</small>` : cards().length >= 10 && html`<small>You haven't saved a backup copy yet.</small>`}<small>Bringing a copy back replaces the modules in it with how they were, and leaves the others alone.</small>${S.msg && html`<p role="status">${S.msg}</p>`}</section>
    <section><h2>Account</h2><p>${Store.email}, the same as Orbit.</p><button class="line" onClick=${async () => { if (await Store.signOut() === false) toast('Some changes are still waiting to sync. Go online first.'); }}>Sign out</button></section>`}/></div>`;
}

// Dialogs
function Dialog({ label, children, onSubmit }) {
  const ref = useRef(); useEffect(() => { ref.current.showModal(); }, []);
  return html`<dialog ref=${ref} aria-label=${label} onClose=${() => set({ dialog: null })} onClick=${(e) => { if (e.target === ref.current) ref.current.close(); }}><form class="stack" onSubmit=${(e) => { e.preventDefault(); if (onSubmit() !== false) ref.current.close(); }}><div class="top"><h1>${label}</h1><button type="button" class="icon" aria-label="Close" data-snd="back" onClick=${() => ref.current.close()}><${Icon} n="x" s="22"/></button></div>${children}</form></dialog>`;
}
const shut = () => document.querySelector('dialog[open]')?.close(), onD = (p) => set({ dialog: { ...S.dialog, bad: '', ...p } });
function ModDialog() {
  const e = S.dialog, list = decksOf(e.sub), at = list.findIndex((d) => d.id === e.id);
  const save = () => { const typed = C.numbered(e.n.trim()), no = typed.no || e.no.trim(); if (!e.n.trim()) { onD({ bad: 'Give it a name.' }); return false; } const n = (no ? no + '. ' : '') + typed.n; play('save'); if (e.id) Store.put('cometDecks', e.id, { n }); else newDeck(e.sub, n); };
  const move = (k) => { const l = [...list]; l.splice(at + k, 0, l.splice(at, 1)[0]); Store.put(l.map((d, o) => ['cometDecks', d.id, { o: o + 1 }])); };
  const drop = () => { shut(); back(); dropDeck(e.id); }, away = () => { shut(); back(); archive(e.id); };
  return html`<${Dialog} label=${e.id ? 'Module' : 'New module'} onSubmit=${save}><div class="with numbered"><label><b>Number</b><input id="mod-no" autocomplete="off" inputmode="numeric" maxlength="3" value=${e.no} onInput=${(ev) => onD({ no: ev.target.value.replace(/\D/g, '') })}/></label><label class="grow"><b>Name</b><input id="mod-n" autocomplete="off" placeholder="Mood disorders" value=${e.n} onInput=${(ev) => onD({ n: ev.target.value })}/></label></div>${e.bad && html`<p role="alert">${e.bad}</p>`}
    ${e.id && html`<div class="two"><button type="button" class="line" disabled=${at <= 0} onClick=${() => move(-1)}><${Icon} n="up"/>Move up</button><button type="button" class="line" disabled=${at >= list.length - 1} onClick=${() => move(1)}><${Icon} n="down"/>Move down</button></div>`}<button class="main" data-snd="none">Save</button>${e.id && html`<button type="button" class="line" onClick=${away}><${Icon} n="box" c="blue"/>Archive module</button><button type="button" class="line" data-snd="drop" onClick=${drop}><${Icon} n="trash" c="bad"/>Delete module and its cards</button>`}<//>`;
}
const hue = (id) => `--c:light-dark(${tone(id)},color-mix(in srgb,${tone(id)} 70%,white))`;
// Both can be undone. Pictures go only once the Undo is gone.
function dropDeck(id) { const doc = Store.lists.cometDecks.get(id), pics = Object.values(doc.cards || {}).map((c) => c.pic).filter(Boolean); Store.remove('cometDecks', id); toast(`Deleted ${part(doc).n}`, () => Store.put('cometDecks', id, doc), () => pics.forEach(Store.dropPic)); }
function archive(id, on = true) { const n = part(Store.lists.cometDecks.get(id)).n, put = (x) => Store.put('cometDecks', id, { arch: x || null }); put(on); toast(on ? `${n} archived` : `${n} is back`, () => put(!on)); }
const nextNo = (sub) => { const l = decksOf(sub).map((d) => +part(d).no).filter(Boolean); return l.length || !decksOf(sub).length ? String(Math.max(0, ...l) + 1) : ''; };
function newDeck(sub, n) { const id = uid(); Store.put([...keptSub(sub), ['cometDecks', id, { sub, n, o: Math.max(0, ...decksOf(sub).map((d) => d.o || 0)) + 1, t: Date.now() }]]); return id; }
function TestDialog() {
  const e = S.dialog, from = !e.sub ? [] : counts().filter((x) => x.d >= today() && (!x.sub || x.sub === e.sub) && !tests().some((t) => t.cd === x.i && t.id !== e.id));
  const save = () => {
    const n = e.n.trim(); if (!e.sub) { onD({ bad: 'Pick a subject.' }); return false; } if (!n || !e.d) { onD({ bad: n ? 'Pick the day.' : 'Give it a name.' }); return false; } play('save');
    const id = e.id || uid(), doc = { n, d: e.d, cd: e.cd || null }; Store.put([...keptSub(e.sub), ['cometTests', id, e.id ? doc : { ...doc, sub: e.sub, mods: [], t: Date.now() }]]); if (!e.id) go('t/' + id);
  };
  const drop = () => { const { ...doc } = Store.lists.cometTests.get(e.id); shut(); back(); Store.remove('cometTests', e.id); toast(`Deleted ${doc.n}`, () => Store.put('cometTests', e.id, doc)); };
  return html`<${Dialog} label=${e.id ? 'Quiz or exam' : 'New quiz or exam'} onSubmit=${save}>${e.pick && html`<${SubjectPick} id="test-sub" value=${e.sub} on=${(sub) => onD({ sub, cd: '' })}/>`}${from.length > 0 && html`<div class="stack"><b>From Orbit's Countdown</b><div class="chips">${from.map((x) => html`<button type="button" key=${x.i} aria-pressed=${e.cd === x.i} onClick=${() => onD(e.cd === x.i ? { cd: '' } : { cd: x.i, n: e.n.trim() || x.n, d: x.d })}>${x.n}<small>${say(x.d)}</small></button>`)}</div></div>`}
    <label for="test-n"><b>Name</b></label><input id="test-n" autocomplete="off" placeholder="Midterm" value=${e.n} onInput=${(ev) => onD({ n: ev.target.value })}/><label for="test-d"><b>Day</b></label><input id="test-d" type="date" disabled=${!!e.cd} value=${e.d} onInput=${(ev) => onD({ d: ev.target.value })}/>${e.cd && html`<small>The day follows Orbit. Change it there, or tap it above to let go.</small>`}${e.bad && html`<p role="alert">${e.bad}</p>`}
    <button class="main" data-snd="none">Save</button>${e.id && html`<button type="button" class="line" data-snd="drop" onClick=${drop}><${Icon} n="trash"/>Delete. The cards stay</button>`}<//>`;
}

const WHY = { 'auth/invalid-credential': "That email and password don't match.", 'auth/wrong-password': "That email and password don't match.", 'auth/user-not-found': "That email and password don't match.", 'auth/invalid-email': "That email doesn't look right.", 'auth/email-already-in-use': 'That email already has an account. Sign in instead.', 'auth/weak-password': 'Use at least 6 characters.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.', 'auth/network-request-failed': 'You seem to be offline.' };
function Login() {
  const f = S.login, on = (p) => set({ login: { ...S.login, ...p } }), oops = (x) => on({ wait: false, msg: WHY[x.code] || "That didn't work. Please try again." });
  const enter = async (e) => { e.preventDefault(); on({ wait: true, msg: '' }); try { await (f.make ? Store.signUp : Store.signIn)(f.email.trim(), f.pass); on({ pass: '', wait: false }); } catch (x) { oops(x); } };
  const forgot = async () => { if (!f.email.trim()) return on({ msg: 'Type your email first.' }); try { await Store.forgot(f.email.trim()); on({ msg: 'If that email has an account, a reset link is on its way.' }); } catch (x) { oops(x); } };
  return html`<form class="page login stack" onSubmit=${enter}><b>Comet</b><h1>${f.make ? 'Create your account' : 'Sign in'}</h1><p>${f.make ? 'It also works in Orbit.' : 'Use your Orbit email and password.'}</p><label for="email"><b>Email</b></label><input id="email" type="email" required autocomplete="username" value=${f.email} onInput=${(e) => on({ email: e.target.value })}/><label for="password"><b>Password</b></label><input id="password" type="password" required minlength="6" autocomplete=${f.make ? 'new-password' : 'current-password'} value=${f.pass} onInput=${(e) => on({ pass: e.target.value })}/>${f.msg && html`<p role="alert">${f.msg}</p>`}
    <button class="main" data-snd="start" disabled=${f.wait}>${f.wait ? 'One moment…' : f.make ? 'Create account' : 'Sign in'}</button><button type="button" class="line" onClick=${() => on({ make: !f.make, msg: '' })}>${f.make ? 'I have an account' : "I don't have one yet"}</button>${!f.make && html`<button type="button" class="link" onClick=${forgot}>I forgot my password</button>`}</form>`;
}
const Trouble = () => Store.error && html`<div class="trouble" role="alert"><span>${Store.error === 'full' ? "Today's free storage limit is used up. Your changes are kept here. Try again tomorrow." : "Something didn't save."}</span><button class="line" onClick=${Store.retry}>Try again</button></div>`;
const Newer = () => ready() && !midway() && html`<div class="trouble" role="status"><span>A newer Comet is ready.</span><button class="line" data-snd="start" onClick=${updateNow}>Update</button></div>`;
function Page() {
  const [k, a] = S.path.split(/\/(.*)/s), id = a && decodeURIComponent(a);
  if (k === 'go' && id) { queueMicrotask(() => { if (S.path !== 'go/' + a) return; swapTo('m/' + a); if (deck(id) && within('m:' + id).length) startRound('m:' + id, 'mixed'); }); return html`<div class="wait">Starting…</div>`; } // Orbit's Study opens a deck this way
  return k === 'subjects' ? html`<${Subjects}/>` : k === 'exams' ? html`<${Exams}/>` : k === 'recent' ? html`<${Recent}/>` : k === 'arch' && id ? html`<${Archived} id=${id}/>` : k === 's' && id ? html`<${Subject} id=${id}/>` : k === 'm' && id ? html`<${Deck} id=${id}/>` : ['mp', 'mc', 'mm'].includes(k) && id ? html`<${Deck} id=${id} tab=${k}/>` : k === 't' && id ? html`<${Exam} id=${id}/>` : k === 'fresh' && id ? html`<${Refresh} id=${id}/>` : k === 'plan' && id ? html`<${Plan} id=${id}/>` : k === 'pred' && id ? html`<${Predict} id=${id}/>` : k === 'timed' && id ? html`<${Timed} id=${id}/>` : k === 'sheet' && id ? html`<${Sheet} id=${id}/>` : k === 'modes' ? html`<${Modes} scope=${id || 'all'}/>` : k === 'memory' ? html`<${Memory} scope=${id || 'all'}/>` : k === 'ahead' ? html`<${Ahead}/>` : k === 'add' ? html`<${Add} mod=${id}/>` : k === 'listen' ? html`<${Listen}/>` : k === 'round' ? html`<${Round}/>` : k === 'notes' ? html`<${Notes} id=${id}/>` : k === 'settings' ? html`<${Settings}/>` : html`<${Home}/>`;
}
const DIALOGS = { mod: () => ModDialog, test: () => TestDialog, card: () => CardDialog, vault: () => VaultDialog };
function App() {
  const st = Store.state; if (st === 'signedout') return html`<main id="main"><${Login}/></main>`;
  if (st !== 'ready') return html`<div class="wait">${st === 'offline' ? "Couldn't open Comet. Check your internet, then try again." : st === 'lost' ? 'The connection to your cards stopped.' : Store.slow ? 'Still opening. The internet seems slow…' : 'Opening…'}${(st === 'offline' || st === 'lost') && html`<button class="line" onClick=${() => location.reload()}>Try again</button>`}</div>`;
  const D = S.dialog && DIALOGS[S.dialog.k](), at = S.path.split('/')[0], bar = at !== 'round' && at !== 'sheet';
  return html`<div class=${'shell' + (betaUi() ? ' beta' : '')}>${bar && html`<${Side}/>`}<main id="main"><${Trouble}/><${Newer}/>${Page()}</main></div><${Making}/>${['', 'subjects', 's', 'exams', 't', 'plan', 'fresh', 'memory', 'ahead', 'recent', 'arch', 'notes'].includes(at) && html`<${Tabs}/>`}${D && html`<${D} key=${S.dialog.k + (S.dialog.id || '')}/>`}<${Toast}/>`;
}
let queued = false;
function draw() { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(html`<${App}/>`, document.getElementById('app')); if (Store.state === 'ready') fetchNotion(); }); }
