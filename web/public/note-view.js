// Draws one note the way Obsidian's reading view does, in the same kind of elements and with the same class names, so a theme made for Obsidian fits.
// Comet sends the note and the look (theme, snippets, plugins). This frame sends back only: how tall it is, which link was pressed, and which file a note shows.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), say = (m) => parent.postMessage(m, '*');
let set = { app: {}, look: {} }, home, view, sizer, stage;

// Obsidian's own Markdown, on top of markdown-it.
const md = window.markdownit({ html: true, breaks: true, linkify: true }); md.linkify.set({ fuzzyLink: false, fuzzyEmail: false }); md.validateLink = (u) => !/^(javascript|vbscript|data):/i.test(u.trim());
const link = (to, t, c = '') => `<a class="internal-link${c}" data-href="${esc(to)}" href="#" rel="noopener nofollow">${t}</a>`;
const rule = (name, ch, f, before = 'emphasis') => md.inline.ruler.before(before, name, (s, quiet) => { if (!s.src.startsWith(ch, s.pos)) return false; const r = f(s.src.slice(s.pos, s.posMax), s, quiet); if (!r) return false; if (!quiet && r.html !== undefined) { const t = s.push('html_inline', '', 0); t.content = r.html; } s.pos += r.n; return true; });
rule('embed', '![[', (t) => { const m = /^!\[\[([^\]\n]+)\]\]/.exec(t); if (!m) return; const [to, ...o] = m[1].split('|'); return { n: m[0].length, html: `<span class="internal-embed" src="${esc(to.trim())}" alt="${esc(o.join('|') || to.trim())}"></span>` }; }, 'link');
rule('wiki', '[[', (t) => { const m = /^\[\[([^\]\n]+)\]\]/.exec(t); if (!m) return; const i = m[1].indexOf('|'), to = (i < 0 ? m[1] : m[1].slice(0, i)).trim(); return { n: m[0].length, html: link(to, esc(i < 0 ? to.replace(/^#/, '').replace(/#\^?/g, ' > ') : m[1].slice(i + 1))) }; }, 'link');
rule('mark', '==', (t, s, quiet) => { const e = t.indexOf('==', 2); if (e < 3 || /^\s/.test(t.slice(2)) || t[e] === undefined) return; if (!quiet) { const at = s.pos, max = s.posMax; s.push('mark_open', 'mark', 1); s.pos = at + 2; s.posMax = at + e; s.md.inline.tokenize(s); s.push('mark_close', 'mark', -1); s.pos = at; s.posMax = max; } return { n: e + 2 }; });
rule('math', '$', (t) => { const b = /^\$\$([\s\S]+?)\$\$/.exec(t), m = b || /^\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)\$(?!\d)/.exec(t); return m && { n: m[0].length, html: `<span class="math ${b ? 'math-block' : 'math-inline'}">${esc(m[1])}</span>` }; }, 'escape');
rule('tag', '#', (t, s) => { if (s.pos && !/\s/.test(s.src[s.pos - 1])) return; const m = /^#([\p{L}\p{N}_/-]+)/u.exec(t); return m && /\D/.test(m[1]) && { n: m[0].length, html: `<a class="tag" href="#" target="_self">#${esc(m[1])}</a>` }; });
let notes = { at: [], of: {} }; const foot = (id) => { let i = notes.at.indexOf(id); if (i < 0) i = notes.at.push(id) - 1; return `<sup class="footnote-ref"><a class="footnote-link" href="#" data-foot="${i + 1}">[${i + 1}]</a></sup>`; };
rule('foot', '[^', (t) => { const m = /^\[\^([^\]\s]+)\]/.exec(t); return m && m[1] in notes.of && { n: m[0].length, html: foot(m[1]) }; }, 'link'); rule('footin', '^[', (t) => { const m = /^\^\[([^\]]+)\]/.exec(t); if (!m) return; const id = 'i' + m[1]; notes.of[id] = m[1]; return { n: m[0].length, html: foot(id) }; }, 'link');
md.renderer.rules.fence = (l, i) => { const t = l[i], lang = t.info.trim().split(/\s+/)[0]; return `<pre class="${lang ? 'language-' + esc(lang) : ''}" data-l="${t.map?.[0] ?? ''}" data-e="${t.map ? t.map[1] - 1 : ''}" data-lang="${esc(lang.toLowerCase())}"><code class="${lang ? 'language-' + esc(lang) + ' ' : ''}is-loaded">${esc(t.content)}</code></pre>`; };

// Comments go, footnotes are put aside, and a block's ^name isn't shown. Code is left alone, and every line keeps its number.
function tidy(text) {
  const of = {}; let fence = '', hush = false; const out = text.split('\n').map((x) => {
    const f = /^[\s>]*(`{3,}|~{3,})/.exec(x); if (fence) { if (f && f[1][0] === fence[0] && f[1].length >= fence.length && /^[\s>]*[`~]+\s*$/.test(x)) fence = ''; return x; } if (f && !hush) { fence = f[1]; return x; }
    if (x.includes('%%') || hush) { const p = x.split('%%'); let y = ''; p.forEach((s, i) => { if (i) hush = !hush; if (!hush) y += s; }); x = y; }
    const n = /^\[\^([^\]\s]+)\]:\s?(.*)/.exec(x); if (n) { of[n[1]] = n[2]; return ''; } return x.replace(/\s\^[A-Za-z0-9-]+$/, '');
  }); return { text: out.join('\n'), of };
}
// Properties at the top of a note, as far as Obsidian's own editor writes them: words, numbers, and lists.
function frontOf(t) {
  const out = {}; let key = ''; const val = (v) => { v = v.trim(); if (/^(['"]).*\1$/.test(v)) return v.slice(1, -1); if (v === 'true' || v === 'false') return v === 'true'; if (v !== '' && !isNaN(v)) return +v; return v; };
  for (const x of String(t).split('\n')) { const i = /^\s*-\s+(.*)/.exec(x), m = /^([^\s:#][^:]*):(?:\s+(.*)|\s*)$/.exec(x); if (i && key) { if (!Array.isArray(out[key])) out[key] = out[key] ? [out[key]] : []; out[key].push(val(i[1])); } else if (m) { key = m[1].trim(); const v = (m[2] || '').trim(); out[key] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(val).filter((y) => y !== '') : v ? val(v) : ''; } } return out;
}
const splitFront = (t) => { const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(t); return m ? { raw: m[1], front: frontOf(m[1]), body: '\n'.repeat(m[0].split('\n').length - 1) + t.slice(m[0].length) } : { raw: '', front: {}, body: t }; };

let mathWait; const needMath = () => window.katex ? Promise.resolve() : mathWait ||= new Promise((ok) => { const s = Object.assign(document.createElement('script'), { src: '/lib/katex.js', onload: ok, onerror: ok }); document.head.append(s); });
const mathOf = (t, block) => { const el = make('span', { cls: 'math ' + (block ? 'math-block' : 'math-inline') }); try { window.katex.render(t, el, { displayMode: block, output: 'mathml', throwOnError: false }); } catch { el.textContent = t; } return el; };

// From plain HTML to Obsidian's elements: callouts, check boxes, bullets, tables, pictures, and the blocks that plugins draw.
function dress(root, path, on, src) {
  root.querySelectorAll('script,iframe,object,embed,link,meta,base,form').forEach((x) => x.remove());
  root.querySelectorAll('*').forEach((x) => [...x.attributes].forEach((a) => { if (/^on/i.test(a.name)) x.removeAttribute(a.name); }));
  root.querySelectorAll('blockquote').forEach((q) => {
    const p = q.firstElementChild, first = p?.tagName === 'P' && p.firstChild, m = first?.nodeType === 3 && /^\[!([^\]|]+)(?:\|([^\]]*))?\]([+-]?)[ \t]*/.exec(first.data); if (!m) return;
    const type = m[1].trim().toLowerCase(), box = make('div', { cls: 'callout', attr: { 'data-callout': type, 'data-callout-metadata': m[2] || '', 'data-callout-fold': m[3] } }), title = box.createDiv('callout-title'), icon = title.createDiv('callout-icon'), name = title.createDiv('callout-title-inner'), body = make('div', 'callout-content');
    first.data = first.data.slice(m[0].length); while (p.firstChild && p.firstChild.nodeName !== 'BR') name.append(p.firstChild); p.firstChild?.remove(); if (!p.childNodes.length || !p.textContent.trim() && !p.querySelector('*')) p.remove(); if (!name.textContent.trim() && !name.querySelector('*')) name.textContent = type[0].toUpperCase() + type.slice(1).replace(/-/g, ' ');
    body.append(...q.childNodes); if (body.childElementCount) box.append(body); q.replaceWith(box); icon.dataset.icon = '1';
    if (m[3]) { box.classList.add('is-collapsible'); const f = title.createDiv('callout-fold'); setIcon(f, 'chevron-down'); const shut = (s) => { box.classList.toggle('is-collapsed', s); f.classList.toggle('is-collapsed', s); }; shut(m[3] === '-'); title.addEventListener('click', (e) => { if (!e.target.closest('a')) shut(!box.classList.contains('is-collapsed')); }); }
  });
  root.querySelectorAll('ul,ol').forEach((l) => { if (l.closest('[data-own]')) return; if (l.tagName === 'UL') l.classList.add('has-list-bullet'); [...l.children].forEach((li) => {
    let t = li.firstChild; while (t && (t.nodeType === 3 && !t.data.trim() || t.nodeName === 'P')) t = t.nodeName === 'P' ? t.firstChild : t.nextSibling; const m = t?.nodeType === 3 && /^\s*\[(.)\]\s/.exec(t.data);
    if (m) { t.data = t.data.slice(m[0].length); l.classList.add('contains-task-list'); li.classList.add('task-list-item'); li.dataset.task = m[1].trim(); const c = make('input', { cls: 'task-list-item-checkbox', type: 'checkbox' }); c.checked = m[1] !== ' '; if (c.checked) li.classList.add('is-checked'); c.addEventListener('click', (e) => e.preventDefault()); t.before(c); } if (l.tagName === 'UL') li.prepend(make('span', 'list-bullet')); }); });
  root.querySelectorAll('table').forEach((t) => { if (!t.parentElement?.classList.contains('table-wrapper')) { const w = make('div', 'table-wrapper'); t.replaceWith(w); w.append(t); } });
  root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => { h.dataset.heading = h.textContent; });
  root.querySelectorAll('a[href]:not(.internal-link,.tag,.footnote-link)').forEach((a) => { const u = a.getAttribute('href'); if (/^[a-z][a-z0-9+.-]*:/i.test(u)) Object.assign(a, { className: 'external-link', target: '_blank', rel: 'noopener nofollow' }); else { a.className = 'internal-link'; a.dataset.href = safe(u); a.setAttribute('href', '#'); } });
  root.querySelectorAll('img').forEach((x) => { const u = x.getAttribute('src') || ''; if (/^(data|blob):/.test(u)) return; if (/^https?:/.test(u)) return x.replaceWith(make('a', { cls: 'external-link webpic', text: `Picture from the web${x.alt ? ': ' + x.alt : ''}`, href: u, attr: { target: '_blank', rel: 'noopener nofollow' } })); x.removeAttribute('src'); const [alt, w] = x.alt.split('|'); if (w) size(x, w); x.alt = alt; picture(x, safe(u)); });
  root.querySelectorAll('.internal-embed').forEach((x) => embed(x, path, on)); const sums = [...root.querySelectorAll('.math')]; if (sums.length) needMath().then(() => { sums.forEach((x) => x.replaceWith(mathOf(x.textContent, x.classList.contains('math-block')))); tell(); });
  root.querySelectorAll('pre[data-lang]').forEach((p) => {
    const f = PROCS.get(p.dataset.lang), a = +p.dataset.l, b = +p.dataset.e; if (!f) { const c = make('button', { cls: 'copy-code-button', text: 'Copy' }); c.style.display = 'none'; p.append(c); return; }
    const el = make('div', 'block-language-' + p.dataset.lang); p.replaceWith(el); later.push(async () => { const ctx = ctxOf(path, on, src && p.dataset.l !== '' ? () => ({ text: src, lineStart: a, lineEnd: b }) : () => null); try { await f(p.querySelector('code').textContent.replace(/\n$/, ''), el, ctx); } catch (e) { console.info('A block could not be drawn', e?.message); if (!el.childNodes.length) el.append(p); } });
  });
}
let later = []; const run = async () => { const l = later; later = []; for (const f of l) await f(); }, safe = (u) => { try { return decodeURIComponent(u); } catch { return u; } };
const ctxOf = (path, on, info = () => null) => ({ docId: 'note', sourcePath: path, frontmatter: NOW.front, addChild: (c) => { (on?.addChild ? on : stage).addChild(c); }, getSectionInfo: info, el: sizer });
const size = (x, t) => { const m = /^(\d+)(?:x(\d+))?$/.exec(t.trim()); if (m) { x.width = m[1]; if (m[2]) x.height = m[2]; } };
async function picture(img, to) { const r = await ask(to, 'blob'); if (r.blob) { img.onload = tell; img.src = URL.createObjectURL(r.blob); } else img.replaceWith(make('span', { cls: 'file-embed', text: `${to} wasn't found` })); }
const PICS = /\.(png|jpe?g|gif|svg|webp|bmp|avif)$/i;
async function embed(x, path, on) {
  const src = x.getAttribute('src'), [to, ...sub] = src.split('#'); if (PICS.test(to)) { x.classList.add('media-embed', 'image-embed', 'is-loaded'); const i = x.createEl('img'), a = x.getAttribute('alt').split('|').pop(); if (/^\d+(x\d+)?$/.test(a)) size(i, a); i.alt = to; return picture(i, to); }
  if (/\.[a-z0-9]{2,5}$/i.test(to) && !/\.md$/i.test(to)) { x.className += ' file-embed'; x.textContent = ''; setIcon(x, 'file'); return x.append(to); }
  let deep = 0; for (let p = x.parentElement; p; p = p.parentElement) if (p.classList.contains('markdown-embed')) deep++; const r = to ? await ask(to, 'text') : { text: NOW.text }; if (typeof r.text !== 'string' || deep > 2) { x.className += ' file-embed mod-empty'; x.textContent = r.text === undefined ? `"${to}" isn't created yet` : to; return tell(); }
  let text = splitFront(r.text).body; const h = sub.pop(); if (h) { const l = text.split('\n'); if (h[0] === '^') { const i = l.findIndex((y) => y.trim().endsWith(h)); let a = i; while (a > 0 && l[a - 1].trim()) a--; text = i < 0 ? '' : l.slice(a, i + 1).join('\n'); } else { const n = (s) => obsidian.stripHeading(s).toLowerCase(), i = l.findIndex((y) => /^#{1,6}\s/.test(y) && n(y.replace(/^#+/, '')) === n(h)), d = i < 0 ? 0 : /^#+/.exec(l[i])[0].length; let e = i + 1; while (e < l.length && !(/^#{1,6}\s/.test(l[e]) && /^#+/.exec(l[e])[0].length <= d)) e++; text = i < 0 ? '' : l.slice(i, e).join('\n'); } }
  x.className = 'internal-embed markdown-embed inline-embed is-loaded'; x.replaceChildren(); x.createDiv({ cls: 'markdown-embed-title', text: src.replace(/#\^?/g, ' > ') }); await drawInto(text, x.createDiv('markdown-embed-content').createDiv('markdown-preview-view markdown-rendered show-indentation-guide'), to, on); tell();
}
const htmlOf = (text) => { const keep = notes, t = tidy(text); notes = { at: [], of: t.of }; const t2 = document.createElement('template'); t2.innerHTML = md.render(t.text); const at = notes.at; let i = 0; if (at.length) { const s = make('section', 'footnotes'), o = make('ol'); s.append(make('hr'), o); while (i < at.length) { const li = make('li'); li.dataset.note = i + 1; li.innerHTML = md.renderInline(notes.of[at[i++]]); o.append(li); } t2.content.append(s); } notes = keep; return t2.content; };
// For plugins and for a note inside a note.
async function drawInto(text, el, path, on) { const f = make('div'); f.append(htmlOf(text)); dress(f, path, on); for (const p of POSTS) try { await p(f, ctxOf(path, on)); } catch {} el.append(...f.childNodes); el.querySelectorAll('[data-icon]').forEach(callIcon); await run(); tell(); }
const callIcon = (x) => { delete x.dataset.icon; const n = getComputedStyle(x.closest('.callout')).getPropertyValue('--callout-icon').trim().replace(/^['"]|['"]$/g, ''); if (n.startsWith('<svg')) { const t = document.createElement('template'); t.innerHTML = n; x.append(t.content); } else setIcon(x, n || 'pencil'); };

function properties(front) {
  const keys = Object.keys(front).filter((k) => front[k] !== ''); if (!keys.length || set.app.propertiesInDocument === 'hidden' || set.app.propertiesInDocument === 'source') return null;
  const box = make('div', { cls: 'metadata-container', attr: { 'data-property-count': keys.length } }); box.createDiv('metadata-properties-heading').createDiv({ cls: 'metadata-properties-title', text: 'Properties' }); const l = box.createDiv('metadata-content').createDiv('metadata-properties');
  for (const k of keys) { const v = front[k], list = Array.isArray(v) || ['tags', 'aliases', 'cssclasses'].includes(k), type = list ? k === 'tags' ? 'tags' : 'multitext' : typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'checkbox' : /^\d{4}-\d\d-\d\d$/.test(v) ? 'date' : 'text', r = l.createDiv({ cls: 'metadata-property', attr: { 'data-property-key': k, 'data-property-type': type } }), key = r.createDiv('metadata-property-key'); setIcon(key.createSpan('metadata-property-icon'), { tags: 'tags', multitext: k === 'aliases' ? 'forward' : 'list', number: 'binary', checkbox: 'check-square', date: 'calendar', text: 'text' }[type]); key.createSpan({ cls: 'metadata-property-key-input', text: k });
    const b = r.createDiv('metadata-property-value'); if (list) [v].flat().forEach((y) => b.createDiv('multi-select-pill').createDiv({ cls: 'multi-select-pill-content', text: String(y) })); else if (type === 'checkbox') { const c = b.createEl('input', { type: 'checkbox' }); c.checked = v; c.disabled = true; } else b.append(...md.renderInline(String(v)).match(/<a class="internal/) ? [...Object.assign(document.createElement('span'), { innerHTML: md.renderInline(String(v)) }).childNodes] : [String(v)]); }
  return box;
}
let turn = 0;
async function drawNote(m) {
  const me = ++turn, { front, body } = splitFront(m.text); NOW = { path: m.path, name: m.name, text: m.text, front }; stage?.unload(); stage = new Component(); stage.load(); later = []; laid = true;
  const f = make('div'); f.append(htmlOf(body)); dress(f, m.path, stage, m.text); const next = make('div', 'markdown-preview-sizer markdown-preview-section'), head = make('div', 'mod-header mod-ui'); next.append(make('div', 'markdown-preview-pusher'), head);
  if (set.app.showInlineTitle !== false) head.createDiv({ cls: 'inline-title', text: m.name }); const p = properties(front); if (p) head.append(p);
  const css = [front.cssclasses, front.cssclass].flat().filter(Boolean).flatMap((x) => String(x).split(/[\s,]+/)); view.className = ['markdown-preview-view markdown-rendered node-insert-event allow-fold-headings allow-fold-lists', set.app.readableLineLength !== false && 'is-readable-line-width', set.app.showIndentGuide !== false && 'show-indentation-guide', 'show-properties', ...css].filter(Boolean).join(' ');
  const parts = []; for (const x of [...f.childNodes]) { if (x.nodeType === 3 && !x.data.trim()) continue; const d = make('div', 'el-' + (x.classList?.contains('callout') ? 'div' : x.nodeName.toLowerCase().replace('#text', 'p'))); d.append(x); next.append(d); parts.push(d); }
  view.replaceChildren(next); view.scrollTop = 0; sizer = next; next.querySelectorAll('[data-icon]').forEach(callIcon); for (const d of parts) for (const g of POSTS) { if (me !== turn) return; try { await g(d, ctxOf(m.path, stage)); } catch {} }
  await run(); if (me !== turn) return; if (READY.length) { app.workspace.layoutReady = true; READY.splice(0).forEach((g) => { try { g(); } catch (e) { console.info('Plugin start', e?.message); } }); } say({ k: 'drawn', path: m.path }); tell();
}
let toldH = 0; function tell() { if (!view || !document.body.classList.contains('tall')) return; const h = Math.ceil(view.getBoundingClientRect().height); if (h !== toldH) say({ k: 'tall', h: toldH = h }); }

// The choices made in the Style Settings plugin: a theme describes them in a comment, and the plugin's own file says what was picked.
function styleSettings(css, picked) {
  const cls = [], vars = [], dark = document.body.classList.contains('theme-dark'); for (const c of css) for (const m of c.matchAll(/\/\*\s*@settings\s*\r?\n([\s\S]*?)\*\//g)) {
    const lines = m[1].split(/\r?\n/), top = (/^id:\s*(.+)$/m.exec(m[1]) || [])[1]?.trim(), items = []; let it = null; for (const x of lines) { const a = /^(\s*)-\s*$/.exec(x) || /^(\s*)-\s+(id|type|title):\s*(.*)$/.exec(x), b = /^(\s+)([\w-]+):\s*(.*)$/.exec(x); if (a && (!it || a[1].length <= it.in)) { items.push(it = { in: a[1].length }); if (a[2]) it[a[2]] = a[3]; } else if (b && it && b[1].length <= it.in + 4 && !(b[2] in it)) it[b[2]] = b[3]; }
    const clean = (v) => String(v ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim(), key = clean(top);
    for (const s of items) { const id = clean(s.id), type = clean(s.type), v = picked[`${key}@@${id}`]; if (type === 'class-toggle') { if (v ?? clean(s.default) === 'true') cls.push(id); } else if (type === 'class-select') { const w = v ?? clean(s.default); if (w && w !== 'none') cls.push(w); } else if (/^variable-(text|number|number-slider|select)$/.test(type)) { if (v !== undefined) vars.push([id, v + clean(s.format)]); } else if (/^variable-(color|themed-color)$/.test(type)) { const w = type === 'variable-color' ? v : picked[`${key}@@${id}@@${dark ? 'dark' : 'light'}`]; if (w) vars.push(...colorVars(id, String(w), clean(s.format))); } }
  } return { cls: cls.flatMap((x) => String(x).split(/\s+/)).filter(Boolean), vars };
}
function colorVars(id, v, format) {
  const c = document.createElement('canvas').getContext('2d'); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data, [h, s, l] = hsl(r, g, b);
  return { 'hsl-values': [[id, `${h},${s}%,${l}%`]], 'rgb-values': [[id, `${r},${g},${b}`]], 'hsl-split': [[id + '-h', h], [id + '-s', s + '%'], [id + '-l', l + '%']], 'hsl-split-decimal': [[id + '-h', h], [id + '-s', s / 100], [id + '-l', l / 100]], 'rgb-split': [[id + '-r', r], [id + '-g', g], [id + '-b', b]] }[format] || [[id, v]];
}
function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; let h = 0; if (d) h = x === r ? ((g - b) / d) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.round((h * 60 + 360) % 360), Math.round(d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0), Math.round(l * 100)]; }
function paint(dark) {
  const b = document.body, k = set.look; b.className = `${dark ? 'theme-dark' : 'theme-light'} show-inline-title is-frameless obsidian-app${set.tall ? ' tall' : ''}`; b.removeAttribute('style'); const v = (n, x) => b.style.setProperty(n, x); v('--font-text-size', (k.baseFontSize || 16) + 'px');
  const font = (n, f) => { if (f) v(n, f.split(',').map((x) => `'${x.trim().replace(/['"]/g, '')}'`).join(',')); }; font('--font-text-override', k.textFontFamily); font('--font-interface-override', k.interfaceFontFamily); font('--font-monospace-override', k.monospaceFontFamily);
  if (/^#[0-9a-f]{6}$/i.test(k.accentColor || '')) { const n = parseInt(k.accentColor.slice(1), 16), [h, s, l] = hsl(n >> 16, n >> 8 & 255, n & 255); v('--accent-h', h); v('--accent-s', s + '%'); v('--accent-l', l + '%'); }
  if (set.picked) { const s = styleSettings([set.theme, ...set.snippets, ...set.styles], set.picked); b.classList.add(...s.cls); s.vars.forEach(([n, x]) => v('--' + n, x)); }
}
async function start(m) {
  set = m; [...m.styles, m.theme, ...m.snippets].forEach((c) => { if (c) document.head.append(Object.assign(document.createElement('style'), { textContent: c })); }); paint(m.dark);
  const at = ['app-container', 'horizontal-main-container', 'workspace', 'workspace-split mod-vertical mod-root', 'workspace-tabs mod-active', 'workspace-tab-container', 'workspace-leaf mod-active', 'workspace-leaf-content', 'view-content', 'markdown-reading-view'].reduce((p, c) => { const d = p === document.body ? make('div', c) : p.createDiv(c); if (p === document.body) p.append(d); if (c === 'workspace-leaf-content') d.dataset.type = 'markdown'; return d; }, document.body); view = at.createDiv('markdown-preview-view markdown-rendered');
  const bad = []; for (const p of m.plugins) { const w = await startPlugin(p); if (w) bad.push(p.name); } await document.fonts?.ready; new ResizeObserver(tell).observe(view); say({ k: 'set', bad });
}
document.addEventListener('click', (e) => { const a = e.target.closest?.('a'); if (!a) return; if (a.dataset.foot) { e.preventDefault(); return view.querySelector(`[data-note="${a.dataset.foot}"]`)?.scrollIntoView({ block: 'center' }); } if (a.classList.contains('internal-link')) { e.preventDefault(); const to = a.dataset.href || ''; if (to[0] === '#') { const n = obsidian.stripHeading(to.slice(1).split('#').pop()).toLowerCase(); return [...view.querySelectorAll('[data-heading]')].find((h) => obsidian.stripHeading(h.dataset.heading).toLowerCase() === n)?.scrollIntoView(); } say({ k: 'open', to, from: NOW.path }); } else if (a.getAttribute('href') === '#' || !a.href) e.preventDefault(); });
addEventListener('message', (e) => { if (e.source !== parent) return; const m = e.data || {}; if (m.k === 'look') start(m); else if (m.k === 'note') drawNote(m); else if (m.k === 'dark') paint(m.dark); else if (m.k === 'size') { set.tall = m.tall; document.body.classList.toggle('tall', m.tall); toldH = 0; tell(); } });
say({ k: 'hi' });
