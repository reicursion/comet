// The Notes tab: your Obsidian notes, which of them have cards, and a page to read one. Notes are only read here, never edited.
const noteLinks = () => { const m = new Map(); for (const d of decks()) for (const x of d.src || []) m.set(x.id, [...(m.get(x.id) || []), { d, x }]); return m; };
const SUMS = 'Summary', isSum = (x) => /(^|\/)Summary$/.test(x.at) && / - Summary$/.test(x.n), sumId = (x) => `${x.at ? x.at + '/' : ''}${SUMS}/${x.n} - Summary`, fullId = (x) => `${x.at.replace(/Summary$/, '')}${x.n.replace(/ - Summary$/, '')}`;
// No cards yet, linked to a module, or changed since its cards were made. A second of slack, because some drives round the time.
const stateOf = (x, l) => !l?.length ? 'none' : x.t && x.t > Math.max(...l.map((y) => y.x.t)) + 1000 ? 'updated' : 'linked';
// All notes of the folder. Where the folder can't be opened, such as on an iPhone or iPad, the ones your modules came from.
function noteList(links = noteLinks()) { return V.list || [...links].map(([id, l]) => ({ id, n: l[0].x.n, at: id.slice(0, Math.max(0, id.lastIndexOf('/'))), t: 0, v: l.find((y) => y.x.v)?.x.v })).sort((a, b) => a.id < b.id ? -1 : 1); }
async function lookVault(ask, other) {
  if (!hasVault || V.wait) return; V.wait = true; if (ask) draw();
  try { const dir = await vaultDir(ask, other); if (!dir) return vs({ wait: false }); if (!V.list || other) draw(); vs({ list: await readVault(dir), wait: false }); } catch (e) { if (ask) await lostVault(e); else vs({ wait: false, list: null }); }
}
// Coming back from Obsidian shows what changed there.
addEventListener('focus', () => { if (S.path.split('/')[0] === 'notes' && V.list && !V.sum.busy) lookVault(); });
const toNote = (id) => (wide() && S.path.split('/')[0] === 'notes' ? swapTo : go)('notes/' + encodeURIComponent(id));
const inObsidian = (x) => { const v = x.h ? V.root && V.dir.name : x.v; return v ? `obsidian://open?vault=${encodeURIComponent(v)}&file=${encodeURIComponent(x.id.replace(/^\//, ''))}` : ''; };
// A subject whose name is one of the folders the note is in.
const subFor = (at) => { const f = at.split('/').map(C.norm).filter((x) => x.length > 2), says = (x) => [x.n, x.sn, x.code].filter(Boolean).map(C.norm); return f.length ? subsNow().find((x) => says(x).some((s) => f.some((y) => y === s || y.includes(s) || (y.length > 4 && s.startsWith(y)))))?.id || '' : ''; };
async function cardsFrom(x, mod) {
  if (A.wait || A.list) return toast(A.wait ? 'Gemini is still making other cards.' : 'First save the cards waiting under +.');
  try { const f = await x.h.getFile(), d = deck(mod); adds({ way: 'file', msg: '', detail: '', mod: d ? mod : '', sub: d ? d.sub : subFor(x.at), nm: d ? '' : x.n }); pickFiles([f], [srcOf(x, f)]); go(d ? 'add/' + mod : 'add'); } catch { toast('That note moved or was deleted'); lookVault(); }
}
const SUMNOT = { short: 'This note is too short to summarize.', locked: "Comet wasn't allowed to save in the folder, so nothing was made.", save: "The summary couldn't be saved in the folder. Try again." };
// Writes <folder>/Summary/<note> - Summary.md. A summary that is already there is replaced only after you say so.
async function summarize(x, sure) {
  if (V.sum.busy) return; const say = (p) => { V.sum = { id: x.id, ...p }; draw(); }, file = `${x.n} - Summary.md`;
  try {
    if (await V.dir.queryPermission({ mode: 'readwrite' }) !== 'granted' && await V.dir.requestPermission({ mode: 'readwrite' }) !== 'granted') throw { why: 'locked' };
    if (!sure && await x.d.getDirectoryHandle(SUMS).then((d) => d.getFileHandle(file)).then(() => true, () => false)) return say({ ask: true });
    say({ busy: true }); const made = await askSummary(x.n, await (await x.h.getFile()).text());
    try { const d = await x.d.getDirectoryHandle(SUMS, { create: true }), w = await (await d.getFileHandle(file, { create: true })).createWritable(); await w.write(`*From [[${x.n}]]. Made with Gemini in Comet on ${C.say(today(), { month: 'short', day: 'numeric', year: 'numeric' })}, so check it against your note.*\n\n${made}\n`); await w.close(); V.list = await readVault(V.dir); } catch { throw { why: 'save' }; }
    play('make'); const here = S.path === 'notes/' + encodeURIComponent(x.id); say({}); if (here) swapTo('notes/' + encodeURIComponent(sumId(x))); toast(`Saved in ${x.at ? x.at + '/' : ''}${SUMS}`);
  } catch (e) { play('almost'); say({ msg: SUMNOT[e?.why] || badWord(e) }); if (!S.path.startsWith('notes')) toast("The summary wasn't made"); }
}

