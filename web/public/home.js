// The four tabs, a subject and a module.
const TABS = [['', 'Home', 'home', 'pink'], ['subjects', 'Subjects', 'folder', 'blue'], ['exams', 'Exams', 'hourglass', 'orange'], ['memory', 'Stats', 'chart', 'teal']];
const tabNow = () => { const k = S.path.split('/')[0]; return ['subjects', 's', 'm', 'mm', 'arch'].includes(k) ? 'subjects' : ['exams', 't'].includes(k) ? 'exams' : ['memory', 'ahead'].includes(k) ? 'memory' : ['', 'recent'].includes(k) ? '' : null; };
const TabList = () => TABS.map(([k, n, i, c]) => html`<button key=${n} aria-current=${tabNow() === k ? 'page' : null} style=${`--c:var(--${c})`} data-snd="open" onClick=${() => go(k)}><span><${Icon} n=${i} s="22"/></span>${n}</button>`);
const Tabs = () => html`<nav class="tabs" aria-label="Main">${TabList()}</nav>`;
const Side = () => html`<nav class="side" aria-label="Main"><b>Comet</b>${TabList()}<button class="main" data-snd="open" onClick=${() => go('add')}><${Icon} n="plus"/>Add cards</button><button class="quiet" data-snd="open" onClick=${() => go('settings')}><${Icon} n="gear" c="purple"/>Settings</button>${!mine().noxp && html`<${Level}/>`}</nav>`;
const Seg = ({ of, now, on, l }) => html`<div class="seg" role="group" aria-label=${l}>${of.map(([k, n, i, c]) => html`<button key=${k} aria-pressed=${now === k} onClick=${() => on(k)}><${Icon} n=${i} s="18" c=${c}/>${n}</button>`)}</div>`;
// How much of a module or subject you've studied at least once. A star when that is all of it.
const share = (l) => l.length ? Math.floor(l.filter((c) => c.r).length / l.length * 100) : 0;
function Ring({ p, s = 52, w = 6 }) {
  const r = (s - w) / 2, c = 2 * Math.PI * r;
  return html`<span class="ring" role="img" aria-label=${`${p}% studied`} style=${`width:${s}px;height:${s}px`}><svg width=${s} height=${s} viewBox=${`0 0 ${s} ${s}`}><circle cx=${s / 2} cy=${s / 2} r=${r} stroke-width=${w}/>${p > 0 && html`<circle class="on" cx=${s / 2} cy=${s / 2} r=${r} stroke-width=${w} stroke-dasharray=${`${c * p / 100} ${c}`}/>`}</svg>${p === 100 ? html`<${Icon} n="star" s=${Math.round(s * 0.46)} on=${true}/>` : html`<b>${p}%</b>`}</span>`;
}
const More = ({ to, t = 'View all' }) => html`<button class="more" data-snd="open" onClick=${() => go(to)}>${t}</button>`;

// What the next round would be about, for the home screen.
function nextUp(scope = 'all') {
  const all = within(scope), due = all.filter(isDue).length, fresh = all.filter((c) => !c.r).length;
  const got = C.pick(all, Date.now(), { isDue, near, random: () => 0, size: Math.min(C.ROUND, due + fresh) || C.ROUND }), t = upcoming().find((x) => C.between(today(), x.d) <= C.SOON && got.filter((c) => x.mods.includes(c.mod)).length > got.length / 2);
  return { n: got.length, ready: due + fresh, test: t };
}
const Term = () => { const l = termsNow(), now = subs().term; return l.length > 1 && html`<select id="term" aria-label="Term" value=${termNow()} onChange=${(e) => { const t = e.target.value; Store.put('cometPrefs', 'main', { term: t === now ? null : t }); }}><option value="All">All terms</option>${l.map((t) => html`<option key=${t} value=${t}>${t}${t === now ? ' (now)' : ''}</option>`)}</select>`; };

