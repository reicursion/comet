// The arithmetic, with nothing from the screens in it: days, memory, choosing cards, checking answers. Tested by tests/logic.test.js.
const C = (() => {
  const DAY = 864e5, EXP = { right: 10, try: 5, level: 500 }, ROUND = 10, SOON = 14;

  // Days follow the same time zone and start hour as Orbit.
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const between = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  let zone = '', parts;
  function setZone(z) {
    if (z === zone) return;
    try { parts = new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }); zone = z; } catch { /* keep the last good one */ }
  }
  setZone('Asia/Manila');
  function appDay(ts, hour) {
    const p = {}; parts.formatToParts(ts).forEach((x) => { p[x.type] = x.value; });
    const d = `${p.year}-${p.month}-${p.day}`; return +p.hour < hour ? addDays(d, -1) : d;
  }
  const say = (s, o) => parse(s).toLocaleDateString('en-US', o);

  // Memory. FSRS works out how long each card lasts: s stability, d difficulty, l last answered, r answers, x misses, due the next time.
  const F = FsrsKit.fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9, maximum_interval: 365 });
  const F_EXAM = FsrsKit.fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.94, maximum_interval: 365 });
  const DECAY = F.parameters.w[20], FACTOR = Math.pow(0.9, -1 / DECAY) - 1;
  const recall = (c, at) => c.r ? Math.pow(1 + FACTOR * Math.max(0, at - c.l) / DAY / c.s, -DECAY) : 0;
  // grade: 1 again, 2 almost, 3 got it. busy(n) says how many cards already wait n days from now, so a full day can hand some to its neighbours.
  // How many first answers were wrong. Cards from before this was counted show it in how their memory went: it drops after a miss, and starts under a day.
  const missed = (c) => c.b ?? Math.max(c.x || 0, times(c).filter((v, i, l) => i ? v.s < l[i - 1].s : v.s < 0.9).length);
  const LEECH = 4, leech = (c) => missed(c) >= LEECH;
  // Tracks which wrong terms a card is confused with (top 3 kept).
  function confused(c, picked) {
    const k = plain(picked || '').trim().slice(0, 80); if (!k || norm(k) === norm(c.t)) return c.mix || null;
    const m = { ...(c.mix || {}) }; m[k] = (m[k] || 0) + 1;
    return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 3));
  }
  const topMix = (c) => { const e = Object.entries(c?.mix || {}).sort((a, b) => b[1] - a[1])[0]; return e ? { t: e[0], n: e[1] } : null; };
  function review(c, grade, at, busy, high = false) {
    const had = c.r ? { due: new Date(c.due), stability: c.s, difficulty: c.d, scheduled_days: Math.round((c.due - c.l) / DAY), reps: c.r, lapses: c.x || 0, learning_steps: 0, state: 2, last_review: new Date(c.l) } : FsrsKit.createEmptyCard(new Date(at));
    const n = (high ? F_EXAM : F).next(had, new Date(at), grade).card; let days = Math.max(1, n.scheduled_days);
    if (busy && days >= 3) {
      const room = Math.min(3, Math.max(1, Math.round(days * 0.1))); let best = days;
      for (let k = 1; k <= room; k++) for (const t of [days - k, days + k]) if (busy(t) < busy(best) - 1) best = t;
      days = best;
    }
    const s = Math.round(n.stability * 1e4) / 1e4;
    return { s, d: Math.round(n.difficulty * 1e4) / 1e4, l: at, due: at + days * DAY, r: n.reps, x: n.lapses, b: missed(c) + (grade === 1 ? 1 : 0), h: [...(c.h || (c.r ? [c.l, c.s] : [])), at, s].slice(-2 * KEPT) };
  }
  // How a card's memory went: h is a flat list, when it was answered and how long it lasts from then, over and over. Older cards only know their last answer.
  const KEPT = 12, times = (c) => { const h = c.h || (c.r ? [c.l, c.s] : []), out = []; for (let i = 0; i < h.length; i += 2) out.push({ l: h[i], s: h[i + 1] }); return out; };
  // The average over these cards: what the reviews did, against answering each card once and never again.
  function past(cards, now, { back = 30, on = 7, steps = 180 } = {}) {
    const l = cards.filter((c) => c.r).map(times); if (!l.length) return null;
    const all = l.flat().map((x) => x.l), from = Math.max(now - back * DAY, Math.min(...all) - 1), to = now + Math.max(on * DAY, (now - from) * 0.25);
    const mean = (t, first) => { let n = 0, sum = 0; for (const h of l) { let at = null; for (const x of h) { if (x.l > t) break; at = x; if (first) break; } if (at) { n++; sum += recall({ r: 1, ...at }, t); } } return n ? sum / n : 1; };
    const seen = [...new Set(all.filter((x) => x > from).sort((a, b) => a - b).map((x) => Math.floor(x / DAY * 4)))].map((k) => Math.max(...all.filter((x) => Math.floor(x / DAY * 4) === k)));
    const ts = [...Array.from({ length: steps + 1 }, (_, i) => from + (to - from) * i / steps), ...seen.flatMap((t) => [t - 1, t]), now].filter((t) => t >= from).sort((a, b) => a - b), line = (first) => ts.map((t) => ({ t, r: mean(t, first) }));
    return { from, to, now: mean(now), without: mean(now, true), real: line(false), not: Array.from({ length: 41 }, (_, i) => from + (to - from) * i / 40).map((t) => ({ t, r: mean(t, true) })), marks: seen.map((t) => ({ t, r: mean(t) })) };
  }
  // "4. Mood disorders" is number 4 and a name. Without a number in front, it is all name.
  const numbered = (s) => { const m = /^\s*(?:(?:module|chapter|ch|unit|lesson)\.?\s*)?(\d{1,3})(?:\s*[.:)](?!\d)\s*|\s+[-–—]\s+)(\S.*)$/i.exec(s || ''); return m ? { no: m[1], n: m[2].trim() } : { no: '', n: (s || '').trim() }; };

  // The ten most useful cards: due ones closest to being forgotten, some new ones, and more from an exam that is near.
  function pick(cards, at, { isDue, near = () => null, size = ROUND, random = Math.random }) {
    const lift = (c) => { const n = near(c); return n === null || n > SOON ? 0 : 0.6 * (1 - n / (SOON + 1)); };
    const scored = cards.map((c) => ({ c, fresh: !c.r, p: (!c.r ? 1.5 : isDue(c) ? 2 + 1 - recall(c, at) : 1 - recall(c, at)) + lift(c) + random() * 0.01 })).sort((a, b) => b.p - a.p);
    const out = [], later = [], rest = []; let fresh = 0;
    for (const x of scored) { if (out.length === size) break; if (!x.fresh && !isDue(x.c)) rest.push(x); else if (x.fresh && fresh >= size / 2) later.push(x); else { out.push(x); if (x.fresh) fresh++; } }
    while (out.length < size && later.length) out.push(later.shift()); // nothing else is ready, so more new ones
    while (out.length < size && rest.length) out.push(rest.shift()); // cards that aren't due yet only fill a round when there is nothing new left either
    return shuffle(out.map((x) => x.c), random);
  }
  function shuffle(list, random = Math.random) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // About how many cards each day would bring if every day is done. More than a full day's worth moves on to the next one.
  function ahead(cards, at, { days = 28, dayOf, fresh = 10, full = 40 }) {
    const today = dayOf(at), wait = Array.from({ length: days }, () => []), out = [];
    const news = cards.filter((c) => !c.r);
    cards.forEach((c) => { if (!c.r) return; const n = Math.max(0, between(today, dayOf(c.due))); if (n < days) wait[n].push(c); });
    for (let n = 0; n < days; n++) {
      const list = wait[n].sort((a, b) => a.due - b.due); while (news.length && list.length < full && list.fresh !== fresh) { list.push(news.shift()); list.fresh = (list.fresh || 0) + 1; }
      if (list.length > full && n + 1 < days) wait[n + 1].push(...list.splice(full));
      const now = at + n * DAY, by = {}; list.forEach((c) => { by[c.sub] = (by[c.sub] || 0) + 1; });
      out.push({ d: addDays(today, n), n: list.length, by });
      const busy = (k) => wait[n + k]?.length ?? 0;
      list.forEach((c) => { const next = { ...c, ...review(c, 3, now, busy) }, k = n + Math.round((next.due - now) / DAY); if (k < days) wait[k].push(next); });
    }
    return out;
  }

  // How much of the studied cards you'd likely remember, from now until some days ahead, with and without reviews.
  function curve(cards, at, days) {
    const known = cards.filter((c) => c.r); if (!known.length) return null;
    const mean = (l, t) => l.reduce((n, c) => n + recall(c, t), 0) / l.length, without = [], withit = [], sim = known.map((c) => ({ ...c }));
    for (let n = 0; n <= days; n++) {
      const t = at + n * DAY; without.push(mean(known, t));
      if (n) sim.forEach((c) => { if (c.due <= t) Object.assign(c, review(c, 3, t)); });
      withit.push(n ? mean(sim, t) : without[0]);
    }
    return { now: without[0], without, with: withit, known: known.length, fresh: cards.length - known.length };
  }

  // Formatting marks on a card's text (drawn by rich.js). plain() is the text without them.
  const TOKEN = /(==[^=\n]+==|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*)/, LINE = /^\s*(?:([-•*])|(\d{1,2})[.)])\s+(.*)$/;
  const lines = (s) => String(s ?? '').split(/\n/).filter((x) => x.trim()).map((x) => { const m = LINE.exec(x); return m ? { k: m[1] ? 'ul' : 'ol', t: m[3].trim() } : { k: 'p', t: x.trim() }; });
  const bare = (s) => { let t = String(s ?? ''), was; do { was = t; t = t.replace(/==([^=\n]+)==/g, '$1').replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/\*([^*\s][^*\n]*)\*/g, '$1'); } while (t !== was); return t; };
  const plain = (s) => lines(s).map((x) => bare(x.t)).join('; '), items = (s) => { const l = lines(s).filter((x) => x.k !== 'p').map((x) => x.t); return l.length > 1 ? l : []; };
  // Puts a highlight on the nth place these words appear, or takes off the one they are in.
  function mark(raw, words, nth = 0) {
    let at = -1; for (let i = 0; i <= nth; i++) { at = raw.indexOf(words, at + 1); if (at < 0) return null; }
    if ((raw.slice(0, at).split('==').length - 1) % 2) { const a = raw.lastIndexOf('==', at - 1), b = raw.indexOf('==', at); return raw.slice(0, a) + raw.slice(a + 2, b) + raw.slice(b + 2); }
    return raw.slice(0, at) + '==' + words + '==' + raw.slice(at + words.length);
  }

  // Typed answers. Capitals, accents, punctuation and small typos don't count. A different real term does, and so do pairs like hyper and hypo.
  const norm = (s) => String(s).normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^(?:the|an?) (?=.)/, '');
  function answers(t) {
    t = plain(t); const out = new Set([norm(t)]), bare = String(t).replace(/\([^)]*\)/g, ' ');
    out.add(norm(bare)); for (const m of String(t).matchAll(/\(([^)]{2,})\)/g)) out.add(norm(m[1]));
    if (/ \/ | or |;/i.test(bare)) bare.split(/ \/ | or |;/i).forEach((x) => out.add(norm(x)));
    out.delete(''); return [...out];
  }
  function apart(a, b) { // how many letters to add, drop, change or swap
    const m = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1);
    }
    return m[a.length][b.length];
  }
  const TWINS = [['hyper', 'hypo'], ['inter', 'intra'], ['ante', 'anti'], ['macro', 'micro'], ['ab', 'ad'], ['endo', 'ecto'], ['endo', 'exo'], ['pre', 'pro'], ['pre', 'post'], ['af', 'ef'], ['in', 'ex'], ['a', 'hypo'], ['homo', 'hetero'], ['uni', 'bi'], ['mono', 'poly'], ['super', 'supra'], ['sub', 'supra']];
  const twin = (a, b) => TWINS.some(([x, y]) => (a.startsWith(x) && b.startsWith(y)) || (a.startsWith(y) && b.startsWith(x)));
  function near(a, b) {
    const x = a.split(' '), y = b.split(' ');
    if (x.length === y.length && x.some((w, i) => w !== y[i] && (twin(w, y[i]) || (/\d/.test(w + y[i]))))) return false;
    const long = b.replace(/ /g, '').length; return apart(a, b) <= (long < 5 ? 0 : long < 12 ? 1 : 2);
  }
  function judge(typed, t, others = []) {
    const me = norm(typed); if (!me) return false; const good = answers(t); if (good.includes(me)) return true;
    if (others.some((o) => answers(o).includes(me))) return false; // it is another card's answer
    return good.some((g) => near(me, g));
  }

  // The sentence with its term taken out, for fill in the blank.
  function blank(c) {
    if (!c.cz || !c.t) return null; const t = plain(c.t), cz = plain(c.cz), at = cz.toLowerCase().indexOf(t.toLowerCase());
    return at < 0 ? null : [cz.slice(0, at), cz.slice(at + t.length)];
  }
  const short = (s) => { const t = plain(s); return t.length <= 40 && t.split(/\s+/).length <= 5; }, typable = (c) => !items(c.t).length && short(c.t);
  // What to type in the blanks: the highlighted words on the answer side, or the term in its sentence. At most four at a time.
  function gaps(c, random = Math.random) {
    const side = c.q ? 't' : 'm', l = [...String(c[side]).matchAll(/==([^=\n]+)==/g)].map((m, n) => ({ n, w: bare(m[1]) })).filter((x) => short(x.w) && norm(x.w));
    if (l.length) return { side, asks: (l.length > 4 ? shuffle(l, random).slice(0, 4) : l).sort((a, b) => a.n - b.n) }; return blank(c) && typable(c) ? { side: 'cz', asks: [{ n: 0, w: plain(c.t) }] } : null;
  }
  // Other answers from nearby cards, never one that means the same.
  function wrongs(c, pool, n, random) {
    const seen = new Set(answers(c.t)), out = []; pool = pool.filter((x) => !items(x.t).length && plain(x.t).length <= LONG);
    const add = (w) => { const k = norm(w); if (k && !seen.has(k) && out.length < n) { seen.add(k); out.push(w); } };
    Object.entries(c.mix || {}).sort((a, b) => b[1] - a[1]).forEach(([w]) => add(w));
    (c.w || []).forEach(add); const take = (l) => shuffle(l, random).forEach((x) => add(x.t));
    take(pool.filter((x) => x.mod === c.mod && !x.q === !c.q)); take(pool.filter((x) => !x.q === !c.q)); take(pool); return out;
  }
  // What a mode needs from a card. If a card can't do it, it becomes a flashcard or a typed question instead.
  function can(mode, c, pool) {
    if (mode === 'quiz' || mode === 'tf') { const n = mode === 'quiz' ? 2 : 1; return !items(c.t).length && plain(c.t).length <= LONG && wrongs(c, pool, n, () => 0).length >= n; }
    if (mode === 'pick') return !!c.q && items(c.t).length > 1 && strays(c, pool, 1, () => 0).length > 0; if (mode === 'fill') return !!gaps(c, () => 0); if (mode === 'ident') return typable(c);
    if (mode === 'match') return !items(c.t).length && !items(c.m).length && plain(c.t).length <= 60 && plain(c.m).length <= 160; return true;
  }
  const LONG = 160; // letters an answer can have and still be a choice
  // Wrong choices for a list: the ones written for it, then things from other lists, then short answers.
  function strays(c, pool, n, random) {
    const seen = new Set(items(c.t).map(norm)), out = [], take = (l) => l.forEach((x) => { const k = norm(x); if (k && out.length < n && !seen.has(k)) { seen.add(k); out.push(x); } }), near = [...pool].sort((a, b) => (b.mod === c.mod) - (a.mod === c.mod));
    take(c.w || []); take(near.filter((x) => x.id !== c.id && x.q).flatMap((x) => shuffle(items(x.t), random))); take(shuffle(near.filter((x) => x.mod === c.mod && typable(x)), random).map((x) => x.t)); return out;
  }
  // Mixed rounds start by recognizing. Once a card holds, the answer is typed.
  function mixed(c, pool, random = Math.random) {
    const early = !c.r || c.s < 4, order = c.q && items(c.t).length ? early ? ['pick', 'cards'] : shuffle(['pick', 'fill', 'cards'], random) : !typable(c) ? early ? shuffle(['quiz', 'tf'], random).concat('cards') : shuffle(['quiz', 'fill', 'cards'], random) : early ? shuffle(['quiz', 'tf'], random).concat('cards') : c.s < 12 ? shuffle(['quiz', 'cards', 'fill'], random) : typable(c) ? shuffle(['fill', 'ident'], random).concat('ident') : ['cards'];
    return order.find((m) => can(m, c, pool)) || 'cards';
  }
  function question(c, mode, pool, random = Math.random) {
    let m = mode === 'mixed' ? mixed(c, pool, random) : mode; if (!can(m, c, pool)) m = m === 'fill' && typable(c) ? 'ident' : 'cards';
    if (m === 'quiz') return { mode: m, opts: shuffle([c.t, ...wrongs(c, pool, 3, random)], random) };
    if (m === 'tf') { const yes = random() < 0.5; return { mode: m, yes, claim: yes ? c.t : wrongs(c, pool, 1, random)[0] }; }
    if (m === 'pick') { const l = items(c.t); return { mode: m, opts: shuffle([...l, ...strays(c, pool, Math.max(2, Math.min(4, l.length)), random)], random), of: l.length, got: [], bad: [] }; }
    if (m === 'fill') return { mode: m, ...gaps(c, random), k: 0, hits: [] };
    return { mode: m };
  }

  // Subjects, put together the way Orbit does it (tasks.js there): your own, with the ones from Notion laid over them.
  function termKey(text) {
    const s = String(text || '').toLowerCase(), y = s.match(/\by(?:ear)?\s*-?\s*(\d)/) || s.match(/(\d)\s*(?:st|nd|rd|th)?\s*(?:year|yr)/); if (!y) return null;
    const rest = s.replace(y[0], ' '), k = /mid|summer/.test(rest) ? 3 : /2nd|second|\b2\b/.test(rest) ? 2 : /1st|first|\b1\b/.test(rest) ? 1 : 0; return k ? `${y[1]}-${k}` : null;
  }
  const termSort = (a, b) => (termKey(a) || '9' + a) < (termKey(b) || '9' + b) ? -1 : 1;
  function mergeSubjects(mine, notion, term) {
    const taken = new Set(), out = mine.map((x) => {
      const same = (y) => !taken.has(y.id) && !mine.some((z) => z !== x && (z.nid === y.id || z.id === 'n-' + y.id)) && y.n.trim().toLowerCase() === x.n.trim().toLowerCase();
      const s = notion.find((y) => y.id === x.nid || 'n-' + y.id === x.id) || (x.nid ? null : notion.filter(same).sort((a, b) => (b.term === term) - (a.term === term) || -termSort(a.term, b.term))[0]);
      if (!s) return x; taken.add(s.id); return { ...x, n: s.n, code: s.code, term: s.term, c: x.c || s.c, nid: s.id };
    });
    return [...out, ...notion.filter((y) => !taken.has(y.id)).map((y) => ({ id: 'n-' + y.id, n: y.n, code: y.code, term: y.term, c: y.c, nid: y.id, fresh: true, t: 0 }))];
  }
  // The terms to choose from, newest first. The same term written in two ways is listed once, the way the current one is written.
  function terms(list, now) {
    const out = now && now !== 'All' ? [now] : [];
    list.forEach((x) => { if (x.term && !x.off && !out.some((t) => inTerm(x.term, t))) out.push(x.term); });
    return out.sort(termSort).reverse();
  }
  const inTerm = (t, now) => now === 'All' || !t || t === now || (termKey(t) !== null && termKey(t) === termKey(now));

  // Study time for Orbit: one entry per subject, one after the other from when the round began, so they never overlap.
  function sittings(log, start) {
    const by = new Map(); log.forEach((x) => by.set(x.sub, (by.get(x.sub) || 0) + x.ms)); let s = start;
    return [...by].map(([sub, ms]) => { const x = { sub, s, e: s + Math.round(ms) }; s = x.e; return x; }).filter((x) => x.e - x.s >= 5000);
  }
  // When cards like these would come back, in days from now, if each review goes well.
  function comeback(cards, now, dayOf, n = 4) {
    const l = cards.filter((c) => c.r).sort((a, b) => a.s - b.s); if (!l.length) return null; const c = { ...l[l.length >> 1] }, out = [];
    for (let i = 0; i < n; i++) { out.push(Math.max(1, between(dayOf(now), dayOf(c.due)))); Object.assign(c, review(c, 3, c.due)); } return out;
  }
  // Topics from Gemini as [[name, cards], ...]. A card named twice stays in its first topic, and one that was left out goes in the last.
  function sorted(topics, l) {
    if (!Array.isArray(topics)) return null; const left = new Set(l), by = new Map();
    topics.forEach((t) => { const n = plain(String(t?.name || '')).slice(0, 60).trim(); (Array.isArray(t?.cards) ? t.cards : []).forEach((i) => { const c = l[i - 1]; if (n && left.delete(c)) by.set(n, [...(by.get(n) || []), c]); }); });
    if (!by.size || left.size > l.length / 2) return null; if (left.size) by.set('More', [...(by.get('More') || []), ...left]); return [...by];
  }
  // Practice questions from Gemini, checked. The choices are mixed here, so the right one has no favorite letter.
  function questions(list, random = Math.random) {
    const one = (s, n) => typeof s === 'string' ? plain(s.replace(/\s+/g, ' ')).trim().slice(0, n) : '', seen = new Set();
    return list.flatMap((x) => {
      const q = one(x?.question, 1200), right = one(x?.right, 300), y = one(x?.why, 600), p = one(x?.topic, 60); if (!q || !right || seen.has(norm(q))) return []; const more = { ...(y ? { y } : {}), ...(p ? { p } : {}) };
      if (x.kind === 'identification') { if (right.length > 60) return []; seen.add(norm(q)); return [{ k: 'id', q, a: right, ...more }]; }
      const has = new Set([norm(right)]), wrong = (Array.isArray(x.wrong) ? x.wrong : []).map((s) => one(s, 300)).filter((s) => norm(s) && !has.has(norm(s)) && has.add(norm(s))).slice(0, 3); if (wrong.length < 2) return [];
      seen.add(norm(q)); const o = shuffle([right, ...wrong], random); return [{ k: x.kind === 'concept' ? 'concept' : 'case', q, o, a: o.indexOf(right), ...more }];
    });
  }
  const likely = (list) => { const seen = new Set(); return list.filter((x) => typeof x?.topic === 'string' && x.chance > 0 && !x.question && norm(x.topic) && !seen.has(norm(x.topic)) && seen.add(norm(x.topic))).slice(0, 8).map((x) => ({ n: plain(x.topic).slice(0, 60), s: Math.max(1, Math.min(3, Math.round(x.chance))), w: plain(String(x.reason || '')).slice(0, 160) })).sort((a, b) => b.s - a.s); };
  const graded = (q, a) => a === undefined || a === '' ? false : q.o ? a === q.a : judge(a, q.a);
  // The last three tests, the newest counting most.
  // A real score against the estimate from the practice tests before it. off is how many points the estimates miss by on average, above zero when the real scores are higher.
  const percent = (x) => Math.round(x.s / x.of * 100), offBy = (reals) => { const l = reals.filter((x) => x.est !== undefined && x.est !== null); return l.length ? Math.round(l.reduce((n, x) => n + percent(x) - x.est, 0) / l.length) : null; };
  const estimate = (l) => { const x = l.slice(-3).map((p, i, all) => [p.ok / p.qs.length, i + 1 + (3 - all.length)]); return Math.round(x.reduce((n, [v, w]) => n + v * w, 0) / x.reduce((n, y) => n + y[1], 0) * 100); };
  // The plan for every exam at once, the nearest first: [{ id, topics, days, done }] gives a Map of id to one entry per day.
  // For each, every new card comes first, in the order of the modules, at least a set a day. Then a few days of only review, with a predicted exam as the first of them.
  // The day before any exam is free for all of them, unless that leaves one no day at all. New cards fill the lightest days, so two exams don't pile up on one.
  // It starts from what is true now, so a missed day only makes the others a little fuller. done is how many new ones were already studied today.
  function planAll(list, doneAll = list.reduce((n, x) => n + (x.done || 0), 0)) {
    const exams = [...list].sort((a, b) => a.days - b.days), eve = new Map(exams.filter((x) => x.days > 0).map((x) => [x.days - 1, x.id]).reverse()), load = [doneAll], out = new Map();
    for (const { id, topics, days, done = 0 } of exams) {
      if (days < 2) { out.set(id, [{ k: 'rest' }]); continue; }
      const own = Array.from({ length: days - 1 }, (_, i) => i), open = own.filter((i) => !eve.has(i)), use = open.length ? open : own, n = use.length, again = n < 2 ? 0 : n < 4 ? 1 : n < 7 ? 2 : n < 12 ? 3 : 4, learn = use.slice(0, n - again), wait = topics.filter((t) => t.left > 0).map((t) => ({ t, left: t.left })), all = wait.reduce((a, x) => a + x.left, 0);
      let top = ROUND; while (learn.reduce((a, i) => a + Math.max(0, top - (load[i] || 0)), 0) < all) top++;
      out.set(id, [...own.map((i) => {
        if (!use.includes(i)) return { k: 'free', of: eve.get(i) }; if (again > 1 && i === use[learn.length]) return { k: 'mock' }; if (!learn.includes(i) || !wait.length) return { k: 'review', ...(!i && done && !all ? { over: true } : {}) };
        let room = top - (load[i] || 0); const items = [];
        while (room > 0 && wait.length) { const x = wait[0], k = Math.min(room, x.left); items.push({ n: x.t.n, m: x.t.m || x.t.n, scope: x.t.scope, w: x.t.w, count: k }); x.left -= k; room -= k; load[i] = (load[i] || 0) + k; if (!x.left) wait.shift(); }
        return items.length ? { k: 'learn', items, n: items.reduce((a, x) => a + x.count, 0) } : !i && done ? { k: 'review', over: true } : { k: 'wait' };
      }), { k: 'rest' }]);
    }
    return out;
  }
  const plan = (topics, days, done = 0) => planAll([{ id: '', topics, days, done }]).get('');
  // Suggested cards, cleaned, without repeats of each other or of what the module already has.
  function clean(list, have = []) {
    const seen = new Set(have.map((c) => norm(c.t) + '|' + (c.q ? norm(c.m) : ''))), cut = (s, n) => typeof s === 'string' ? s.replace(/[^\S\n]+/g, ' ').replace(/ ?\n\s*/g, '\n').trim().slice(0, n) : '', out = []; let same = 0;
    (Array.isArray(list) ? list : []).forEach((x) => {
      const c = { t: cut(x?.answer, 900), m: cut(x?.prompt, 900), cz: cut(x?.sentence, 400), q: x?.kind === 'question' }; if (!norm(c.t) || !norm(c.m)) return;
      const right = new Set([norm(c.t), ...items(c.t).map(norm)]), w = (Array.isArray(x.wrong) ? x.wrong : []).map((s) => plain(cut(s, 160))).filter((s) => norm(s) && !right.has(norm(s)) && right.add(norm(s))).slice(0, 4), y = cut(x.why, 300), p = plain(cut(x.topic, 60));
      if (w.length) c.w = w; if (y) c.y = y; if (p) c.p = p; if (x.important === true) c.i = 1;
      const k = norm(c.t) + '|' + (c.q ? norm(c.m) : ''); if (seen.has(k)) { same++; return; } seen.add(k);
      if (!blank(c)) c.cz = ''; out.push(c);
    });
    return { cards: out, same };
  }
  // Long notes go in parts, cut between paragraphs.
  function chunks(text, size = 9000) {
    const out = []; let rest = text.trim();
    while (rest.length > size) { let at = rest.lastIndexOf('\n\n', size); if (at < size / 2) at = rest.lastIndexOf('\n', size); if (at < size / 2) at = size; out.push(rest.slice(0, at)); rest = rest.slice(at).trim(); }
    if (rest) out.push(rest); return out;
  }
  const unxml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, (_, h, n) => String.fromCodePoint(parseInt(n, h ? 16 : 10))).replace(/&amp;/g, '&');
  // The words on a PowerPoint's slides, in slide order. unzip gives { name: text }.
  function slides(files) {
    return Object.keys(files).map((k) => [k, k.match(/^ppt\/slides\/slide(\d+)\.xml$/)]).filter((x) => x[1]).sort((a, b) => a[1][1] - b[1][1]).map(([k, m]) => {
      const text = [...files[k].matchAll(/<a:p[ >][\s\S]*?<\/a:p>/g)].map((p) => [...p[0].matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map((t) => unxml(t[1])).join('')).filter((s) => s.trim()).join('\n');
      return text && `Slide ${m[1]}\n${text}`;
    }).filter(Boolean).join('\n\n');
  }
  // Plain text from a Word document's word/document.xml, paragraph by paragraph.
  function docx(files) {
    const xml = files?.['word/document.xml']; if (!xml) return '';
    return [...xml.matchAll(/<w:p(?: [^>]*)?>[\s\S]*?<\/w:p>/g)].map((p) => [...p[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((t) => unxml(t[1])).join('')).filter((s) => s.trim()).join('\n');
  }
  // Stratified sampling across modules when an exam covers more cards than the AI budget, prioritizing important, starred, and most-missed cards.
  function sampleExam(list, limit = 350) {
    if (list.length <= limit) return [...list];
    const score = (c) => (c.i ? 1000 : 0) + (c.star ? 500 : 0) + missed(c) * 10;
    const by = new Map(); list.forEach((c) => { const k = c.mod || ''; (by.get(k) || by.set(k, []).get(k)).push(c); });
    const groups = [...by.values()].map((g) => g.sort((a, b) => score(b) - score(a))), out = [], idx = groups.map(() => 0);
    groups.forEach((g, i) => { const q = Math.min(g.length, Math.max(1, Math.floor(limit * g.length / list.length))); while (idx[i] < q && out.length < limit) out.push(g[idx[i]++]); });
    const rest = groups.flatMap((g, i) => g.slice(idx[i])).sort((a, b) => score(b) - score(a));
    return [...out, ...rest.slice(0, Math.max(0, limit - out.length))];
  }
  // Obsidian notes. Besides ordinary Markdown they can hold Astrolabe's blocks: DSM cards, cases, tables, flowcharts and boards.
  const KIND = /^(?:astrolabe|aster)-(dsm|case|table|flow|board)$/i, FENCE = /^((?:\s*>)*\s*)(`{3,}|~{3,})\s*([\w-]*)/, CALL = /^\[!([\w-]+)(?:\|[^\]]*)?\][+-]?\s*(.*)$/, RULED = /^\|?[\s:|-]*-[\s:|-]*\|?$/;
  const kindOf = (lang) => /^dsm$/i.test(lang) ? 'dsm' : KIND.exec(lang)?.[1].toLowerCase() || '';
  // One table row. A | inside code, math or a [[link|name]] belongs to the cell.
  const cells = (ln) => { const row = ln.trim().replace(/^\|/, '').replace(/([^\\]|^)\|$/, '$1'), out = ['']; if (!row) return []; for (const [x] of row.matchAll(/\\\||`[^`]*`|\$[^$]*\$|\[\[[^\]]*\]\]|[^]/g)) { if (x === '|') out.push(''); else out[out.length - 1] += x; } return out.map((x) => x.replace(/\\\|/g, '|').replace(/<br\s*\/?>/gi, '\n').trim()); };
  function grid(lines) {
    if (!lines.length) return { head: [], rows: [] }; const head = cells(lines[0]), ruled = lines.length > 1 && RULED.test(lines[1]);
    return { head, rows: lines.slice(ruled ? 2 : 1).map((l) => { const r = cells(l); return head.map((_, i) => r[i] || ''); }).filter((r) => r.some(Boolean)) };
  }
  function block(kind, src) {
    const l = src.replace(/\r/g, '').split('\n'), meta = {}, KEYS = /^(title|code|duration|threshold|specifiers|widths|header|stripe|dir|route|spacing|id|file|height|bg|view)\s*:\s*(.*)$/i; let i = 0;
    for (; i < l.length; i++) { const ln = l[i].trim(); if (ln === '---') { i++; break; } if (!ln) continue; const m = KEYS.exec(ln); if (!m) break; meta[m[1].toLowerCase()] = m[2].trim(); }
    const rest = l.slice(i), b = { k: kind, title: meta.title || '' }, list = (v) => (v || '').split(',').map((x) => x.trim()).filter(Boolean);
    if (kind === 'dsm') {
      Object.assign(b, { code: meta.code || '', time: meta.duration || '', need: parseInt(meta.threshold, 10) || 0, spec: list(meta.specifiers), crit: [] }); const cur = () => b.crit.at(-1) || (b.crit.push({ l: 'A', t: '', s: [] }), b.crit[0]);
      for (const raw of rest) {
        const ln = raw.trim(); let m; if (!ln || ln === '---') continue;
        if (m = /^specifiers\s*:\s*(.*)$/i.exec(ln)) b.spec = list(m[1]);
        else if (m = /^[-*]\s+\[[ xX]\]\s*(.*)$/.exec(ln)) { const core = /[★*]$/.test(m[1]) && !/\*\*$/.test(m[1]); cur().s.push({ t: core ? m[1].replace(/\s*[★*]$/, '') : m[1], ...(core ? { core: true } : {}) }); }
        else if (m = /^([^|]{1,12}?)\s*\|\s*(.*)$/.exec(ln)) b.crit.push({ l: m[1].trim(), t: m[2].trim(), s: [] });
        else { const c = cur(); c.t = c.t ? c.t + '\n' + ln : ln; }
      }
    } else if (kind === 'case' || kind === 'table') {
      const at = rest.findIndex((x) => x.trim() === '---' || x.trim()[0] === '|'); if (kind === 'case') b.text = rest.slice(0, at < 0 ? rest.length : at).join('\n').trim().replace(/^Click here to write the case scenario or summary\.$/, '');
      Object.assign(b, grid(rest.filter((x) => x.trim()[0] === '|').map((x) => x.trim())));
    } else if (kind === 'flow') {
      const by = new Map(), cut = (s) => s.replace(/\\\|/g, '\0').split('|').map((x) => x.replace(/\0/g, '|').replace(/<br\s*\/?>/gi, ' ').trim()); b.links = [];
      for (const ln of rest) { const m = /^\s*(\w+)\s*->\s*(\w+)\s*(?:\|(.*))?$/.exec(ln); if (m) { const [by = '', how = ''] = cut(m[3] || ''); b.links.push({ a: m[1], b: m[2], by, both: /\bboth\b/.test(how) }); } else { const p = cut(ln); if (p.length > 2 && /^\w+$/.test(p[0])) by.set(p[0], p[2]); } }
      b.links = b.links.filter((x) => by.has(x.a) && by.has(x.b)); const used = new Set(b.links.flatMap((x) => [x.a, x.b])); b.links = b.links.map((x) => ({ ...x, a: by.get(x.a), b: by.get(x.b) })); b.alone = [...by].filter(([id]) => !used.has(id)).map((x) => x[1]).filter(Boolean);
    } else b.texts = rest.flatMap((ln) => { try { const o = JSON.parse(ln); return o.t === 't' && typeof o.s === 'string' && o.s.trim() ? [o.s.trim()] : []; } catch { return []; } });
    return b;
  }
  const flowLine = (x) => `${x.a} ${x.both ? '↔' : '→'} ${x.b}${x.by ? ` (${x.by})` : ''}`;
  // What a block says, as plain notes. Widths, colors, drawings and places on the page are left out.
  function worded(b) {
    const row = (r) => `| ${r.map((x) => x.replace(/\|/g, '\\|').replace(/\n/g, '<br>')).join(' | ')} |`, table = b.rows?.length ? [row(b.head), row(b.head.map(() => '---')), ...b.rows.map(row)] : [], name = (w) => b.title ? `${w}: ${b.title}` : w;
    return (b.k === 'dsm' ? [`${name('DSM criteria')}${b.code ? ` (${b.code})` : ''}`, b.time && `Duration: ${b.time}`, b.need > 0 && `Needs at least ${b.need} of the symptoms`, ...b.crit.flatMap((c) => [`${c.l}. ${c.t}`, ...c.s.map((s) => `- ${s.t}${s.core ? ' ★ (core symptom)' : ''}`)]), b.spec.length > 0 && `Specifiers: ${b.spec.join(', ')}`]
      : b.k === 'case' ? [name('Case'), b.text, ...(table.length ? ['', ...table] : [])] : b.k === 'table' ? [name('Table'), '', ...table] : b.k === 'flow' ? [name('Flowchart'), ...b.links.map((x) => '- ' + flowLine(x)), ...b.alone.map((x) => '- ' + x)] : b.texts).filter((x) => x === '' || x).join('\n');
  }
  // The properties on top of a note. Only its tags and other names say something about the lesson.
  function front(md) {
    const m = /^\uFEFF?---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/.exec(md); if (!m) return { body: md.replace(/^\uFEFF/, ''), keep: [] }; const got = { tags: [], aliases: [] }; let on = '';
    for (const ln of m[1].split('\n')) { const k = /^([\w-]+)\s*:\s*(.*)$/.exec(ln), it = /^\s*-\s+(.+)$/.exec(ln); if (k) { on = { tag: 'tags', tags: 'tags', alias: 'aliases', aliases: 'aliases' }[k[1].toLowerCase()] || ''; if (on) got[on].push(...k[2].replace(/^\[|\]$/g, '').split(',')); } else if (it && on) got[on].push(it[1]); }
    const tidy = (l) => l.map((x) => x.trim().replace(/^["'#]+|["']+$/g, '')).filter(Boolean); return { body: md.slice(m[0].length), keep: [['Tags', tidy(got.tags)], ['Also called', tidy(got.aliases)]].filter((x) => x[1].length).map(([n, l]) => `${n}: ${l.join(', ')}`) };
  }
  // Splits a note into ordinary lines and fenced blocks: [{ line } or { lang, src, pre }]. A block can sit inside a callout.
  function fenced(body) {
    const l = body.split('\n'), out = []; for (let i = 0; i < l.length; i++) {
      const m = FENCE.exec(l[i]); if (!m) { out.push({ line: l[i] }); continue; } const depth = (m[1].match(/>/g) || []).length, strip = (s) => { for (let d = 0; d < depth; d++) s = s.replace(/^\s*> ?/, ''); return s; }, src = []; let j = i + 1;
      while (j < l.length && !new RegExp(`^\\s*${m[2][0]}{${m[2].length},}\\s*$`).test(strip(l[j]))) src.push(strip(l[j++])); out.push({ lang: m[3], src: src.join('\n'), pre: m[1], fence: m[2] }); i = j;
    } return out;
  }
  // The same note, easier for Gemini to read, and how many of each block it has.
  function astrolabe(md) {
    const { body, keep } = front(String(md ?? '').replace(/\r\n?/g, '\n')), stats = { dsm: 0, cases: 0, tables: 0, callouts: 0 }, text = [...keep, ...(keep.length ? [''] : [])];
    for (const x of fenced(body)) {
      if (x.line !== undefined) { if (CALL.test(x.line.replace(/^(?:\s*>)+\s*/, '')) && /^\s*>/.test(x.line)) stats.callouts++; text.push(x.line); continue; }
      const k = kindOf(x.lang); if (!k) { text.push(x.pre + x.fence + x.lang, ...x.src.split('\n').map((s) => x.pre + s), x.pre + x.fence); continue; }
      if (k === 'dsm') stats.dsm++; if (k === 'case') stats.cases++; if (k === 'table') stats.tables++; const t = worded(block(k, x.src)); if (t) text.push(...t.split('\n').map((s) => x.pre + s));
    } return { text: text.join('\n').replace(/\n{3,}/g, '\n\n').trim(), stats };
  }
  // A line of a note without links, code marks and tags. Bold, italic and highlights stay.
  const words = (s) => s.replace(/%%[^%]*%%/g, '').replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '[$1]').replace(/\[\[(?:[^\]|]*\|)?([^\]|]+)\]\]/g, '$1').replace(/!?\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/~~([^~]+)~~/g, '$1').replace(/(^|\W)__([^_]+)__(?!\w)/g, '$1**$2**').replace(/(^|\W)_([^_\s][^_]*)_(?!\w)/g, '$1*$2*').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\\([\\`*_{}[\]()#+.!|>~-])/g, '$1').replace(/\s\^[\w-]+$/, '');
  // A note as pieces to draw: headings, paragraphs, lists, quotes, callouts, tables, and Astrolabe's blocks.
  function note(md) { const { body, keep } = front(String(md ?? '').replace(/\r\n?/g, '\n')); return [...(keep.length ? [{ k: 'meta', t: keep.join('\n') }] : []), ...pieces(body)]; }
  function pieces(body) {
    const out = [], l = fenced(body); let p = null; const LI = /^(\s*)(?:[-*+•]|(\d{1,3})[.)])\s+(.*)$/;
    for (let i = 0; i < l.length; i++) {
      const x = l[i]; if (x.pre === undefined || x.pre.includes('>') || x.line !== undefined) {
        const ln = x.line, quoted = (y) => y && (y.line !== undefined ? /^\s*>/.test(y.line) : y.pre.includes('>')); let m;
        if (quoted(x)) { const inside = [], off = (s) => s.replace(/^\s*> ?/, ''); while (i < l.length && quoted(l[i])) { const y = l[i++]; if (y.line !== undefined) inside.push(off(y.line)); else { const pre = off(y.pre); inside.push(pre + y.fence + y.lang, ...y.src.split('\n').map((s) => pre + s), pre + y.fence); } } i--; p = null; const c = CALL.exec(inside[0].trim()); out.push(c ? { k: 'call', type: c[1].toLowerCase(), t: words(c[2]), kids: pieces(inside.slice(1).join('\n')) } : { k: 'quote', kids: pieces(inside.join('\n')) }); continue; }
        if (!ln.trim()) { p = null; continue; }
        if (m = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(ln)) { p = null; out.push({ k: 'h', n: m[1].length, t: words(m[2]) }); continue; }
        if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(ln)) { p = null; out.push({ k: 'hr' }); continue; }
        if (ln.includes('|') && l[i + 1]?.line?.includes('|') && RULED.test(l[i + 1].line.trim())) { const rows = []; while (l[i]?.line?.includes('|')) rows.push(l[i++].line); i--; p = null; const g = grid(rows); out.push({ k: 'table', title: '', head: g.head.map(words), rows: g.rows.map((r) => r.map(words)) }); continue; }
        if (m = LI.exec(ln)) { const it = { in: Math.min(4, Math.floor(m[1].replace(/\t/g, '    ').length / 2)), no: m[2] || '', t: words(m[3].replace(/^\[ \]\s/, '☐ ').replace(/^\[x\]\s/i, '☑ ')) }; if (p?.k === 'list') p.l.push(it); else out.push(p = { k: 'list', l: [it] }); continue; }
        if (p?.k === 'list' && /^\s{2,}/.test(ln)) { p.l.at(-1).t += '\n' + words(ln.trim()); continue; }
        if (p?.k === 'p') p.t += '\n' + words(ln.trim()); else out.push(p = { k: 'p', t: words(ln.trim()) }); continue;
      }
      p = null; const k = kindOf(x.lang); if (!k) { out.push({ k: 'code', t: x.src }); continue; } const b = block(k, x.src), w = (v) => typeof v === 'string' ? words(v) : Array.isArray(v) ? v.map(w) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, c]) => [a, w(c)])) : v;
      const kept = b.text; out.push({ ...w(b), ...(kept ? { kids: pieces(kept) } : {}), ...(k === 'board' ? { kids: pieces(b.texts.join('\n\n')) } : {}) });
    } return out;
  }
  const level = (xp = 0) => ({ n: Math.floor(xp / EXP.level) + 1, in: xp % EXP.level, of: EXP.level });
  return { astrolabe, note, flowLine, LEECH, leech, confused, topMix, sampleExam, docx, missed, questions, likely, graded, percent, offBy, estimate, plan, planAll, sorted, past, times, numbered, TOKEN, lines, plain, items, mark, gaps, comeback, DAY, EXP, ROUND, SOON, addDays, between, setZone, appDay, say, recall, review, pick, shuffle, ahead, curve, norm, judge, blank, typable, can, question, mergeSubjects, termSort, inTerm, terms, sittings, clean, chunks, slides, level };
})();
if (typeof module !== 'undefined') module.exports = C;