// Drawing a note: ordinary Markdown, callouts, and Astrolabe's blocks.
const CALLS = { exam: ['hourglass', 'pink'], important: ['star', 'orange'], question: ['help', 'purple'], abstract: ['note', 'blue'], example: ['bulb', 'teal'], tip: ['bulb', 'teal'], warning: ['bolt', 'orange'], note: ['pencil', 'blue'] };
const T = ({ s }) => String(s).split('\n').map((x, i) => html`${i > 0 && html`<br/>`}${inline(x, { n: 0 })}`);
const Grid = ({ b }) => b.rows?.length > 0 && html`<div class="mdtable" tabindex="0" role="group" aria-label=${b.title || 'Table'}><table><thead><tr>${b.head.map((c) => html`<th><${T} s=${c}/></th>`)}</tr></thead><tbody>${b.rows.map((r) => html`<tr>${r.map((c) => html`<td><${T} s=${c}/></td>`)}</tr>`)}</tbody></table></div>`;
function Piece({ b }) {
  const k = b.k; if (k === 'hr') return html`<hr/>`; if (k === 'h') return html`<h3 class=${'nh' + Math.min(b.n, 4)}><${T} s=${b.t}/></h3>`; if (k === 'p') return html`<p><${T} s=${b.t}/></p>`; if (k === 'meta') return html`<small><${T} s=${b.t}/></small>`; if (k === 'code') return html`<pre tabindex="0">${b.t}</pre>`;
  if (k === 'list') return html`<div class="nlist" role="list">${b.l.map((x) => html`<div role="listitem" style=${`--in:${x.in}`}><span>${x.no ? x.no + '.' : '•'}</span><div><${T} s=${x.t}/></div></div>`)}</div>`;
  if (k === 'quote') return html`<blockquote><${Pieces} l=${b.kids}/></blockquote>`; if (k === 'table') return html`<div class="stack tight">${b.title && html`<b><${T} s=${b.title}/></b>`}<${Grid} b=${b}/></div>`; if (k === 'board') return b.kids.length > 0 && html`<div class="callout"><small>Whiteboard, only its text</small><${Pieces} l=${b.kids}/></div>`;
  if (k === 'call') { const [i, c] = CALLS[b.type] || CALLS.note, n = b.t || (b.type === 'abstract' ? 'Definition' : b.type[0].toUpperCase() + b.type.slice(1).replace(/-/g, ' ')); return html`<div class="callout" style=${`--c:var(--${c})`}><b class="named"><${Icon} n=${i} s="18"/><span><${T} s=${n}/></span></b>${b.kids.length > 0 && html`<${Pieces} l=${b.kids}/>`}</div>`; }
  if (k === 'case') return html`<div class="callout" style="--c:var(--teal)"><b class="named"><${Icon} n="eye" s="18"/><span><${T} s=${b.title || 'Case'}/></span></b>${b.kids && html`<${Pieces} l=${b.kids}/>`}<${Grid} b=${b}/></div>`;
  if (k === 'flow') return html`<div class="callout" style="--c:var(--blue)"><b class="named"><${Icon} n="link" s="18"/><span><${T} s=${b.title || 'Flowchart'}/></span></b><div class="stack tight">${b.links.map((x) => html`<div><${T} s=${C.flowLine(x)}/></div>`)}${b.alone.map((x) => html`<div><${T} s=${x}/></div>`)}</div></div>`;
  return html`<div class="dsmcard"><div class="dsmtop"><b><${T} s=${b.title || 'DSM card'}/></b>${[b.code, b.time, b.need > 0 && `At least ${b.need}`].filter(Boolean).map((x) => html`<span class="tagged">${x}</span>`)}</div>${b.crit.map((c) => html`<div class="crit"><b class="let">${c.l}</b><div class="stack tight">${c.t && html`<div><${T} s=${c.t}/></div>`}${c.s.map((s) => html`<div class=${'symp' + (s.core ? ' core' : '')}><span aria-hidden="true">${s.core ? '★' : '•'}</span><div><${T} s=${s.t}/>${s.core && html` <small class="nb">core symptom</small>`}</div></div>`)}</div></div>`)}${b.spec.length > 0 && html`<div class="crit"><small>Specifiers: ${b.spec.map(C.plain).join(', ')}</small></div>`}</div>`;
}
const Pieces = ({ l }) => html`<div class="npieces">${l.map((b, i) => html`<${Piece} key=${i} b=${b}/>`)}</div>`;