// The modules you studied last. One you took off the list returns when you study it again.
function recent() {
  const off = mine().hid || {}; return decks().filter((d) => !subOf(d.sub)?.off).map((d) => { const l = cards().filter((c) => c.mod === d.id); return { d, n: l.length, p: share(l), l: Math.max(0, ...l.map((c) => c.l || 0)) }; }).filter((x) => x.l && x.l > (off[x.d.id] || 0)).sort((a, b) => b.l - a.l);
}
function Jump({ x: { d, n, p } }) {
  const id = d.id, open = S.menu === id, close = { menu: '', ask: '' }, item = (i, c, t, sub, f, snd = 'tap') => html`<button role="menuitem" data-snd=${snd} onClick=${() => { Object.assign(S, close); f(); draw(); }}><${Icon} n=${i} c=${c}/><span><b>${t}</b><small>${sub}</small></span></button>`;
  return html`<div class="jump tone" style=${hue(d.sub)}><div class="jumprow"><button class="grow" data-snd="open" onClick=${() => go('m/' + id)}><${Ring} p=${p}/><span class="grow"><b>${part(d).n}</b><small>${part(d).no ? `Module ${part(d).no}, ` : ''}<span class="nb">${subName(d.sub)}</span></small></span></button><button class="icon" aria-label=${'Options for ' + part(d).n} aria-expanded=${open} onClick=${() => set({ menu: open ? '' : id, ask: '' })}><${Icon} n="more" s="22" c="dim"/></button></div>
    ${open && html`<div class="shade" onClick=${() => set(close)}></div><div class="menu" role="menu" aria-label=${part(d).n}>${item('x', 'dim', 'Remove from this list', 'Until you study it again', () => { Store.put('cometPrefs', 'main', { hid: { [id]: Date.now() } }); toast(`${part(d).n} removed`, () => Store.put('cometPrefs', 'main', { hid: { [id]: null } })); })}${item('box', 'blue', 'Archive module', 'Keeps all its cards', () => archive(id))}${item('trash', 'bad', 'Delete module', `Erases its ${many(n, 'card')}`, () => { S.ask = id; })}</div>`}
    ${S.ask === id && html`<div class="ask"><span>Delete <b>${part(d).n}</b> and its ${many(n, 'card')}?</span><div class="two"><button class="line" data-snd="back" onClick=${() => set(close)}>Keep it</button><button class="danger" data-snd="drop" onClick=${() => { Object.assign(S, close); dropDeck(id); }}>Delete</button></div></div>`}</div>`;
}
const ExamTile = ({ t }) => html`<button class="tile" key=${t.id} style="--c:var(--orange)" data-snd="open" onClick=${() => go('t/' + t.id)}><${Icon} n="hourglass" s="24"/><span class="grow"><b class="named"><${Dot} id=${t.sub}/><span>${t.n}</span></b><small>${modWords(t)}</small></span><b>${t.d >= today() ? left(t.d) : say(t.d)}</b></button>`;
const addTest = (sub) => set({ dialog: { k: 'test', sub: sub || '', pick: !sub, n: '', d: '', cd: '', mods: [] } });
const SubRows = () => { const list = subs().list.filter((x) => !x.off && C.inTerm(x.term, termNow())); return html`<${Term}/><div class="rows">${list.map((x) => { const l = cards().filter((c) => c.sub === x.id); return html`<${Row} key=${x.id} to=${'s/' + x.id} id=${x.id} n=${subName(x.id)} sub=${l.length > 0 && many(l.length, 'card')} end=${l.length ? share(l) === 100 ? 'Done' : share(l) + '%' : 'No cards'}/>`; })}</div>${!list.length && html`<${FirstSubject}/>`}`; };
function Home() {
  const all = within('all'), up = upcoming(), next = nextUp(), last = recent();
  return html`<div class="page home" id="home"><div class="top home phone"><h1>Comet</h1><button class="icon" aria-label="Settings" data-snd="open" onClick=${() => go('settings')}><${Icon} n="gear" s="22" c="purple"/></button><button class="icon" aria-label="Add cards" data-snd="open" onClick=${() => go('add')}><${Icon} n="plus" s="22" c="pink"/></button></div>
    ${!mine().noxp && html`<div class="phone"><${Level}/></div>`}
    <div class="cols"><div class="col">${all.length ? html`<div class="hero"><div><small>Next up</small><h2>${next.ready ? many(next.n, 'card') : 'Nothing due right now'}</h2><span>${next.test ? `For your ${next.test.n}` : next.ready ? 'The ones you need most' : 'You can still practice if you want'}${next.ready > next.n ? `, out of ${next.ready} ready` : ''}</span></div><button class="main" data-snd="start" onClick=${() => startRound('all', 'mixed')}><${Icon} n="cards"/>Start studying</button></div>`
      : html`<div class="hero"><div><h2>Make your first cards</h2><span>From your notes, a PDF or slides, or type them yourself.</span></div><button class="main" data-snd="open" onClick=${() => go('add')}><${Icon} n="plus"/>Add cards</button></div>`}
    ${last.length > 0 && html`<section><div class="between"><h2>Jump back in</h2>${last.length > 2 && html`<${More} to="recent"/>`}</div><div class="jumps">${last.slice(0, 4).map((x) => html`<${Jump} key=${x.d.id} x=${x}/>`)}</div></section>`}
    ${up.length > 0 && html`<section><div class="between"><h2>${up.length > 1 ? 'Next exams' : 'Next exam'}</h2><${More} to="exams"/></div><div class="tiles">${up.slice(0, 2).map((t) => html`<${ExamTile} t=${t}/>`)}</div></section>`}</div>
    <section class="col"><h2>Subjects</h2><${SubRows}/></section></div></div>`;
}
function Subjects() {
  const starred = within('all').filter((c) => c.star).length;
  return html`<div class="page"><div class="top home"><h1>Subjects</h1><button class="icon" aria-label="Add cards" data-snd="open" onClick=${() => go('add')}><${Icon} n="plus" s="22" c="pink"/></button></div><${SubRows}/>${starred > 0 && html`<button class="tile" style="--c:var(--pink)" data-snd="open" onClick=${() => go('modes/star')}><${Icon} n="star" on=${true}/><b class="grow">Starred</b><b>${many(starred, 'card')}</b></button>`}</div>`;
}
const Recent = () => html`<div class="page"><${Top} t="Jump back in"/>${recent().length ? html`<div class="jumps">${recent().map((x) => html`<${Jump} key=${x.d.id} x=${x}/>`)}</div>` : html`<p>Modules you study show up here.</p>`}</div>`;
function Exams() {
  const now = upcoming(), past = tests().filter((t) => t.d < today()).reverse();
  return html`<div class="page"><div class="top home"><h1>Exams</h1><button class="icon" aria-label="Add a quiz or exam" data-snd="open" onClick=${() => addTest()}><${Icon} n="plus" s="22" c="pink"/></button></div>${now.length ? html`<div class="tiles">${now.map((t) => html`<${ExamTile} t=${t}/>`)}</div>` : html`<p>Add a quiz or exam to study only what it covers.</p><button class="main" data-snd="open" onClick=${() => addTest()}><${Icon} n="plus"/>Add one</button>`}${past.length > 0 && html`<details><summary>Past ones</summary><div class="tiles">${past.map((t) => html`<${ExamTile} t=${t}/>`)}</div></details>`}</div>`;
}
function FirstSubject() {
  const [n, setN] = useState('');
  return html`<form class="stack" onSubmit=${(e) => { e.preventDefault(); if (!n.trim()) return; play('save'); Store.put('subjects', uid(), { n: n.trim(), c: Object.keys(TONES)[3 + Store.lists.subjects.size % 7], t: Date.now() }); setN(''); }}><label for="new-sub"><b>Add a subject</b></label><div class="with"><input id="new-sub" autocomplete="off" placeholder="Statistics" value=${n} onInput=${(e) => setN(e.target.value)}/><button class="line" data-snd="none">Add</button></div><small>Subjects are shared with Orbit's Study tab.${orbit('link').url ? ' The ones from Notion show up here in a moment.' : ''}</small></form>`;
}

