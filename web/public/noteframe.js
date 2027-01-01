// Shows a note with your own Obsidian theme, snippets and plugins. They are drawn in a closed-off page (note-view.html): it can't reach the internet,
// your login, your cards or your files. Without internet the page can't open, and the note is drawn in Comet's own simpler look.
// It gets this note, and asks for a picture or another note only when the note shows one.
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
function NoteFrame({ x, text, plain }) {
  const box = useRef(), now = useRef({}), [st, setSt] = useState({ k: '', h: 0, bad: [], safe: false }), look = V.look, tall = !wide(), dark = isDark(); now.current = { x, text, look, tall, dark, st };
  const tell = (m) => box.current?.contentWindow?.postMessage(m, '*'), note = () => { const { x, text } = now.current; tell({ k: 'note', path: x.id + '.md', name: x.n, text }); };
  useEffect(() => {
    if (!look) return; let late; const wait = (ms) => { clearTimeout(late); late = setTimeout(() => setSt((s) => s.safe ? { ...s, k: 'off' } : { ...s, k: '', safe: true }), ms); }; wait(12000);
    const hear = async (e) => {
      if (!box.current || e.source !== box.current.contentWindow) return; const m = e.data || {}, { x, look, tall, dark, st } = now.current;
      if (m.k === 'hi') { now.hi = true; tell({ k: 'look', look: look.look, app: look.app, theme: look.theme, snippets: look.snippets, styles: look.styles, picked: look.picked, plugins: st.safe ? [] : look.plugins, dark, tall }); }
      else if (m.k === 'set') { setSt((s) => ({ ...s, k: 'set', bad: Array.isArray(m.bad) ? m.bad.map(String) : [] })); note(); } else if (m.k === 'drawn') { clearTimeout(late); setSt((s) => ({ ...s, k: 'on' })); } else if (m.k === 'tall') setSt((s) => ({ ...s, h: Math.min(6e4, +m.h || 0) }));
      else if (m.k === 'open') { const hit = findFile(String(m.to), x.id, ['.md', '']), id = hit?.replace(/\.md$/i, ''); if (id && V.list.some((y) => y.id === id)) { play('open'); toNote(id); } else toast(hit ? 'Open this one in Obsidian' : "That note isn't in your folder yet"); }
      else if (m.k === 'file') { const hit = findFile(String(m.to), x.id, m.as === 'text' ? ['.md', ''] : ['']), out = { k: 'file', n: m.n }; try { if (hit) { const f = await V.files.get(hit).getFile(); if (m.as === 'text') out.text = await f.text(); else out.blob = new Blob([await f.arrayBuffer()], { type: f.type || 'image/*' }); } } catch {} tell(out); }
    };
    addEventListener('message', hear); return () => { clearTimeout(late); removeEventListener('message', hear); };
  }, [look, st.safe]);
  useEffect(() => { if (st.k === 'set' || st.k === 'on') note(); }, [x.id, text]); useEffect(() => { tell({ k: 'dark', dark }); }, [dark]); useEffect(() => { tell({ k: 'size', tall }); }, [tall]);
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'); m.addEventListener('change', draw); return () => m.removeEventListener('change', draw); }, []);
  if (!look || st.k === 'off') return plain;
  return html`<div class="noteframe">${st.k !== 'on' && html`<small role="status">Opening with your ${look.name || 'Obsidian'} look…</small>`}<iframe key=${look.sig + st.safe} ref=${box} title=${x.n} src="/note-view.html" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" onLoad=${() => setTimeout(() => { if (!now.hi) setSt((s) => ({ ...s, k: 'off' })); }, 1500)} style=${tall ? `height:${st.h || 300}px` : ''}></iframe>${(st.safe || st.bad.length > 0) && html`<small>${st.safe ? 'Your plugins took too long here, so their blocks show as text.' : `${st.bad.join(', ')} couldn't start here. ${st.bad.length > 1 ? 'Their' : 'Its'} blocks show as text.`}</small>`}</div>`;
}
