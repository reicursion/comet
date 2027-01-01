// Adding cards: from notes or a file through Gemini, or typed by hand. Nothing is saved until you press Save.
const A = { sub: '', mod: '', way: 'notes', text: '', files: [], wait: '', bar: 0, log: [], msg: '', detail: '', fail: false, hid: false, list: null, split: null, same: 0, short: false, t: '', m: '', pic: '', ps: '', occ: [], src: [], link: [], nm: '', found: '' };
// Pasted notes stay in this tab until they become cards, so a reload doesn't lose them.
const draft = { get: () => { try { return sessionStorage.getItem('notes') || ''; } catch { return ''; } }, set: (t) => { try { t ? sessionStorage.setItem('notes', t) : sessionStorage.removeItem('notes'); } catch { /* not kept */ } } };
A.text = draft.get();
const adds = (p) => { Object.assign(A, p); if ('text' in p) draft.set(p.text); draw(); };
const WHYNOT = { setup: "Making cards from notes isn't switched on yet. You can still type cards yourself.", fresh: 'Google is still switching Gemini on for Comet. Your notes stay here, try again in about 10 minutes.', blocked: "Google didn't accept the request from Comet. Your notes stay here.", busy: 'Gemini is having trouble right now. Your notes stay here, try again in a few minutes.', offline: "You're offline. Your notes stay here, try again when you're back online.", limit: "Today's free turns with Gemini look used up, or it's very busy. Your notes stay here. Try again in a few minutes, or tomorrow.", big: 'That PDF is over 14 MB. Split it, or save it smaller, then try again.', empty: "There's no text to read in that. If the slides are pictures, save them as a PDF first.", onepdf: 'Add one PDF at a time.', file: "That file couldn't be opened. Use a PDF, .pptx, .docx, or text file.", odd: "Gemini's answer didn't come through properly. Please try again." };
// Supports multiple PDFs, PowerPoints, Word documents, and notes.
// src says which Obsidian notes they are, so the module can remember them.
function pickFiles(l, src = []) { const ok = l.length > 0 && l.every((f) => /\.(pdf|pptx|docx|md|txt)$/i.test(f.name)); adds(ok ? { files: l, src, found: '', msg: '' } : { files: [], src: [], found: '', msg: WHYNOT.file }); if (ok) spot(l); }
// Says which of Astrolabe's blocks Comet found in the notes.
const blocksIn = (s) => [[s.dsm, 'DSM card'], [s.cases, 'case'], [s.tables, 'table'], [s.callouts, 'callout']].filter((x) => x[0]).map(([n, w]) => many(n, w)).join(', ');
async function spot(l) {
  const sum = { dsm: 0, cases: 0, tables: 0, callouts: 0 }; try { for (const f of l) if (/\.md$/i.test(f.name)) Object.entries(C.astrolabe(await f.text()).stats).forEach(([k, n]) => { sum[k] += n; }); } catch { return; }
  if (A.files === l) adds({ found: blocksIn(sum) });
}
// A saved card that is too big goes through the same steps, and the smaller ones take its place when you save them.
function splitCard(c) { if (A.wait || A.list) return toast(A.wait ? 'Gemini is still making other cards.' : 'First save the cards waiting under +.'); shut(); adds({ mod: c.mod, sub: deck(c.mod).sub }); go('add/' + c.mod); make(c); }
const adding = () => S.path.split('/')[0] === 'add';
async function make(card) {
  if (A.wait) return; document.getElementById('main')?.scrollTo(0, 0); card = card?.id ? card : null; const topics = card || !deck(A.mod) ? [] : tops(deck(A.mod)), from = card ? { card } : A.way === 'file' ? { files: A.files, topics } : { text: A.text, topics }; adds({ link: !card && A.way === 'file' ? A.src : [], split: card && { id: card.id, mod: card.mod, p: card.p }, wait: 'Reading…', bar: 0.02, msg: '', detail: '', fail: false, hid: false });
  // The bar and the list follow the cards as they arrive. While Gemini is still reading, the bar creeps through the first quarter of each part. It never goes back.
  let part = -1, parts = 1, slow = 0, shown = 0; const move = (x) => adds({ bar: Math.max(A.bar, Math.min(0.97, (Math.max(0, part) + x) / parts)) }), say = (...l) => adds({ log: [...A.log, ...l] }), creep = setInterval(() => { slow += (0.25 - slow) * 0.05; move(slow); }, 500);
  adds({ log: [`Opening ${card ? 'the card' : A.way === 'file' ? A.files.map((f) => f.name).join(', ') : 'your notes'}`] });
  try {
    const { list, short } = await makeCards(from, (i, n, got, of) => {
      if (!got) { shown = 0; return say("That didn't work, trying another Gemini model"); }
      if (i !== part) { part = i; parts = n; slow = shown = 0; say(n > 1 ? `Gemini is reading part ${i + 1} of ${n}` : 'Gemini is reading'); }
      if (got.length > shown) { say(...got.slice(shown).map((t) => ({ t }))); shown = got.length; const all = A.log.filter((x) => x.t).length; adds({ wait: `${many(all, 'card')} so far` }); }
      move(got.length ? 0.25 + 0.75 * Math.min(1, got.length / of) : slow);
    }), out = C.clean(list, A.mod && deck(A.mod) ? Object.entries(deck(A.mod).cards).filter(([id]) => id !== card?.id).map((x) => x[1]) : []);
    if (!out.cards.length && out.same && !card && deck(A.mod)) Store.put('cometDecks', A.mod, linked(A.mod)); // nothing new in the note, so the module is up to date with it
    if (!out.cards.length) return adds({ wait: '', fail: true, hid: false, msg: out.same ? 'Every card it found is already in this module.' : "It didn't find anything to make cards from." });
    play('make'); adds({ wait: '', hid: false, list: out.cards.map((c) => ({ ...c, on: true, k: uid(), was: c.t })), same: out.same, short: !!short }); if (adding()) document.getElementById('main')?.scrollTo(0, 0);
  } catch (e) { play('almost'); adds({ wait: '', fail: true, hid: false, msg: WHYNOT[e?.why] || WHYNOT.odd, detail: e?.why && !['offline', 'setup', 'big', 'empty', 'file'].includes(e.why) ? e.text || '' : e?.why ? '' : reason(e) }); } finally { clearInterval(creep); }
}
const room = (mod) => FULL - Object.keys(deck(mod)?.cards || {}).length;
// Cards keep the order they were made in: their ids sort by time.
let made = 0; const cardId = () => Date.now().toString(36) + (made++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 5);
// The notes this module's cards came from, with the ones just used brought up to date.
const linked = (mod) => { if (!A.link.length) return {}; const ids = A.link.map((x) => x.id); return { src: [...(deck(mod)?.src || []).filter((x) => !ids.includes(x.id)), ...A.link].slice(-60) }; };
// A new module that was only named, not added yet, is made the moment something is saved in it.
const named = () => !!(A.sub && A.nm.trim()), placed = () => !!deck(A.mod) || named(), place = () => { if (!deck(A.mod) && named()) { const id = newDeck(A.sub, A.nm.trim()); adds({ mod: id, nm: '' }); } };
function saveCards(list) {
  if (list.length <= FULL) place(); if (!A.mod || !deck(A.mod)) { adds({ msg: 'Pick a module first.' }); return false; } if (list.length > room(A.mod)) { adds({ msg: `A module holds ${FULL} cards. This one has room for ${Math.max(0, room(A.mod))} more, so make another module for the rest.` }); return false; }
  const had = tops(deck(A.mod)), fresh = [...new Set(list.map((c) => c.p).filter((p) => p && !had.includes(p)))]; Store.put('cometDecks', A.mod, { ...linked(A.mod), ...(fresh.length ? { tops: [...had, ...fresh] } : {}), cards: Object.fromEntries(list.map((c) => [cardId(), c])) }); play('save'); return true;
}
function saveMade() { const l = A.list.filter((c) => c.on && c.t.trim() && c.m.trim()).map(({ t, m, cz, q, w, y, p, i, was }) => ({ t: t.trim(), m: m.trim(), ...(cz ? { cz } : {}), ...(q ? { q: 1 } : {}), ...(w && t === was ? { w } : {}), ...(y ? { y } : {}), ...(p || A.split?.p ? { p: A.split?.p || p } : {}), ...(i ? { i } : {}) })); if (!l.length || !saveCards(l)) return; const mod = A.mod, old = A.split, was = old && Store.lists.cometDecks.get(old.mod)?.cards?.[old.id]; if (was) Store.put('cometDecks', old.mod, { cards: { [old.id]: null } });
  adds({ list: null, split: null, ...(old ? {} : { text: '', files: [], src: [], found: '' }), link: [], msg: '', same: 0 }); swapTo('mc/' + mod); toast(was ? `Broken into ${many(l.length, 'card')}` : `${many(l.length, 'card')} saved`, was && (() => Store.put('cometDecks', old.mod, { cards: { [old.id]: was } })), () => was?.pic && Store.dropPic(was.pic)); }