const Study = ({ scope, mode = 'mixed', n, starred, t = 'Study in sets of 10' }) => html`<div class="study"><button class="main" data-snd="start" disabled=${!n} onClick=${() => startRound(scope, mode, starred)}><${Icon} n="cards"/>${t}</button><button class="line" data-snd="open" disabled=${!n} onClick=${() => go('modes/' + scope)}><${Icon} n="todo" c="purple"/>Modes</button></div>`;
function Subject({ id }) {
  if (!subOf(id)) return html`<div class="page"><${Top} t="Subject"/><p>This subject isn't in Orbit any more.</p></div>`;
  const list = decksOf(id), ts = tests().filter((t) => t.sub === id && t.d >= today()), past = tests().filter((t) => t.sub === id && t.d < today()).reverse(), l = within('s:' + id), away = archived(id).length;
  return html`<div class="page tone" style=${hue(id)}><${Top} t=${subName(id)} id=${id} sub=${l.length > 0 && `${many(l.length, 'card')}, ${share(l)}% studied`}><button class="icon" aria-label="Add cards" data-snd="open" onClick=${() => go('add/' + (list.at(-1)?.id || ''))}><${Icon} n="plus" s="22" c="pink"/></button><//>${l.length > 0 && html`<${Study} scope=${'s:' + id} n=${l.length} t="Study what is ready"/>`}
    <section><h2>Modules</h2><div class="mods">${list.map((d) => { const l = cards().filter((c) => c.mod === d.id), p = share(l); return html`<button class="mod" key=${d.id} data-snd="open" onClick=${() => go('m/' + d.id)}><i></i><span class="grow"><span class="modn">${part(d).no && html`<b class="no">${part(d).no}</b>`}<b>${part(d).n}</b></span><span class="between"><small>${many(l.length, 'card')}</small>${p === 100 ? html`<b class="fin"><${Icon} n="star" s="16" on=${true}/>Done</b>` : html`<b>${p}%</b>`}</span></span></button>`; })}<button class="mod new" data-snd="open" onClick=${() => set({ dialog: { k: 'mod', sub: id, n: '', no: nextNo(id) } })}><${Icon} n="plus" s="22"/>Add a module</button></div>${away > 0 && html`<button class="tile edge" data-snd="open" onClick=${() => go('arch/' + id)}><${Icon} n="box" c="blue"/><span class="grow">Archived</span><small>${many(away, 'module')}</small></button>`}</section>
    <section><div class="head"><h2>Quizzes and exams</h2><button class="icon" aria-label="Add a quiz or exam" data-snd="open" onClick=${() => addTest(id)}><${Icon} n="plus" s="22" c="pink"/></button></div>${ts.length ? html`<div class="tiles">${ts.map((t) => html`<${ExamTile} t=${t}/>`)}</div>` : html`<p>Add one to study only what it covers.</p>`}${past.length > 0 && html`<details><summary>Past ones</summary><div class="tiles">${past.map((t) => html`<${ExamTile} t=${t}/>`)}</div></details>`}</section></div>`;
}
const Archived = ({ id }) => html`<div class="page"><${Top} t="Archived" id=${id} sub=${subName(id)}/>${archived(id).length ? html`<p>These keep their cards and memory, but stay out of your rounds.</p><div class="rows">${archived(id).map((d) => html`<div class="plainrow" key=${d.id}><${Icon} n="box" c="blue"/><span class="grow">${part(d).n}<small>${many(Object.keys(d.cards).length, 'card')}</small></span><button class="line" data-snd="save" onClick=${() => archive(d.id, false)}>Bring back</button></div>`)}</div>` : html`<p>Nothing is archived in this subject.</p>`}</div>`;
// Card ids sort by when the cards were made.
const newest = () => keep.get('sort') !== 'old';
function CardList({ id, all }) {
  const only = S.only === 'star', q = C.norm(S.find), list = (only ? all.filter((c) => c.star) : all).filter((c) => !q || C.norm(C.plain(c.t) + ' ' + C.plain(c.m)).includes(q)); if (newest()) list.reverse();
  return html`<div class="with"><label class="find"><${Icon} n="search" s="18" c="blue"/><input id="find" type="search" aria-label="Search cards" placeholder="Search cards" autocomplete="off" value=${S.find} onInput=${(e) => set({ find: e.target.value })}/></label><button class="line" aria-label=${`Sorted by ${newest() ? 'newest' : 'oldest'} first. Change`} onClick=${() => { keep.set('sort', newest() ? 'old' : 'new'); draw(); }}><${Icon} n="sort" s="18" c="teal"/>${newest() ? 'Newest' : 'Oldest'}</button></div>
    <div class="pick"><button aria-pressed=${!only} onClick=${() => set({ only: '' })}>All</button><button aria-pressed=${only} onClick=${() => set({ only: 'star' })}>Starred</button></div>
    ${list.length > 0 && html`<small>Select words on an answer to highlight a key term. Tap a card to change it.</small>`}<div class="klist">${list.map((c) => html`<div class="kcard" key=${c.id} onClick=${(e) => { if (getSelection().isCollapsed && !e.target.closest('button')) { play('open'); editCard(c); } }}><div class="kbody" role="button" tabindex="0" onKeyDown=${(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); editCard(c); } }}><${Card} c=${c} side=${true}/></div><div class="kside"><${Star} c=${c}/>${c.pic && html`<${Icon} n="pic" s="18"/>`}</div></div>`)}</div><${Highlighter}/>${!list.length && html`<p>${q ? 'No cards match that.' : 'No starred cards here yet.'}</p>`}`;
}
function Deck({ id, tab = 'm' }) {
  const d = deck(id), old = Store.lists.cometDecks.get(id); if (!d) return html`<div class="page"><${Top} t="Module"/>${old ? html`<p>${part(old).n} is archived.</p><button class="main" onClick=${() => archive(id, false)}>Bring it back</button>` : html`<p>This module was deleted.</p>`}</div>`;
  const all = cards().filter((c) => c.mod === id), only = S.only === 'star', scope = 'm:' + id;
  return html`<div class="page tone" style=${hue(d.sub)}><div class="mhead"><div class="top"><button class="icon" aria-label="Back" data-snd="back" onClick=${back}><${Icon} n="left" s="22" c="dim"/></button><small class="grow"><${Dot} id=${d.sub}/>${subName(d.sub)}</small><button class="icon" aria-label="Change this module" data-snd="open" onClick=${() => set({ dialog: { k: 'mod', id, sub: d.sub, n: part(d).n, no: part(d).no } })}><${Icon} n="pencil" c="purple"/></button><button class="icon" aria-label="Add cards" data-snd="open" onClick=${() => go('add/' + id)}><${Icon} n="plus" s="22" c="pink"/></button></div><div class="mtitle"><div class="grow"><h1>${part(d).n}</h1><small>${`${modLine(d)}, ${many(all.length, 'card')}`}</small></div>${all.length > 0 && html`<${Ring} p=${share(all)} s=${56}/>`}</div></div>
    ${all.length > 0 ? html`<${Seg} l="Module" now=${tab} on=${(k) => swapTo(k + '/' + id)} of=${[['m', 'Cards', 'cards', 'blue'], ['mm', 'Memory', 'chart', 'teal']]}/>${tab === 'mm' ? html`<${Kept} list=${all}/>` : html`<${CardList} id=${id} all=${all}/>`}
      <div class="dock"><${Study} scope=${scope} n=${only ? all.filter((c) => c.star).length : all.length} starred=${only}/></div>`
    : html`<p>No cards here yet.</p><button class="main" data-snd="open" onClick=${() => go('add/' + id)}><${Icon} n="plus"/>Add cards</button>`}</div>`;
}
const DAYTEXT = (d) => C.say(d, { month: 'short', day: 'numeric' });
// What reviewing did: memory falls after each review, more slowly every time, and the dashed line is how it would have gone without them.
function Kept({ list }) {
  const now = Date.now(), v = C.past(list, now), pc = (x) => Math.round(x * 100) + '%'; if (!v) return html`<p>Study a few of these first. Then this shows how reviewing keeps them in your memory.</p>`;
  const lo = Math.max(0, Math.floor(Math.min(...v.real.map((x) => x.r), ...v.not.map((x) => x.r)) * 5) / 5 - 0.001), X = (t) => 44 + (t - v.from) / (v.to - v.from) * 288, Y = (r) => 16 + (1 - r) / (1 - lo) * 150, line = (l) => l.map((x, i) => (i ? 'L' : 'M') + X(x.t).toFixed(1) + ' ' + Y(x.r).toFixed(1)).join('');
  return html`<div><span class="huge">${pc(v.now)}</span> <span class="dimmed">remembered now</span></div>
    <svg class="plot" viewBox="0 0 350 196" role="img" aria-label=${`You'd likely remember ${pc(v.now)} now. Without your reviews it would be ${pc(v.without)}.`}>${[1, (1 + lo) / 2, lo].map((r) => html`<g><path class="grid" d=${`M44 ${Y(r)}H332`}/><text x="36" y=${Y(r) + 4} text-anchor="end">${pc(r)}</text></g>`)}<path class="grid now" d=${`M${X(now)} 12V170`}/><path class="fade" d=${line(v.not)}/><path class="keep" d=${line(v.real)}/>${v.marks.map((x) => html`<circle class="k" cx=${X(x.t)} cy=${Y(x.r)} r="4"/>`)}<text x="44" y="190">${DAYTEXT(dayOf(v.from))}</text><text x=${X(now)} y="190" text-anchor="middle">Today</text><text x="332" y="190" text-anchor="end">${DAYTEXT(dayOf(v.to))}</text></svg>
    <div class="legend"><span><i></i>You reviewed</span><span><i class="dash"></i>If you hadn't</span></div><small>An estimate. It fills in as you study, starting from this update.</small>`;
}
function Exam({ id }) {
  const t = test(id); if (!t) return html`<div class="page"><${Top} t="Exam"/><p>This one was deleted.</p></div>`;
  const list = decksOf(t.sub), scope = 't:' + id, n = within(scope).length, tick = (m) => Store.put('cometTests', id, { mods: t.mods.includes(m) ? t.mods.filter((x) => x !== m) : [...t.mods, m] });
  return html`<div class="page"><${Top} t=${t.n} id=${t.sub} sub=${subName(t.sub)}><button class="icon" aria-label="Change this" data-snd="open" onClick=${() => set({ dialog: { k: 'test', id, sub: t.sub, n: t.n, d: t.d, cd: t.live ? t.cd : '', mods: t.mods } })}><${Icon} n="pencil" c="purple"/></button><//>
    <div class="tile still" style="--c:var(--orange)"><${Icon} n="hourglass"/><span class="grow"><b>${say(t.d)}</b>${t.live && html`<small>Date from Orbit</small>`}</span><b>${t.d < today() ? 'Done' : left(t.d)}</b></div>
    ${n > 0 && html`<button class="tile" style="--c:var(--teal)" data-snd="open" onClick=${() => go('memory/' + scope)}><${Icon} n="chart"/><b class="grow">Memory</b><b>${remember(scope)}</b><${Icon} n="right" s="16"/></button>`}
    <section><h2>What does it cover?</h2>${list.length ? html`<div class="rows">${list.map((d) => html`<label class="check" key=${d.id}><input type="checkbox" checked=${t.mods.includes(d.id)} onChange=${() => tick(d.id)}/><span class="grow">${part(d).no ? html`<b class="no">${part(d).no}</b> ` : ''}${part(d).n}</span><small>${Object.keys(d.cards).length}</small></label>`)}</div>` : html`<p>Add modules to ${subName(t.sub)} first.</p>`}</section>
    <div class="foot"><small>${many(n, 'card')} for this one</small><${Study} scope=${scope} n=${n}/></div></div>`;
}
