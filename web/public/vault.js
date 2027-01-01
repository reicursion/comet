// Your Obsidian folder. You pick it once, on a computer with Edge or Chrome, and only its link is kept, in this browser.
// Comet reads the names and dates of the notes in it. A note is opened only when you choose it, and your notes are never changed.
// The one thing Comet writes is a summary, in its own Summary folder beside the note, and only when you ask for it (notes.js).
const V = { dir: null, list: null, find: '', on: new Set(), msg: '', wait: false, take: null, root: false, had: false, q: '', filter: 'all', body: null, sum: {} }, hasVault = 'showDirectoryPicker' in window;
const vs = (p) => { Object.assign(V, p); draw(); };
const vaultBox = (mode, f) => new Promise((yes, no) => { const o = indexedDB.open('comet-vault', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, t = db.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => { db.close(); yes(q.result); }; t.onabort = t.onerror = () => { db.close(); no(t.error); }; }; });
// Each note: n name, at folder, id folder/name, h the file, d the folder it is in, t last changed. Sets V.root when this is the vault's main folder.
async function readVault(dir) {
  const out = []; let root = false; const walk = async (d, at) => { for await (const [n, h] of d.entries()) { if (!at && n === '.obsidian') root = true; if (n[0] === '.') continue; if (h.kind === 'directory') await walk(h, at ? at + '/' + n : n); else if (/\.md$/i.test(n)) { const name = n.replace(/\.md$/i, ''); out.push({ n: name, at, h, d, id: at ? at + '/' + name : name }); }; } };
  await walk(dir, ''); for (let i = 0; i < out.length; i += 200) await Promise.all(out.slice(i, i + 200).map(async (x) => { try { x.t = (await x.h.getFile()).lastModified; } catch { x.t = 0; } }));
  V.root = root; return out.sort((a, b) => b.t - a.t);
}
// The folder itself. Browsers ask again now and then, which needs a tap, so without ask it only uses what is already allowed.
async function vaultDir(ask, other) {
  let dir = other ? null : V.dir || await vaultBox('readonly', (s) => s.get('dir')).then((d) => (d && window.cometFolder ? window.cometFolder(d) : d)).catch(() => null);
  if (dir && await dir.queryPermission({ mode: 'read' }) !== 'granted') { V.had = true; if (!ask) return null; if (await dir.requestPermission({ mode: 'read' }) !== 'granted') { toast("Comet wasn't allowed to read the folder"); return null; } }
  if (!dir && ask) { dir = await showDirectoryPicker({ id: 'obsidian', mode: 'read' }); await vaultBox('readwrite', (s) => s.put(dir, 'dir')).catch(() => {}); }
  if (dir) V.dir = dir; return dir || null;
}
async function lostVault(e) { V.wait = false; if (e?.name === 'AbortError') return draw(); V.dir = V.list = null; await vaultBox('readwrite', (s) => s.delete('dir')).catch(() => {}); shut(); toast("That folder couldn't be opened. Choose it again"); }
// take(files, notes) receives what is chosen.
async function openVault(take, other) {
  Object.assign(V, { take, on: new Set(), find: '', msg: '', list: null, wait: true });
  try { const dir = await vaultDir(true, other); if (!dir) { V.wait = false; return draw(); } set({ dialog: { k: 'vault' } }); vs({ list: await readVault(dir), wait: false }); } catch (e) { await lostVault(e); }
}
// What a module remembers about a note it came from: v is the vault's name, t how new the note was.
const srcOf = (x, f) => ({ id: x.id, n: x.n, t: f.lastModified, ...(V.root ? { v: V.dir.name } : {}) });
async function takeNotes() { try { const on = V.list.filter((x) => V.on.has(x.id)), l = await Promise.all(on.map((x) => x.h.getFile())); shut(); V.take(l, on.map((x, i) => srcOf(x, l[i]))); } catch { vs({ msg: 'One of these moved or was deleted. Close this and open it again.' }); } }
function VaultDialog() {
  const q = C.norm(V.find), all = (V.list || []).filter((x) => !q || C.norm(x.n + ' ' + x.at).includes(q)), l = all.slice(0, 60), n = V.on.size, tick = (id) => { V.on.has(id) ? V.on.delete(id) : V.on.add(id); play('tap'); draw(); };
  return html`<${Dialog} label="From Obsidian" onSubmit=${() => { if (n) takeNotes(); }}><h2 class="named"><${Icon} n="folder" c="purple"/><span>${V.dir?.name || 'Your notes'}</span></h2>${!V.list ? html`<p role="status">Reading the names of your notes…</p>` : V.list.length ? html`<input type="search" aria-label="Search notes" placeholder="Search notes or folders" value=${V.find} onInput=${(e) => vs({ find: e.target.value })}/><div class="rows notes">${l.map((x) => html`<label class="check" key=${x.id}><input type="checkbox" data-snd="none" checked=${V.on.has(x.id)} onChange=${() => tick(x.id)}/><span class="grow">${x.n}<small>${x.at ? x.at + ', ' : ''}${DAYTEXT(dayOf(x.t))}</small></span></label>`)}${!l.length && html`<p>No notes match that.</p>`}</div>${all.length > l.length && html`<small>Showing the newest ${l.length} of ${all.length}. Search to find the others.</small>`}` : html`<p>There are no notes in this folder. Choose the one you open in Obsidian.</p>`}
    ${V.msg && html`<p role="alert">${V.msg}</p>`}<button class="main" disabled=${!n}>${n ? `Use ${many(n, 'note')}` : 'Choose notes'}</button><button type="button" class="line" onClick=${() => openVault(V.take, true)}>Choose another folder</button><//>`;
}
const VaultButton = ({ take }) => hasVault && html`<button type="button" class="line" data-snd="open" disabled=${V.wait} onClick=${() => openVault(take)}><${Icon} n="folder" c="purple"/>Choose from Obsidian</button>`;