function saveTyped() {
  const t = A.t.trim(), m = A.m.trim(); if (!t || !m) return adds({ msg: 'Fill in both sides.' }); const id = A.pic && uid();
  A.link = []; if (saveCards([{ t, m, ...(A.q || /\?$/.test(m) ? { q: 1 } : {}), ...(id ? { pic: id, ...(A.ps ? { ps: 1 } : {}), ...(A.occ?.length ? { occ: A.occ } : {}) } : {}) }])) { if (id) Store.savePic(id, A.pic); adds({ t: '', m: '', pic: '', ps: '', occ: [], msg: '' }); toast('Card saved'); document.getElementById('card-t')?.focus(); }
}

// Pictures are made small on the device before they are saved.
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; try { await img.decode(); } catch { throw 0; } finally { URL.revokeObjectURL(url); }
  for (const [side, q] of [[1000, 0.8], [1000, 0.6], [800, 0.6], [600, 0.55], [400, 0.5]]) {
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); const out = c.toDataURL('image/jpeg', q); if (out.length < 245000) return out;
  } throw 0;
}
const PicPick = ({ img, ps, occ = [], on }) => {
  const [bad, setBad] = useState(false), [mask, setMask] = useState(false), [drag, setDrag] = useState(null), wrap = useRef();
  const add = async (f) => { if (!f) return; try { on({ img: await shrink(f), occ: [] }); setBad(false); play('save'); } catch { setBad(true); } }, now = useRef(); now.current = add;
  useEffect(() => { const paste = (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); now.current(f); } }; addEventListener('paste', paste); return () => removeEventListener('paste', paste); }, []);
  const pt = (e) => { const b = wrap.current.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))]; };
  const down = (e) => { if (!mask || occ.length >= 5 || e.target.closest('button')) return; e.preventDefault(); const [x, y] = pt(e); try { wrap.current.setPointerCapture(e.pointerId); } catch {} setDrag({ x0: x, y0: y, x1: x, y1: y }); };
  const move = (e) => { if (!drag) return; const [x1, y1] = pt(e); setDrag((d) => d && { ...d, x1, y1 }); };
  const up = () => {
    if (!drag) return; const r = (v) => Math.round(v * 1000) / 1000, x = r(Math.min(drag.x0, drag.x1)), y = r(Math.min(drag.y0, drag.y1)), w = r(Math.abs(drag.x1 - drag.x0)), h = r(Math.abs(drag.y1 - drag.y0));
    setDrag(null); if (w >= 0.05 && h >= 0.05) on({ occ: [...occ, [x, y, w, h]].slice(0, 5) });
  };
  return html`<div class="stack"><b>Picture</b>${img && html`<div class=${'occwrap' + (mask ? ' draw' : '')} ref=${wrap} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${() => setDrag(null)}><img class="shot" src=${img} alt="The picture you added" draggable="false"/>${occ.map(([x, y, w, h], i) => html`<button type="button" key=${i} class="occbox edit" aria-label=${`Remove hidden box ${i + 1}`} style=${`left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`} onClick=${(e) => { e.stopPropagation(); on({ occ: occ.filter((_, j) => j !== i) }); }}>×</button>`)}${drag && html`<span class="occbox draft" style=${`left:${Math.min(drag.x0, drag.x1) * 100}%;top:${Math.min(drag.y0, drag.y1) * 100}%;width:${Math.abs(drag.x1 - drag.x0) * 100}%;height:${Math.abs(drag.y1 - drag.y0) * 100}%`}></span>`}</div>
    <div class="two"><button type="button" class="line" aria-pressed=${mask} onClick=${() => setMask((v) => !v)}>${mask ? 'Done hiding parts' : occ.length ? `Hide parts (${occ.length}/5)` : 'Hide parts of image'}</button>${occ.length > 0 && html`<button type="button" class="line" data-snd="drop" onClick=${() => on({ occ: [] })}>Clear boxes</button>`}</div>
    ${mask && html`<small>Drag on the picture to cover up to 5 labels. Tap a box to remove it.</small>`}
    <div class="pick" style="--n:2" role="group" aria-label="Where the picture shows"><button type="button" aria-pressed=${!ps} onClick=${() => on({ ps: '' })}>With the question</button><button type="button" aria-pressed=${!!ps} onClick=${() => on({ ps: 1 })}>With the answer</button></div>`}<div class="two"><label class="line file"><${Icon} n="pic"/>${img ? 'Change' : 'Add a picture'}<input type="file" accept="image/*" onChange=${(e) => { const f = e.target.files[0]; e.target.value = ''; add(f); }}/></label>${img && html`<button type="button" class="line" data-snd="drop" onClick=${() => { setMask(false); on({ img: '', occ: [] }); }}>Remove</button>`}</div>${bad && html`<p role="alert">That picture couldn't be opened. Try a JPG or PNG.</p>`}</div>`;
};

