// Your Obsidian folder. You pick it once, on a computer with Edge or Chrome, and only its link is kept, in this browser.
// Comet reads the names and dates of the notes in it. A note is opened only when you choose it, and nothing in the folder is ever changed.
const V = { dir: null, list: null, find: '', on: new Set(), msg: '', wait: false, take: null }, hasVault = 'showDirectoryPicker' in window;
const vs = (p) => { Object.assign(V, p); draw(); };
const vaultBox = (mode, f) => new Promise((yes, no) => { const o = indexedDB.open('comet-vault', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, t = db.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => { db.close(); yes(q.result); }; t.onabort = t.onerror = () => { db.close(); no(t.error); }; }; });
async function readVault(dir) {
  const out = [], walk = async (d, at) => { for await (const [n, h] of d.entries()) { if (n[0] === '.') continue; if (h.kind === 'directory') await walk(h, at ? at + '/' + n : n); else if (/\.md$/i.test(n)) out.push({ n: n.replace(/\.md$/i, ''), at, h, id: at + '/' + n }); } };
  await walk(dir, ''); for (let i = 0; i < out.length; i += 200) await Promise.all(out.slice(i, i + 200).map(async (x) => { try { x.t = (await x.h.getFile()).lastModified; } catch { x.t = 0; } }));
  return out.sort((a, b) => b.t - a.t);
}
// Browsers ask again now and then, so this always starts from a tap. take(files) receives what is chosen.
async function openVault(take, other) {
  Object.assign(V, { take, on: new Set(), find: '', msg: '', list: null, wait: true });
  try {
    let dir = other ? null : V.dir || await vaultBox('readonly', (s) => s.get('dir')).catch(() => null);
    if (dir && await dir.queryPermission({ mode: 'read' }) !== 'granted' && await dir.requestPermission({ mode: 'read' }) !== 'granted') { V.wait = false; return toast("Comet wasn't allowed to read the folder"); }
    if (!dir) { dir = await showDirectoryPicker({ id: 'obsidian', mode: 'read' }); await vaultBox('readwrite', (s) => s.put(dir, 'dir')).catch(() => {}); }
    V.dir = dir; set({ dialog: { k: 'vault' } }); vs({ list: await readVault(dir), wait: false });
  } catch (e) {
    V.wait = false; if (e?.name === 'AbortError') return draw();
    V.dir = null; await vaultBox('readwrite', (s) => s.delete('dir')).catch(() => {}); shut(); toast("That folder couldn't be opened. Choose it again");
  }
}
async function takeNotes() { try { const l = await Promise.all(V.list.filter((x) => V.on.has(x.id)).map((x) => x.h.getFile())); shut(); V.take(l); } catch { vs({ msg: 'One of these moved or was deleted. Close this and open it again.' }); } }
function VaultDialog() {
  const q = C.norm(V.find), all = (V.list || []).filter((x) => !q || C.norm(x.n + ' ' + x.at).includes(q)), l = all.slice(0, 60), n = V.on.size, tick = (id) => { V.on.has(id) ? V.on.delete(id) : V.on.add(id); play('tap'); draw(); };
  return html`<${Dialog} label="From Obsidian" onSubmit=${() => { if (n) takeNotes(); }}><h2 class="named"><${Icon} n="folder" c="purple"/><span>${V.dir?.name || 'Your notes'}</span></h2>${!V.list ? html`<p role="status">Reading the names of your notes…</p>` : V.list.length ? html`<input type="search" aria-label="Search notes" placeholder="Search notes or folders" value=${V.find} onInput=${(e) => vs({ find: e.target.value })}/><div class="rows notes">${l.map((x) => html`<label class="check" key=${x.id}><input type="checkbox" data-snd="none" checked=${V.on.has(x.id)} onChange=${() => tick(x.id)}/><span class="grow">${x.n}<small>${x.at ? x.at + ', ' : ''}${DAYTEXT(dayOf(x.t))}</small></span></label>`)}${!l.length && html`<p>No notes match that.</p>`}</div>${all.length > l.length && html`<small>Showing the newest ${l.length} of ${all.length}. Search to find the others.</small>`}` : html`<p>There are no notes in this folder. Choose the one you open in Obsidian.</p>`}
    ${V.msg && html`<p role="alert">${V.msg}</p>`}<button class="main" disabled=${!n}>${n ? `Use ${many(n, 'note')}` : 'Choose notes'}</button><button type="button" class="line" onClick=${() => openVault(V.take, true)}>Choose another folder</button><//>`;
}
const VaultButton = ({ take }) => hasVault && html`<button type="button" class="line" data-snd="open" disabled=${V.wait} onClick=${() => openVault(take)}><${Icon} n="folder" c="purple"/>Choose from Obsidian</button>`;
