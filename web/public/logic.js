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
  const DECAY = F.parameters.w[20], FACTOR = Math.pow(0.9, -1 / DECAY) - 1;
  const recall = (c, at) => c.r ? Math.pow(1 + FACTOR * Math.max(0, at - c.l) / DAY / c.s, -DECAY) : 0;
  // grade: 1 again, 2 almost, 3 got it. busy(n) says how many cards already wait n days from now, so a full day can hand some to its neighbours.
  function review(c, grade, at, busy) {
    const had = c.r ? { due: new Date(c.due), stability: c.s, difficulty: c.d, scheduled_days: Math.round((c.due - c.l) / DAY), reps: c.r, lapses: c.x || 0, learning_steps: 0, state: 2, last_review: new Date(c.l) } : FsrsKit.createEmptyCard(new Date(at));
    const n = F.next(had, new Date(at), grade).card; let days = Math.max(1, n.scheduled_days);
    if (busy && days >= 3) {
      const room = Math.min(3, Math.max(1, Math.round(days * 0.1))); let best = days;
      for (let k = 1; k <= room; k++) for (const t of [days - k, days + k]) if (busy(t) < busy(best) - 1) best = t;
      days = best;
    }
    const s = Math.round(n.stability * 1e4) / 1e4;
    return { s, d: Math.round(n.difficulty * 1e4) / 1e4, l: at, due: at + days * DAY, r: n.reps, x: n.lapses, h: [...(c.h || (c.r ? [c.l, c.s] : [])), at, s].slice(-2 * KEPT) };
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
    const out = [], later = []; let fresh = 0;
    for (const x of scored) { if (out.length === size) break; if (x.fresh && fresh >= size / 2) later.push(x); else { out.push(x); if (x.fresh) fresh++; } }
    while (out.length < size && later.length) out.push(later.shift()); // nothing else to study, so more new ones
    // Cards that aren't due yet only fill a round when there is nothing new left either.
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

  // Typed answers. Capitals, accents, punctuation and small typos don't count. A different real term does, and so do pairs like hyper and hypo.
  const norm = (s) => String(s).normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^(?:the|an?) (?=.)/, '');
  function answers(t) {
    const out = new Set([norm(t)]), bare = String(t).replace(/\([^)]*\)/g, ' ');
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
    if (!c.cz || !c.t) return null; const at = c.cz.toLowerCase().indexOf(c.t.toLowerCase());
    return at < 0 ? null : [c.cz.slice(0, at), c.cz.slice(at + c.t.length)];
  }
  const typable = (c) => c.t.length <= 40 && c.t.split(/\s+/).length <= 5;
  // Other answers from nearby cards, never one that means the same.
  function wrongs(c, pool, n, random) {
    const seen = new Set(answers(c.t)), out = [], take = (l) => shuffle(l, random).forEach((x) => { const k = norm(x.t); if (out.length < n && !seen.has(k)) { seen.add(k); out.push(x.t); } });
    take(pool.filter((x) => x.mod === c.mod && !x.q === !c.q)); take(pool.filter((x) => !x.q === !c.q)); take(pool); return out;
  }
  // What a mode needs from a card. If a card can't do it, it becomes a flashcard or a typed question instead.
  function can(mode, c, pool) {
    if (mode === 'quiz') return wrongs(c, pool, 2, () => 0).length >= 2; if (mode === 'tf') return wrongs(c, pool, 1, () => 0).length >= 1;
    if (mode === 'fill') return !!blank(c); return true;
  }
  // Mixed rounds start by recognizing. Once a card holds, the answer is typed.
  function mixed(c, pool, random = Math.random) {
    const early = !c.r || c.s < 4, order = early ? shuffle(['quiz', 'tf'], random).concat('cards') : c.s < 12 ? shuffle(['quiz', 'cards', 'fill'], random) : typable(c) ? shuffle(['fill', 'ident'], random).concat('ident') : ['cards'];
    return order.find((m) => (m !== 'fill' && m !== 'ident' || typable(c)) && can(m, c, pool)) || 'cards';
  }
  function question(c, mode, pool, random = Math.random) {
    let m = mode === 'mixed' ? mixed(c, pool, random) : mode; if (!can(m, c, pool)) m = m === 'fill' ? 'ident' : 'cards';
    if (m === 'quiz') return { mode: m, opts: shuffle([c.t, ...wrongs(c, pool, 3, random)], random) };
    if (m === 'tf') { const yes = random() < 0.5; return { mode: m, yes, claim: yes ? c.t : wrongs(c, pool, 1, random)[0] }; }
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
  // Suggested cards, cleaned, without repeats of each other or of what the module already has.
  function clean(list, have = []) {
    const seen = new Set(have.map((c) => norm(c.t) + '|' + (c.q ? norm(c.m) : ''))), cut = (s, n) => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '', out = []; let same = 0;
    (Array.isArray(list) ? list : []).forEach((x) => {
      const c = { t: cut(x?.answer, 200), m: cut(x?.prompt, 600), cz: cut(x?.sentence, 400), q: x?.kind === 'question' }; if (!norm(c.t) || !norm(c.m)) return;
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
  // The words on a PowerPoint's slides, in slide order. unzip gives { name: text }.
  function slides(files) {
    const un = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, (_, h, n) => String.fromCodePoint(parseInt(n, h ? 16 : 10))).replace(/&amp;/g, '&');
    return Object.keys(files).map((k) => [k, k.match(/^ppt\/slides\/slide(\d+)\.xml$/)]).filter((x) => x[1]).sort((a, b) => a[1][1] - b[1][1]).map(([k, m]) => {
      const text = [...files[k].matchAll(/<a:p[ >][\s\S]*?<\/a:p>/g)].map((p) => [...p[0].matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map((t) => un(t[1])).join('')).filter((s) => s.trim()).join('\n');
      return text && `Slide ${m[1]}\n${text}`;
    }).filter(Boolean).join('\n\n');
  }
  const level = (xp = 0) => ({ n: Math.floor(xp / EXP.level) + 1, in: xp % EXP.level, of: EXP.level });
  return { past, times, numbered, DAY, EXP, ROUND, SOON, addDays, between, setZone, appDay, say, recall, review, pick, shuffle, ahead, curve, norm, judge, blank, typable, can, question, mergeSubjects, termSort, inTerm, terms, sittings, clean, chunks, slides, level };
})();
if (typeof module !== 'undefined') module.exports = C;
