// Text on cards: **bold**, *italic*, ==highlight==, "- " bullets and "1. " steps. It is always built as text, never as HTML.
// With gap, each highlight is drawn by gap(number, words) instead, which is how the blanks work.
function inline(s, at) {
  return String(s).split(C.TOKEN).map((x) => {
    if (C.TOKEN.test(x) && x.length > 2) { if (x.startsWith('==')) { const w = x.slice(2, -2); return at.gap ? at.gap(at.n++, w) : html`<mark>${inline(w, at)}</mark>`; } if (x.startsWith('**')) return html`<b>${inline(x.slice(2, -2), at)}</b>`; return html`<i>${inline(x.slice(1, -1), at)}</i>`; } return x;
  });
}
function Rich({ s, gap }) {
  const at = { n: 0, gap }, out = []; for (const x of C.lines(s)) { const last = out.at(-1); if (x.k !== 'p' && last?.k === x.k) last.l.push(x.t); else out.push({ k: x.k, l: [x.t] }); }
  return html`<div class="rich">${out.map((x) => x.k === 'p' ? html`<p>${inline(x.l[0], at)}</p>` : x.k === 'ul' ? html`<ul>${x.l.map((t) => html`<li>${inline(t, at)}</li>`)}</ul>` : html`<ol>${x.l.map((t) => html`<li>${inline(t, at)}</li>`)}</ol>`)}</div>`;
}
// Choices are plain, so a highlight never gives the answer away.
const Line = ({ s }) => C.plain(s);
// The side you are asked with, and the side you answer.
const askOf = (c) => c.q ? c.m : c.t, tellOf = (c) => c.q ? c.t : c.m;
const Card = ({ c, side }) => html`<div class="kq"><${Rich} s=${askOf(c)}/></div><hr/><div data-card=${side && c.id} data-side=${c.q ? 't' : 'm'}><${Rich} s=${tellOf(c)}/></div>`;

// The formatting buttons work on the text box you were last in.
let area = null; addEventListener('focusin', (e) => { if (e.target.matches?.('textarea[data-rich]')) area = e.target; });
function format(kind) {
  const el = area?.isConnected ? area : document.querySelector('dialog textarea[data-rich], textarea[data-rich]'); if (!el) return; const v = el.value; let a = el.selectionStart, b = el.selectionEnd, out;
  if (kind === '- ' || kind === '1. ') {
    const from = v.lastIndexOf('\n', a - 1) + 1, to = v.indexOf('\n', b) < 0 ? v.length : v.indexOf('\n', b), l = v.slice(from, to).split('\n'), re = /^\s*(?:[-•*]|\d{1,2}[.)])\s+/, off = l.every((x) => (kind === '- ' ? /^\s*[-•*]\s/ : /^\s*\d{1,2}[.)]\s/).test(x)), mid = l.map((x, i) => off ? x.replace(re, '') : (kind === '- ' ? kind : `${i + 1}. `) + x.replace(re, '')).join('\n');
    out = v.slice(0, from) + mid + v.slice(to); a = b = from + mid.length;
  } else {
    const word = (x) => x && !/\s/.test(x); if (a === b) { while (a > 0 && word(v[a - 1])) a--; while (b < v.length && word(v[b])) b++; } while (a < b && /\s/.test(v[a])) a++; while (b > a && /\s/.test(v[b - 1])) b--;
    const n = kind.length, on = v.slice(a - n, a) === kind && v.slice(b, b + n) === kind; if (a === b || v.slice(a, b).includes('\n')) return toast(a === b ? 'Select some words first' : 'Select words on one line');
    out = on ? v.slice(0, a - n) + v.slice(a, b) + v.slice(b + n) : v.slice(0, a) + kind + v.slice(a, b) + kind + v.slice(b); a += on ? -n : n; b += on ? -n : n;
  }
  el.value = out; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); requestAnimationFrame(() => el.setSelectionRange(a, b));
}
const Marks = () => html`<div class="marks" role="group" aria-label="Formatting">${[['==', 'Highlight a key term', html`<mark>Highlight</mark>`], ['**', 'Bold', html`<b>B</b>`], ['*', 'Italic', html`<i>I</i>`], ['- ', 'Bullets', '• List'], ['1. ', 'Numbered steps', '1. Steps']].map(([k, n, t]) => html`<button type="button" key=${k} aria-label=${n} onPointerDown=${(e) => e.preventDefault()} onClick=${() => format(k)}>${t}</button>`)}</div>`;

// In a module, selecting words on a card's answer offers to highlight them.
function Highlighter() {
  const [sel, setSel] = useState(null), late = useRef();
  useEffect(() => { const look = () => {
    clearTimeout(late.current); const s = getSelection(), of = (n) => (n?.nodeType === 1 ? n : n?.parentElement)?.closest('[data-card][data-side]'), el = !s.isCollapsed && of(s.anchorNode), text = s.toString().trim();
    if (!el || el !== of(s.focusNode) || !text || text.length > 80 || text.includes('\n')) { late.current = setTimeout(() => setSel(null), 250); return; }
    const r = s.getRangeAt(0), pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset); setSel({ id: el.dataset.card, side: el.dataset.side, text, nth: pre.toString().split(text).length - 1 });
  }; document.addEventListener('selectionchange', look); return () => { document.removeEventListener('selectionchange', look); clearTimeout(late.current); }; }, []);
  const c = sel && cardOf(sel.id), next = c && C.mark(c[sel.side], sel.text, sel.nth); if (!c) return null;
  return html`<button class="hl" data-snd="star" onPointerDown=${(e) => e.preventDefault()} onClick=${() => { if (!next) return toast('Select words with the same formatting'); Store.put('cometDecks', c.mod, { cards: { [c.id]: { [sel.side]: next } } }); getSelection().removeAllRanges(); setSel(null); }}><${Icon} n="pencil" s="18"/>${next && next.length < c[sel.side].length ? 'Remove highlight' : 'Highlight'}</button>`;
}
