// Runs in the page before Comet's own files. It adds what browsers on iPhone and iPad don't have: opening the Obsidian folder, and printing.
// Comet's Notes tab uses the same calls as in Edge, so this answers them the way Edge does.
(function () {
  const native = (what, more) => webkit.messageHandlers.comet.postMessage({ do: what, ...more });
  const WHY = { Missing: 'NotFoundError', Folder: 'NotFoundError', Refused: 'NotAllowedError', Late: 'TimeoutError' };
  const ask = (what, more) => native(what, more).catch((e) => { const said = String(e?.message || e), why = Object.keys(WHY).find((k) => said.includes(k)); throw new DOMException(said, WHY[why] || 'InvalidStateError'); });
  const join = (at, name) => (at ? at + '/' + name : name), last = (path) => path.split('/').pop();

  // A note as a file. Its text is fetched only when something reads it, so a long list downloads nothing.
  class NoteFile extends File {
    #from; #size;
    constructor(from, about) { super([], last(from.path), { lastModified: about.t, type: 'text/markdown' }); this.#from = from; this.#size = about.s; }
    get size() { return this.#size; }
    text() { return ask('read', this.#from); }
    async arrayBuffer() { return new TextEncoder().encode(await this.text()).buffer; }
  }
  class Handle {
    constructor(id, path, name) { this.id = id; this.path = path; this.name = name; }
    async queryPermission() { return 'granted'; }
    async requestPermission() { return 'granted'; }
  }
  class NoteHandle extends Handle {
    kind = 'file'; #about;
    constructor(id, path, about) { super(id, path, last(path)); this.#about = about; }
    // The first time is right after listing, so what the list said is enough. Later it looks again, since Obsidian may have changed it.
    async getFile() { const from = { id: this.id, path: this.path }, about = this.#about || await ask('look', from); this.#about = null; if (about.dir) throw new DOMException('Missing', 'NotFoundError'); return new NoteFile(from, about); }
    async createWritable() { let text = ''; return { write: async (x) => { text += x; }, close: () => ask('save', { id: this.id, path: this.path, text }) }; }
  }
  class FolderHandle extends Handle {
    kind = 'directory'; #kids;
    constructor(id, path, name, kids) { super(id, path, name); this.#kids = kids; }
    async *entries() { for (const x of this.#kids || tree(this.id, await ask('list', { id: this.id }), this.path)) yield [x.name, x]; }
    async #get(name, dir, make) { const path = join(this.path, name); if (!make) { const x = await ask('look', { id: this.id, path }); if (x.dir !== dir) throw new DOMException(name, 'TypeMismatchError'); } return path; }
    async getDirectoryHandle(name, o) { return new FolderHandle(this.id, await this.#get(name, true, o?.create), name); } // save makes the folder when it has to
    async getFileHandle(name, o) { return new NoteHandle(this.id, await this.#get(name, false, o?.create)); }
  }
  function tree(id, list, from) {
    const kids = new Map([['', []]]), dirs = list.filter((x) => x.dir).sort((a, b) => a.p.length - b.p.length), up = (p) => p.slice(0, Math.max(0, p.lastIndexOf('/')));
    for (const x of dirs) { const mine = []; kids.set(x.p, mine); kids.get(up(x.p))?.push(new FolderHandle(id, x.p, last(x.p), mine)); }
    for (const x of list) if (!x.dir) kids.get(up(x.p))?.push(new NoteHandle(id, x.p, x));
    return kids.get(from) || [];
  }

  window.showDirectoryPicker = async () => { const x = await ask('pick'); if (!x) throw new DOMException('Nothing was chosen', 'AbortError'); return new FolderHandle(x.id, '', x.name); };
  // What the page kept about the folder comes back without its functions. vault.js passes it through here.
  window.cometFolder = (x) => new FolderHandle(x.id, '', x.name);
  window.print = () => { native('print').catch(() => {}); };

  // While Comet reads cards out loud, the screen stays on, and the voice is heard with the phone on silent, like music.
  const held = new Set(), awake = () => { native('awake', { on: held.size > 0 }).catch(() => {}); };
  const wakeLock = { request: async () => { const lock = { type: 'screen', released: false, release: async () => { lock.released = true; if (held.delete(lock)) awake(); } }; held.add(lock); awake(); return lock; } };
  Object.defineProperty(navigator, 'wakeLock', { value: wakeLock, configurable: true });

  Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); // opens like the Home Screen app
  // Edge says so when you come back to it, and the Notes tab then looks for changes. An app doesn't.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) window.dispatchEvent(new Event('focus')); });
  // The keyboard and the iOS menus follow Comet's own light or dark look.
  const theme = () => { native('theme', { theme: document.documentElement.dataset.theme || 'auto' }).catch(() => {}); };
  document.addEventListener('DOMContentLoaded', () => { theme(); new MutationObserver(theme).observe(document.documentElement, { attributeFilter: ['data-theme'] }); });
})();