const STATES = { none: ['No deck', ''], linked: ['Linked', 'ok'], updated: ['Updated', 'new'] };
const linkWord = (x, l) => { const s = stateOf(x, l); return s === 'linked' ? `Linked · ${many(l.reduce((n, y) => n + Object.keys(y.d.cards).length, 0), 'card')}` : STATES[s][0]; };
function NoteOpen({ x, links, inside }) {
  const l = links.get(x.id) || [], s = stateOf(x, l), url = inObsidian(x), sum = V.sum.id === x.id ? V.sum : {}, other = V.list?.find((y) => y.id === (isSum(x) ? fullId(x) : sumId(x))), body = V.body?.id === x.id ? V.body : null;
  useEffect(() => { let on = true; if (x.h) x.h.getFile().then((f) => f.text()).then((t) => { if (on) vs({ body: { id: x.id, l: C.note(t) } }); }, () => { if (on) vs({ body: { id: x.id, bad: true } }); }); return () => { on = false; }; }, [x.id, x.t, !!x.h]);
  return html`<article class="stack noteopen">${inside ? html`<div><h2>${x.n}</h2><small>${x.at || V.dir?.name}</small></div>` : html`<${Top} t=${x.n} sub=${x.at}/>`}
    ${l.map(({ d }) => html`<div class="linkrow tone" key=${d.id} style=${hue(d.sub)}><${Dot} id=${d.sub}/><span class="grow"><b>${part(d).n}</b><small>${subName(d.sub)}, ${many(Object.keys(d.cards).length, 'card')}</small></span><div class="two"><button class="line" data-snd="open" onClick=${() => go('m/' + d.id)}>Open module</button><button class="line" data-snd="start" disabled=${!Object.keys(d.cards).length} onClick=${() => startRound('m:' + d.id, 'mixed')}>Study module</button></div></div>`)}
    ${s === 'updated' && html`<p>This note changed after its cards were made.</p>`}
    <div class="acts">${x.h && html`<button class=${s === 'linked' ? 'line' : 'main'} data-snd="open" onClick=${() => cardsFrom(x, l[0]?.d.id)}><${Icon} n="cards"/>${l.length ? 'Update cards' : 'Make cards'}</button>${!isSum(x) && html`<button class="line" data-snd="start" disabled=${!!V.sum.busy} onClick=${() => summarize(x)}><${Icon} n="bolt" c="orange"/>${sum.busy ? 'Summarizing…' : 'Ultra summarize'}</button>`}`}${other && html`<button class="line" data-snd="open" onClick=${() => toNote(other.id)}><${Icon} n="note" c="purple"/>${isSum(x) ? 'Read the full note' : 'Read the summary'}</button>`}${url && html`<a class="line" href=${url}><${Icon} n="up" c="blue"/>Open in Obsidian</a>`}</div>
    ${sum.busy && html`<p role="status">Gemini is reading your note. It takes about a minute, and you can use the rest of Comet.</p>`}${sum.msg && html`<p role="alert">${sum.msg}</p>`}
    ${sum.ask && html`<div class="ask box"><span>This note already has a summary. Replace it, with any changes you made in it?</span><div class="two"><button class="line" data-snd="back" onClick=${() => vs({ sum: {} })}>Keep it</button><button class="main" data-snd="start" onClick=${() => summarize(x, true)}>Replace it</button></div></div>`}
    ${x.h && html`<small>${isSum(x) ? 'Make cards sends' : 'Make cards and Ultra summarize send'} this note to Google's Gemini on its free plan, and Google may use what is sent. Only class material, nothing personal.</small>`}
    ${!x.h ? html`<p>${hasVault ? 'Open your notes folder to read it here.' : 'You can read notes here on a computer with Edge or Chrome.'}${url ? '' : ' Make or update its cards there once, and it can open in Obsidian from here too.'}</p>` : !body ? html`<p role="status">Opening…</p>` : body.bad ? html`<p role="alert">This note moved or was deleted.</p>` : html`<div class="noteview">${body.l.length ? html`<${Pieces} l=${body.l}/>` : html`<p>This note is empty.</p>`}</div>`}</article>`;
}
function Notes({ id }) {
  useEffect(() => { lookVault(); }, []);
  const links = noteLinks(), all = noteList(links), q = C.norm(V.q), f = V.list ? V.filter : 'all', hit = all.filter((x) => (!q || C.norm(x.n + ' ' + x.at).includes(q)) && (f === 'all' || (stateOf(x, links.get(x.id)) === f && !(f === 'none' && isSum(x))))), l = hit.slice(0, 80), x = id && all.find((y) => y.id === id), both = wide();
  const gone = id && !x && !V.wait && (V.list || !hasVault) && html`<p>This note moved or was deleted. Its cards are still in Comet.</p>`;
  if (id && !both) return html`<div class="page">${x ? html`<${NoteOpen} x=${x} links=${links}/>` : html`<${Top} t="Note"/>${gone || html`<p role="status">Opening…</p>${hasVault && !V.wait && html`<button class="main" data-snd="open" onClick=${() => lookVault(true)}>Open my notes</button>`}`}`}</div>`;
  const list = html`<div class="stack notelist">${!V.list && hasVault && html`<div class="hero"><div><h2>${V.had ? 'Open your notes' : 'Connect your Obsidian notes'}</h2><span>${V.had ? 'The browser asks again now and then.' : 'Choose the folder you open in Obsidian. Comet reads the names, and opens a note only when you press it.'}</span></div><button class="main" data-snd="open" disabled=${V.wait} onClick=${() => lookVault(true)}><${Icon} n="folder"/>${V.wait ? 'Reading the names…' : V.had ? 'Open my notes' : 'Choose the folder'}</button></div>`}
    ${!hasVault && html`<p>${all.length ? 'These are the notes your modules came from.' : 'Notes you make cards from show up here.'} To see your whole Obsidian folder, open Comet on a computer with Edge or Chrome.</p>`}
    ${all.length > 0 && html`<label class="find"><${Icon} n="search" s="18" c="blue"/><input id="find-notes" type="search" aria-label="Search notes" placeholder="Search notes or folders" autocomplete="off" value=${V.q} onInput=${(e) => vs({ q: e.target.value })}/></label>`}
    ${V.list && html`<div class="chips slimchips" role="group" aria-label="Which notes">${[['all', 'All'], ['none', 'No deck'], ['linked', 'Linked'], ['updated', 'Updated']].map(([k, n]) => html`<button key=${k} aria-pressed=${f === k} onClick=${() => vs({ filter: k })}>${n}</button>`)}</div>`}
    <div class="rows">${l.map((y) => html`<button class="row" key=${y.id} data-snd="open" aria-current=${both && y.id === id ? 'true' : null} onClick=${() => toNote(y.id)}><span class="grow">${y.n}<span class="noteline"><small>${[y.at, y.t && DAYTEXT(dayOf(y.t))].filter(Boolean).join(', ')}</small>${isSum(y) && !links.has(y.id) ? html`<span class="tagged">Summary</span>` : html`<span class=${'tagged ' + STATES[stateOf(y, links.get(y.id))][1]}>${linkWord(y, links.get(y.id))}</span>`}</span></span></button>`)}</div>
    ${V.list && !l.length && html`<p>${!all.length ? 'There are no notes in this folder.' : q ? 'No notes match that.' : f === 'updated' ? 'No note changed since its cards were made.' : f === 'linked' ? 'No note has cards yet.' : 'Every note has cards.'}</p>`}${hit.length > l.length && html`<small>Showing the newest ${l.length} of ${hit.length}. Search to find the others.</small>`}
    ${V.list && html`<button class="line" disabled=${V.wait} onClick=${() => lookVault(true, true)}><${Icon} n="folder" c="purple"/>Choose another folder</button>${!V.root && html`<small>To use Open in Obsidian, choose the main folder of your vault.</small>`}`}</div>`;
  return html`<div class=${'page' + (both ? ' wide' : '')}><div class="top home"><h1>Notes</h1>${V.list && html`<small>${V.dir.name}</small>`}</div>${both && all.length ? html`<div class="notesgrid">${list}<div class="work">${x ? html`<${NoteOpen} key=${x.id} x=${x} links=${links} inside=${true}/>` : gone || html`<div class="blank"><${Icon} n="note" s="30" c="purple"/><b>Pick a note to read it</b><span>Then make cards from it, or a short summary.</span></div>`}</div></div>` : list}</div>`;
}