// A list of subjects with their colors. It works like a normal select: arrows, Enter, Escape, or the first letters of a name.
function SubjectPick({ id, value, on, list = subsNow() }) {
  const [open, setOpen] = useState(false), [at, setAt] = useState(0), box = useRef(), typed = useRef({ s: '', t: 0 }), now = list.findIndex((x) => x.id === value);
  const show = () => { setAt(Math.max(0, now)); setOpen(true); }, pick = (i) => { setOpen(false); if (list[i] && list[i].id !== value) on(list[i].id); };
  useEffect(() => { if (open) box.current?.querySelector('[data-at]')?.scrollIntoView({ block: 'nearest' }); }, [open, at]);
  const key = (e) => {
    const k = e.key, last = list.length - 1; if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'Tab') { if (open) setOpen(false); return; } if (k === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(k)) { e.preventDefault(); if (!open) return show(); if (k === 'Enter' || k === ' ') return pick(at); return setAt(k === 'Home' ? 0 : k === 'End' ? last : Math.max(0, Math.min(last, at + (k === 'ArrowDown' ? 1 : -1)))); }
    if (k.length === 1) { const w = typed.current; w.s = Date.now() - w.t > 800 ? k : w.s + k; w.t = Date.now(); const i = list.findIndex((x) => C.norm(subName(x.id)).startsWith(C.norm(w.s))); if (i >= 0) { if (!open) setOpen(true); setAt(i); } }
  };
  return html`<div class="stack"><b id=${id + '-l'}>Subject</b><div class="subpick" ref=${box} onfocusout=${(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}><button type="button" id=${id} role="combobox" aria-haspopup="listbox" aria-expanded=${open} aria-controls=${id + '-m'} aria-labelledby=${`${id}-l ${id}`} aria-activedescendant=${open && list[at] ? `${id}-${at}` : null} onKeyDown=${key} onClick=${() => open ? setOpen(false) : show()}>${now >= 0 ? html`<${Dot} id=${value}/><span class="grow">${subName(value)}</span>` : html`<span class="grow dim">Pick a subject</span>`}<${Icon} n="chev" s="18" c="dim"/></button>
    ${open && html`<div class="submenu" id=${id + '-m'} role="listbox" aria-label="Subject">${list.map((x, i) => html`<div key=${x.id} id=${`${id}-${i}`} role="option" aria-selected=${x.id === value} data-at=${i === at ? '' : null} onPointerDown=${(e) => e.preventDefault()} onPointerMove=${() => { if (at !== i) setAt(i); }} onClick=${() => { play('tap'); pick(i); }}><${Dot} id=${x.id}/><span class="grow">${subName(x.id)}</span>${x.id === value && html`<${Icon} n="check" s="18" c="pink"/>`}</div>`)}</div>`}</div></div>`;
}
function Where() {
  const mods = decksOf(A.sub), [fresh, setFresh] = useState(false), typing = fresh || !!A.nm || (A.sub && !mods.length);
  const add = () => { if (!A.nm.trim()) return; play('save'); const id = newDeck(A.sub, A.nm.trim()); setFresh(false); adds({ mod: id, nm: '', msg: '' }); };
  return html`<div class="fields"><${SubjectPick} id="add-sub" value=${A.sub} on=${(sub) => { setFresh(false); adds({ sub, mod: A.nm ? '' : decksOf(sub).at(-1)?.id || '', msg: '' }); }}/>
    ${A.sub && (typing ? html`<div class="stack"><label for="add-mod-n"><b>New module</b></label><div class="with"><input id="add-mod-n" autocomplete="off" placeholder="4. Mood disorders" value=${A.nm} onInput=${(e) => { setFresh(true); adds({ nm: e.target.value, mod: '' }); }} onKeyDown=${(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}/><button type="button" class="line" data-snd="none" onClick=${add}>Add</button></div>${mods.length > 0 && html`<button type="button" class="link start" onClick=${() => { setFresh(false); adds({ nm: '', mod: mods.at(-1).id }); }}>Use a module I have</button>`}</div>` : html`<label class="stack"><b>Module</b><select id="add-mod" value=${A.mod} onChange=${(e) => { if (e.target.value === '+') { setFresh(true); adds({ mod: '' }); } else adds({ mod: e.target.value, msg: '' }); }}><option value="" disabled>Pick a module</option>${mods.map((d) => html`<option value=${d.id}>${d.n}</option>`)}<option value="+">New module…</option></select></label>`)}</div>`;
}
// What is happening right now, line by line, like a terminal. It stays at the newest line.
function Live() {
  const ref = useRef(); useEffect(() => { ref.current.scrollTop = ref.current.scrollHeight; }, [A.log.length]);
  return html`<div class="live" ref=${ref} role="log" aria-live="off" aria-label="What Gemini is doing" tabindex="0">${A.log.map((x, i) => html`<div key=${i} class=${x.t ? 'new' : ''}>${x.t || x}</div>`)}<div class="cursor" aria-hidden="true"></div></div>`;
}
// The same progress in a small pop-up, on every other screen. Tap it to go back to the cards. Hidden, it comes back when they're ready.
function Making() {
  if (adding() || A.hid || !(A.wait || A.list || A.fail)) return null; const p = Math.round(A.bar * 100), last = A.log.at(-1);
  const [t, s] = A.wait ? [A.log.some((x) => x.t) ? A.wait : 'Making cards', last?.t || last || ''] : A.list ? [`${many(A.list.length, 'card')} ready`, 'Tap to check and save'] : ["Your cards weren't made", 'Tap to see why'];
  return html`<div class="pop" role="group" aria-label="New cards"><button class="popgo" data-snd="open" onClick=${() => { A.fail = false; go('add'); }}><span class="between"><b role="status">${t}</b>${A.wait && html`<b>${p}%</b>`}</span><small>${s}</small>${A.wait && html`<span class="bar" role="progressbar" aria-label="Making cards" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${p}><i style=${`width:${p}%`}></i></span>`}</button><button class="icon" aria-label="Hide" data-snd="back" onClick=${() => adds({ hid: true })}><${Icon} n="x"/></button></div>`;
}
function Add({ mod }) {
  useEffect(() => { if (A.fail) adds({ fail: false }); }, [A.fail]);
  // Cards being made, or waiting to be checked, stay with the module they were made for.
  useEffect(() => { const d = mod && deck(mod); if ((A.wait || A.list) && placed()) return; if (d) adds({ mod, sub: d.sub, nm: '' }); else if (!deck(A.mod)) { const l = subsNow(); adds({ mod: '', sub: l.some((x) => x.id === A.sub) ? A.sub : l.length === 1 ? l[0].id : '' }); } }, [mod]);
  if (!subsNow().length && !A.list) return html`<div class="page"><${Top} t="Add cards"/><${FirstSubject}/></div>`;
  if (wide()) return html`<div class=${pg()}><${Top} t="Add cards"/><div class="addgrid panes"><div class="stack srcs pane"><${Where}/><div class="stack" inert=${!!(A.wait || A.list)}><${Source}/></div></div><div class="work pane">${A.list ? html`<${Check} beside=${true}/>` : A.wait ? html`<h2>Making cards</h2><${Progress}/>` : A.way === 'type' && (A.t.trim() || A.m.trim()) ? html`<h2>Your card</h2><div class="kcard plainly"><div class="kbody"><${Card} c=${{ t: A.t, m: A.m, q: A.q || /\?$/.test(A.m.trim()) }}/></div></div>` : html`<div class="blank"><${Icon} n="cards" s="30" c="blue"/><b>${A.way === 'type' ? 'Your card shows here as you type' : 'New cards show up here'}</b><span>${A.way === 'type' ? 'With its bold, highlights and bullets.' : "You check them, fix the words and untick what you don't want before anything is saved."}</span></div>`}</div></div></div>`;
  if (A.list) return html`<${Check}/>`;
  if (A.wait) return html`<div class="page"><${Top} t="Making cards"/><${Progress}/></div>`;
  return html`<div class="page"><${Top} t="Add cards"/><${Where}/><${Source}/></div>`;
}
const Progress = () => html`<div class="making"><div class="between"><b role="status">${A.wait}</b><b>${Math.round(A.bar * 100)}%</b></div><div class="bar" role="progressbar" aria-label="Making cards" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(A.bar * 100)}><i style=${`width:${A.bar * 100}%`}></i></div><${Live}/><small>You can use the rest of Comet while this runs. A small pop-up shows how far it is. Keep Comet open.</small></div>`;
// Where the cards come from: pasted notes, a file, or typed by hand.
function Source() {
  const ready = placed() && (A.way === 'file' ? A.files.length : A.text.trim().length > 20);
  return html`<div class="pick" style="--n:3" role="group" aria-label="How">${[['notes', 'Notes'], ['file', 'File'], ['type', 'Type']].map(([k, n]) => html`<button aria-pressed=${A.way === k} onClick=${() => adds({ way: k, msg: '', detail: '' })}>${n}</button>`)}</div>
    ${A.way === 'notes' && html`<div class="stack"><label for="notes"><b>Paste your notes, the way you wrote them</b></label><textarea id="notes" rows="11" value=${A.text} onInput=${(e) => adds({ text: e.target.value })}></textarea></div>`}
    ${A.way === 'file' && html`<div class="stack"><label class="drop file"><${Icon} n="spread" s="26"/><b>${A.files.length > 1 ? many(A.files.length, A.files.every((f) => /\.(md|txt)$/i.test(f.name)) ? 'note' : 'file') : A.files.length ? A.files[0].name : 'Choose a file'}</b><small>PDF, PowerPoint (.pptx), Word (.docx), or notes (.md)</small><input id="file" type="file" multiple accept=".pdf,.pptx,.docx,.md,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange=${(e) => { const l = [...e.target.files]; e.target.value = ''; if (l.length) pickFiles(l); }}/></label><${VaultButton} take=${pickFiles}/>${A.found && html`<small>Found in your notes: ${A.found}</small>`}</div>`}
    ${A.way === 'type' ? html`<form class="stack" onSubmit=${(e) => { e.preventDefault(); saveTyped(); }}><label for="card-t"><b>Term or answer</b></label><textarea id="card-t" data-rich rows="2" value=${A.t} onInput=${(e) => adds({ t: e.target.value })}></textarea><label for="card-m"><b>Meaning or question</b></label><textarea id="card-m" data-rich rows="3" value=${A.m} onInput=${(e) => adds({ m: e.target.value })}></textarea><${Marks}/><label class="check plain"><input type="checkbox" checked=${!!A.q} onChange=${() => adds({ q: !A.q })}/><span>This card is a question and its answer</span></label><${PicPick} img=${A.pic} ps=${A.ps} occ=${A.occ} on=${(p) => adds('img' in p ? { pic: p.img, ...('occ' in p ? { occ: p.occ } : {}) } : p)}/>${A.msg && html`<p role="alert">${A.msg}</p>`}<button class="main" data-snd="none" disabled=${!placed()}>Save card</button></form>`
      : html`${A.msg && html`<div role="alert"><p>${A.msg}</p>${A.detail && html`<small class="said">What Google said: ${A.detail}</small>`}</div>`}<div class="foot"><button class="main" data-snd="start" disabled=${!ready} onClick=${make}>Make cards</button><small>Your ${A.way === 'file' ? 'files go' : 'notes go'} to Google's Gemini on its free plan, and Google may use what is sent. Only class material, nothing personal.</small></div>`}`;
}
const tall = (s, w) => s.split('\n').reduce((n, x) => n + (Math.ceil(x.length / w) || 1), 0);
function Check({ beside }) {
  const n = A.list.filter((c) => c.on).length, edit = (k, p) => adds({ list: A.list.map((c) => c.k === k ? { ...c, ...p } : c) });
  const body = html`<p>${A.short ? 'Gemini stopped partway, so these cover the first part. ' : ''}${A.same ? `${many(A.same, 'repeat')} left out. ` : ''}Untick what you don't want, and fix the words if needed.</p>${!beside && html`<${Where}/>`}
    <${Marks}/><div class="made">${A.list.map((c) => html`<div class=${'makecard' + (c.on ? '' : ' out')} key=${c.k}><label class="tickbox"><input type="checkbox" aria-label=${'Keep ' + C.plain(c.t)} checked=${c.on} onChange=${() => edit(c.k, { on: !c.on })}/></label><div class="grow">${(c.q ? ['m', 't'] : ['t', 'm']).map((k, i) => html`<textarea data-rich key=${k} rows=${tall(c[k], 34)} class=${i ? '' : 'b'} aria-label=${k === 't' ? 'Term or answer' : 'Meaning or question'} value=${c[k]} onInput=${(e) => edit(c.k, { [k]: e.target.value })}></textarea>`)}</div></div>`)}</div>${A.msg && html`<p role="alert">${A.msg}</p>`}
    <div class="foot"><button class="main" data-snd="none" disabled=${!n || !placed()} onClick=${saveMade}>Save ${many(n, 'card')}</button><button class="line" data-snd="back" onClick=${() => { const old = A.split; adds({ list: null, split: null, msg: '' }); if (old) swapTo('mc/' + old.mod); }}>${A.split ? 'Keep the old card' : `Back to my ${A.way === 'file' ? 'file' : 'notes'}`}</button></div>`;
  return beside ? html`<h2>Check the cards</h2>${body}` : html`<div class="page"><div class="top"><h1>Check the cards</h1></div>${body}</div>`;
}

// Changing one card
function editCard(c) { set({ dialog: { k: 'card', id: c.id, mod: c.mod, to: c.mod, t: c.t, m: c.m, cz: c.cz || '', q: !!c.q, p: c.p || '', y: c.y || '', ps: c.ps || '', occ: c.occ || [], old: c.pic || '', img: '' } }); if (c.pic) Store.pic(c.pic).then((img) => { if (S.dialog?.id === c.id && !S.dialog.touched) onD({ img }); }, () => {}); }
function CardDialog() {
  const e = S.dialog, raw = () => Store.lists.cometDecks.get(e.mod)?.cards?.[e.id], cur = cardOf(e.id), mix = cur && C.topMix(cur), mixCard = mix && cards().find((x) => x.sub === cur.sub && x.id !== cur.id && C.norm(x.t) === C.norm(mix.t));
  const save = () => {
    const t = e.t.trim(), m = e.m.trim(), was = raw(); if (!t || !m) { onD({ bad: 'Fill in both sides.' }); return false; } if (!was) return; if (e.to !== e.mod && room(e.to) < 1) { onD({ bad: `That module already has ${FULL} cards.` }); return false; }
    const hasPic = e.touched ? !!e.img : !!e.old;
    const p = { t, m, cz: e.cz.trim() || null, ps: e.ps && hasPic ? 1 : null, occ: hasPic && e.occ?.length ? e.occ : null, p: e.p || null, y: e.y.trim() || null, q: e.q ? 1 : null, ...(C.norm(t) !== C.norm(was.t) ? { w: null } : {}) }; if (e.touched) { const id = e.img ? uid() : null; if (id) Store.savePic(id, e.img); if (e.old) Store.dropPic(e.old); p.pic = id; }
    play('save'); if (e.to === e.mod) return void Store.put('cometDecks', e.mod, { cards: { [e.id]: p } });
    const whole = { ...was, ...p }; delete whole.p; Object.keys(whole).forEach((k) => { if (whole[k] === null) delete whole[k]; }); Store.put([['cometDecks', e.to, { cards: { [e.id]: whole } }], ['cometDecks', e.mod, { cards: { [e.id]: null } }]]); toast(`Moved to ${titleOf(e.to)}`);
  };
  const drop = () => { const was = raw(); if (!was) return; shut(); Store.put('cometDecks', e.mod, { cards: { [e.id]: null } }); toast('Card deleted', () => Store.put('cometDecks', e.mod, { cards: { [e.id]: was } }), () => was.pic && Store.dropPic(was.pic)); };
  return html`<${Dialog} label="Card" onSubmit=${save}>
    ${cur && C.leech(cur) && html`<div class="why"><b>Hard to remember (missed ${C.missed(cur)} times)</b><span>Try simplifying the wording, or break it into smaller cards.</span></div>`}
    ${mix && html`<div class="why"><b>Often mixed up with ${mix.t}</b>${mixCard && html`<${Rich} s=${mixCard.m}/>`}</div>`}
    <${Marks}/><label for="ed-t"><b>Term or answer</b></label><textarea id="ed-t" data-rich rows="2" value=${e.t} onInput=${(ev) => onD({ t: ev.target.value })}></textarea><label for="ed-m"><b>Meaning or question</b></label><textarea id="ed-m" data-rich rows="4" value=${e.m} onInput=${(ev) => onD({ m: ev.target.value })}></textarea><label class="check plain"><input type="checkbox" checked=${e.q} onChange=${() => onD({ q: !e.q })}/><span>This card is a question and its answer</span></label>${(C.plain(e.t) !== e.t || C.plain(e.m) !== e.m) && html`<div class="kcard plainly"><div class="kbody"><${Card} c=${{ t: e.t, m: e.m, q: e.q }}/></div></div>`}<label for="ed-cz"><b>Sentence for fill in the blank</b></label><textarea id="ed-cz" rows="2" placeholder="Optional. Include the term in it" value=${e.cz} onInput=${(ev) => onD({ cz: ev.target.value })}></textarea><label for="ed-y"><b>Why</b></label><textarea id="ed-y" data-rich rows="2" placeholder="Optional. Shown after you answer" value=${e.y} onInput=${(ev) => onD({ y: ev.target.value })}></textarea>${e.to === e.mod && tops(deck(e.mod)).length > 0 && html`<label class="stack"><b>Topic on the path</b><select id="ed-p" value=${e.p} onChange=${(ev) => onD({ p: ev.target.value })}><option value="">None</option>${tops(deck(e.mod)).map((t) => html`<option value=${t}>${t}</option>`)}</select></label>`}
    <${PicPick} img=${e.img} ps=${e.ps} occ=${e.occ} on=${(p) => onD('img' in p ? { img: p.img, touched: true, ...('occ' in p ? { occ: p.occ } : {}) } : p)}/><label class="stack"><b>Module</b><select id="ed-mod" value=${e.to} onChange=${(ev) => onD({ to: ev.target.value })}>${subsNow().map((s) => decksOf(s.id).length > 0 && html`<optgroup label=${subName(s.id)}>${decksOf(s.id).map((d) => html`<option value=${d.id}>${d.n}</option>`)}</optgroup>`)}</select></label>
    ${e.bad && html`<p role="alert">${e.bad}</p>`}<button class="main" data-snd="none">Save</button>${!e.old && html`<button type="button" class="line" data-snd="start" onClick=${() => { const c = cardOf(e.id); if (c) splitCard(c); }}><${Icon} n="cards"/>Break into smaller cards</button>`}<button type="button" class="line" data-snd="drop" onClick=${drop}><${Icon} n="trash" c="bad"/>Delete card</button>${cur?.r > 0 && html`<details><summary>How well you remember this one</summary><div class="stack"><${Kept} list=${[cur]}/></div></details>`}<//>`;
}
