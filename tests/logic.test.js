// Runs without a browser: node logic.test.js
const A = require('assert'), P = __dirname + '/../web/public/'; require(P + 'lib/fsrs.js'); const C = require(P + 'logic.js');
const at = Date.parse('2026-12-27T12:00:00+08:00'), D = C.DAY, dayOf = (t) => C.appDay(t, 9); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// Days start at 9 in Manila, wherever this runs
A.equal(C.appDay(Date.parse('2026-12-27T08:59:00+08:00'), 9), '2026-12-26'); A.equal(C.appDay(Date.parse('2026-12-27T09:00:00+08:00'), 9), '2026-12-27'); A.equal(C.addDays('2026-12-31', 1), '2027-01-01'); A.equal(C.between('2026-12-27', '2027-01-05'), 9);
// Gaps grow with right answers and shrink with a miss
let c = {}, t = at, gaps = []; for (let i = 0; i < 5; i++) { Object.assign(c, C.review(c, 3, t)); gaps.push((c.due - t) / D); A(Math.abs(C.recall(c, c.l + c.s * D) - 0.9) < 1e-3); t = c.due; }
A(gaps.every((g, i) => !i || g > gaps[i - 1]), gaps.join()); const good = gaps.at(-1); Object.assign(c, C.review(c, 1, t)); A((c.due - t) / D < good / 3); A.equal(c.x, 1); A.equal(c.r, 6);
A.equal(C.recall({}, at), 0); A.equal(C.recall({ r: 1, s: 3, l: at }, at), 1); A(C.review({}, 2, at).due <= C.review({}, 3, at).due); A((C.review({}, 1, at).due - at) >= D);
// A busy day hands cards to its neighbours
const long = { r: 4, s: 20, d: 5, l: at - 20 * D, due: at, x: 0 }, free = (C.review(long, 3, at).due - at) / D, moved = (C.review(long, 3, at, (n) => n === free ? 30 : 0).due - at) / D; A.notEqual(moved, free); A(Math.abs(moved - free) <= 3); A.equal((C.review(long, 3, at, () => 5).due - at) / D, free);
// How memory went
{ let k = {}; for (const n of [20, 15, 6]) Object.assign(k, C.review(k, 3, at - n * D)); A.equal(k.h.length, 6); const v = C.past([k, {}], at, { back: 30 }); A.equal(v.marks.length, 3); A(v.now > v.without); A(v.marks.every((x) => x.r > 0.99)); A(v.real.every((x) => x.r > 0 && x.r <= 1)); A.equal(C.past([{}], at), null); A.deepEqual(C.times({ r: 2, l: 5, s: 3 }), [{ l: 5, s: 3 }]); let z = {}; for (let i = 0; i < 30; i++) Object.assign(z, C.review(z, 3, at + i * D)); A.equal(z.h.length, 24); }
for (const [x, no, n] of [['4. Mood disorders', '4', 'Mood disorders'], ['Module 12: Sleep', '12', 'Sleep'], ['3 - Memory', '3', 'Memory'], ['1.5 dose', '', '1.5 dose'], ['3-day plan', '', '3-day plan'], ['Week 2', '', 'Week 2'], ['Chapter 4', '', 'Chapter 4']]) A.deepEqual(C.numbered(x), { no, n }, x);
// Choosing ten
const mk = (i, p) => ({ id: 'c' + i, t: 'Term ' + String.fromCharCode(97 + i % 26) + i, m: 'Meaning ' + i, mod: 'm' + i % 3, sub: i % 2 ? 'a' : 'b', ...p }), isDue = (x) => x.due <= at;
const due = [...Array(20)].map((_, i) => mk(i, { r: 2, s: 5, d: 5, l: at - (6 + i) * D, due: at - (1 + i) * D })), fresh = [...Array(20)].map((_, i) => mk(100 + i, {})), later = [...Array(20)].map((_, i) => mk(200 + i, { r: 2, s: 30, d: 5, l: at - D, due: at + 20 * D }));
let got = C.pick([...fresh, ...later, ...due], at, { isDue, random: rnd }); A.equal(got.length, 10); A(got.every((x) => due.includes(x))); A(got.includes(due[19]) && !got.includes(due[0]), 'the most faded first');
got = C.pick([...fresh, ...later, ...due.slice(0, 3)], at, { isDue, random: rnd }); A.equal(got.filter((x) => !x.r).length, 7, 'new ones before cards that can wait'); A.equal(got.filter(isDue).length, 3);
A.equal(C.pick(fresh, at, { isDue }).length, 10); A.equal(C.pick(fresh.slice(0, 4), at, { isDue }).length, 4); A.equal(new Set(C.pick(due, at, { isDue })).size, 10);
got = C.pick([...fresh, ...due.slice(0, 9)], at, { isDue, random: rnd }); A.equal(got.filter((x) => !x.r).length, 1, 'ready ones before new ones');
got = C.pick(due, at, { isDue, random: rnd, near: (x) => x.mod === 'm0' ? 1 : null }); A(got.filter((x) => x.mod === 'm0').length >= 6, 'more from an exam tomorrow');
// The days ahead
const all = [...due, ...fresh, ...later], days = C.ahead(all, at, { dayOf }); A.equal(days.length, 28); A.equal(days[0].d, '2026-12-27'); A(days.every((x) => x.n <= 40 && x.n === Object.values(x.by).reduce((a, b) => a + b, 0))); A.equal(days[0].n, 30);
const heap = C.ahead([...Array(200)].map((_, i) => mk(i, { r: 2, s: 30, d: 5, l: at - 40 * D, due: at - D })), at, { dayOf }); A.deepEqual(heap.slice(0, 5).map((x) => x.n), [40, 40, 40, 40, 40], 'a skipped week is spread out'); A.equal(C.ahead([], at, { dayOf })[0].n, 0);
// The curve
const v = C.curve(all, at, 9); A.equal(v.without.length, 10); A(v.with.at(-1) > v.without.at(-1)); A(v.without.every((x, i) => !i || x < v.without[i - 1])); A.equal(v.known, 40); A.equal(v.fresh, 20); A.equal(C.curve(fresh, at, 9), null);
// Typed answers
for (const [a, b, ok, o] of [['anhedonia', 'Anhedonia', 1], [' The Anhedonia. ', 'Anhedonia', 1], ['anhedona', 'Anhedonia', 1], ['anhedoina', 'Anhedonia', 1], ['apathy', 'Anhedonia', 0], ['', 'Anhedonia', 0], ['hypothyroidism', 'Hyperthyroidism', 0], ['hyperthyroidsm', 'Hyperthyroidism', 1], ['intragroup', 'Intergroup', 0], ['adduction', 'Abduction', 0], ['afferent', 'Efferent', 0], ['rem', 'REM', 1], ['ram', 'REM', 0], ['1945', '1946', 0], ['type 1 error', 'Type 2 error', 0], ['ssri', 'Selective serotonin reuptake inhibitor (SSRI)', 1], ['selective serotonin reuptake inhibitor', 'Selective serotonin reuptake inhibitor (SSRI)', 1], ['cause', 'Cause or origin', 1], ['pena', 'Peña', 1], ['Wernickes area', "Wernicke's area", 1], ['avolition', 'Volition', 0, ['Avolition']], ['mode', 'Mean', 0]]) A.equal(C.judge(a, b, o || []), !!ok, `${a} for ${b}`);
// Questions
const pool = [{ t: 'Anhedonia', m: 'Loss of pleasure', cz: 'In anhedonia, fun things stop feeling good.', mod: 'm' }, { t: 'Apathy', m: 'No interest', mod: 'm' }, { t: 'Alogia', m: 'Little speech', mod: 'm' }, { t: 'anhedonia ', m: 'the same again', mod: 'm' }, { t: 'Avolition', m: 'No drive', mod: 'n' }];
A.deepEqual(C.blank(pool[0]), ['In ', ', fun things stop feeling good.']); A.equal(C.blank(pool[1]), null);
for (let i = 0; i < 40; i++) { const q = C.question(pool[0], 'quiz', pool, rnd); A.equal(q.opts.length, 4); A.equal(new Set(q.opts.map(C.norm)).size, 4); A(q.opts.includes('Anhedonia')); const f = C.question(pool[0], 'tf', pool, rnd); A.equal(f.yes, f.claim === 'Anhedonia'); }
A.equal(C.question(pool[1], 'fill', pool).mode, 'ident'); A.equal(C.question(pool[1], 'quiz', pool.slice(0, 2)).mode, 'cards'); A.equal(C.question(pool[1], 'tf', [pool[1]]).mode, 'cards');
for (let i = 0; i < 40; i++) { A(['quiz', 'tf'].includes(C.question(pool[0], 'mixed', pool, rnd).mode)); A(['fill', 'ident'].includes(C.question({ ...pool[0], r: 5, s: 40 }, 'mixed', pool, rnd).mode)); A.equal(C.question({ t: 'one two three four five six seven', m: 'x', r: 5, s: 40, mod: 'm' }, 'ident', pool, rnd).mode, 'cards'); }
// Formatting, lists and highlights
A.equal(C.plain('- **A** b\n- ==c== *d*'), 'A b; c d'); A.deepEqual(C.items('- a\n- b'), ['a', 'b']); A.deepEqual(C.items('- a'), []); A.deepEqual(C.lines('Steps:\n1. x\n2) y').map((x) => x.k), ['p', 'ol', 'ol']); A.equal(C.plain('2 * 3 * 4 = 24, a == b'), '2 * 3 * 4 = 24, a == b');
A.equal(C.mark('a cat and a cat', 'cat', 1), 'a cat and a ==cat=='); A.equal(C.mark('a ==cat== b', 'cat'), 'a cat b'); A.equal(C.mark('a **c** b', 'a c'), null); A(C.judge('fixed ratio', '**Fixed ratio**')); A.equal(C.norm('==Fixed== *ratio*'), 'fixed ratio');
{ const L = { id: '1', q: 1, m: 'Which?', t: '- ==One==\n- Two\n- Three', w: ['Four'], mod: 'm' }, P = [L, { id: '2', q: 1, m: 'x', t: '- Five\n- Two', mod: 'm' }, { id: '3', t: 'Six', m: 'y', mod: 'm' }]; A(C.can('pick', L, P)); A(!C.can('quiz', L, P)); A(!C.can('ident', L, P)); const q = C.question(L, 'pick', P, rnd); A.equal(q.of, 3); A.deepEqual([...q.opts].sort(), ['==One==', 'Five', 'Four', 'Six', 'Three', 'Two']); A(!C.can('pick', P[2], P)); A.deepEqual(C.gaps(L), { side: 't', asks: [{ n: 0, w: 'One' }] }); A.equal(C.question(L, 'mixed', P, rnd).mode, 'pick'); A.equal(C.gaps({ t: 'a', m: 'b' }), null); A.equal(C.gaps(pool[0]).side, 'cz'); A.deepEqual(C.question({ t: 'Yes', m: 'q', q: 1, w: ['No', 'Maybe', 'Never'], mod: 'm' }, 'quiz', [], rnd).opts.sort(), ['Maybe', 'Never', 'No', 'Yes']); }
{ const x = C.comeback([C.review({}, 3, at)], at, dayOf); A.equal(x.length, 4); A(x.every((n, i) => !i || n > x[i - 1]), x.join()); A.equal(C.comeback([{}], at, dayOf), null); }
// Study time for Orbit
A.deepEqual(C.sittings([{ sub: 'a', ms: 6000 }, { sub: 'b', ms: 9000 }, { sub: 'a', ms: 4000 }, { sub: 'z', ms: 900 }], 1000), [{ sub: 'a', s: 1000, e: 11000 }, { sub: 'b', s: 11000, e: 20000 }]);
// Suggested cards
const s = C.clean([{ kind: 'term', answer: ' Etiology ', prompt: 'The cause', sentence: 'The etiology is unknown.' }, { kind: 'term', answer: 'etiology', prompt: 'again' }, { answer: '', prompt: 'x' }, null, { kind: 'question', answer: 'Two weeks', prompt: 'How long?', sentence: 'No match here' }, { kind: 'term', answer: 'Alogia', prompt: 'Little speech' }], [{ t: 'Alogia', m: 'x' }]);
A.deepEqual(s, { cards: [{ t: 'Etiology', m: 'The cause', cz: 'The etiology is unknown.', q: false }, { t: 'Two weeks', m: 'How long?', cz: '', q: true }], same: 2 }); A.deepEqual(C.clean('no').cards, []);
A.deepEqual(C.clean([{ kind: 'question', answer: '- a  b\n\n - c', prompt: 'Which?', wrong: ['C', 'd', 5], why: ' x ', topic: '**T**', important: true }]).cards, [{ t: '- a b\n- c', m: 'Which?', cz: '', q: true, w: ['d'], y: 'x', p: 'T', i: 1 }]);
{ const l = ['a', 'b', 'c', 'd']; A.deepEqual(C.sorted([{ name: 'One', cards: [2, 1, 2] }, { name: 'Two', cards: [1, 3] }], l), [['One', ['b', 'a']], ['Two', ['c']], ['More', ['d']]]); A.equal(C.sorted([{ name: 'One', cards: [1] }], l), null); A.equal(C.sorted(null, l), null); }
const text = [...Array(50)].map((_, i) => `Part ${i} ` + 'x'.repeat(900)).join('\n\n'), cut = C.chunks(text); A(cut.length > 1 && cut.every((x) => x.length <= 24000 && x.startsWith('Part'))); A.equal(cut.join('\n\n'), text); A.deepEqual(C.chunks('  '), []);
A.equal(C.slides({ 'ppt/slides/slide10.xml': '<a:p><a:r><a:t>Last</a:t></a:r></a:p>', 'ppt/slides/slide2.xml': '<a:p><a:r><a:t>Mood &amp; </a:t></a:r><a:r><a:t>affect</a:t></a:r></a:p><a:p/>', 'ppt/slides/_rels/slide2.xml.rels': '' }), 'Slide 2\nMood & affect\n\nSlide 10\nLast');
// Subjects like Orbit's
A.deepEqual(C.terms([{ term: 'Y1 - 2nd Term' }, { term: 'Year 2, First Term' }, { term: 'Y1 - 1st Term' }, { term: 'Y3 - 1st Term', off: true }, {}], 'Y2 - 1st Term'), ['Y2 - 1st Term', 'Y1 - 2nd Term', 'Y1 - 1st Term']); A.deepEqual(C.terms([{}], 'All'), []);
const m = C.mergeSubjects([{ id: 'x', n: 'Abnormal', c: 'orange', t: 1 }], [{ id: 'p1', n: 'abnormal ', code: 'PSY1207', term: 'Y2 - 1st Term', c: 'blue' }, { id: 'p2', n: 'Stats', term: 'Y1 - 1st Term', c: 'red' }], 'All'); A.deepEqual(m.map((x) => [x.id, x.nid, x.c]), [['x', 'p1', 'orange'], ['n-p2', 'p2', 'red']]); A(C.inTerm('Year 2, first semester', 'Y2 - 1st Term')); A(!C.inTerm('Y1 - 1st Term', 'Y2 - 1st Term')); A(C.inTerm('', 'Y2 - 1st Term'));
A.deepEqual(C.level(1840), { n: 4, in: 340, of: 500 });
{ let c = {}; [1, 3, 1, 3, 3].forEach((g, i) => { c = C.review(c, g, at + i * 20 * 864e5); }); A.equal(c.b, 2); delete c.b; A.equal(C.missed(c), 2); A.equal(C.missed({}), 0); A.equal(C.missed(C.review({}, 3, at)), 0); }
// Exams: the plan, Gemini's questions, scores
{ const T = [{ n: 'A', scope: 'a', left: 12, w: 'why' }, { n: 'B', scope: 'b', left: 8 }, { n: 'C', scope: 'c', left: 0 }], total = (p) => p.reduce((n, x) => n + (x.n || 0), 0);
  const kinds = (d, l = T) => C.plan(l, d).map((x) => x.k).join(' '), big = [{ ...T[0], left: 60 }, { ...T[1], left: 40 }];
  const p = C.plan(T, 6); A.equal(kinds(6), 'learn learn review mock review rest'); A.equal(total(p), 20); A.deepEqual(p[1].items.map((x) => [x.n, x.count]), [['A', 2], ['B', 8]]);
  A.equal(kinds(10, big), 'learn learn learn learn learn learn mock review review rest'); A.equal(total(C.plan(big, 10)), 100); A.equal(C.plan(big, 10)[0].n, 17);
  A.deepEqual(C.plan(T, 0), [{ k: 'rest' }]); A.deepEqual(C.plan(T, 1), [{ k: 'rest' }]); A.equal(kinds(2), 'learn rest'); A.equal(kinds(3), 'learn review rest'); A.equal(kinds(5), 'learn learn mock review rest');
  for (let d = 2; d < 45; d++) { const x = C.plan(big, d); A.equal(x.length, d); A.equal(total(x), 100); A.equal(x.at(-1).k, 'rest'); A(x.findLastIndex((y) => y.k === 'learn') < Math.max(1, d - 2)); }
  const done = C.plan([{ ...T[0], left: 2 }, T[1]], 6, 10); A.deepEqual([done[0].over, total(done)], [true, 10]); A.equal(C.plan([{ ...T[0], left: 0 }], 6)[0].k, 'review'); A.equal(C.plan([{ ...T[0], left: 0 }], 6, 4)[0].over, true); }
{ const q = C.questions([{ kind: 'situation', question: 'Ana  sleeps\n10 hours. What is it?', right: '**Hypersomnia**', wrong: ['Insomnia', 'insomnia', 'Hypersomnia', 'Apnea', 'Narcolepsy', 'x'], why: 'Too much sleep.', topic: 'Sleep' }, { kind: 'identification', question: 'Too little sleep', right: 'Insomnia', wrong: [] }, { kind: 'concept', question: 'No choices', right: 'a', wrong: ['b'] }, { question: 'ana sleeps 10 hours. what is it?', right: 'x', wrong: ['y', 'z'] }, null, { topic: 'Sleep', chance: 3 }]);
  A.equal(q.length, 2); A.equal(q[0].o.length, 4); A.equal(q[0].o[q[0].a], 'Hypersomnia'); A.deepEqual([q[0].k, q[0].q, q[0].p], ['case', 'Ana sleeps 10 hours. What is it?', 'Sleep']); A(C.graded(q[0], q[0].a) && !C.graded(q[0], undefined) && !C.graded(q[0], (q[0].a + 1) % 4)); A(C.graded(q[1], 'insomia') && !C.graded(q[1], ''));
  A.deepEqual(C.likely([{ topic: 'B', chance: 1, reason: 'r' }, { topic: 'A', chance: 9 }, { topic: 'a', chance: 2 }, { question: 'x', topic: 'C' }]), [{ n: 'A', s: 3, w: '' }, { n: 'B', s: 1, w: 'r' }]);
  const P = (ok) => ({ ok, qs: Array(10) }); A.equal(C.estimate([P(5)]), 50); A.equal(C.estimate([P(0), P(4), P(6), P(8)]), 67); }
// Higher exam retention, leech detection, confusable pairs, stratified sampling, and DOCX
{ const base = { r: 4, s: 25, d: 5, l: at - 25 * D, due: at, x: 0 };
  A(C.review(base, 3, at, null, true).due < C.review(base, 3, at, null, false).due, 'higher exam retention tightens interval');
  A(!C.leech({ b: 3 })); A(C.leech({ b: 4 }));
  const m1 = C.confused({ t: 'Dopamine' }, 'Serotonin'), m2 = C.confused({ t: 'Dopamine', mix: m1 }, 'Serotonin');
  A.deepEqual(C.topMix({ mix: m2 }), { t: 'Serotonin', n: 2 }); A.equal(C.confused({ t: 'Dopamine' }, 'dopamine'), null);
  const q = C.question({ t: 'Dopamine', m: 'Reward', mod: 'm', mix: m2 }, 'quiz', [{ t: 'A', m: '1', mod: 'm' }, { t: 'B', m: '2', mod: 'm' }, { t: 'C', m: '3', mod: 'm' }, { t: 'D', m: '4', mod: 'm' }], rnd);
  A(q.opts.includes('Serotonin'), 'confused term prioritized as distractor');
  const big = [...Array(200)].map((_, i) => ({ id: 'a' + i, mod: 'm1', i: i === 0 ? 1 : 0 })).concat([...Array(200)].map((_, i) => ({ id: 'b' + i, mod: 'm2', star: i === 0 })));
  const samp = C.sampleExam(big, 100); A.equal(samp.length, 100); A(samp.some((x) => x.mod === 'm1') && samp.some((x) => x.mod === 'm2')); A(samp.some((x) => x.id === 'a0') && samp.some((x) => x.id === 'b0'));
  A.equal(C.docx({ 'word/document.xml': '<w:p><w:r><w:t>Hello &amp; </w:t></w:r><w:r><w:t>world</w:t></w:r></w:p><w:p><w:r><w:t>Next</w:t></w:r></w:p>' }), 'Hello & world\nNext'); }
// Notes with Astrolabe's blocks
{ const F = '```', md = `---
tags: [psych, mood]
aliases:
  - MDD
cssclasses: wide
---
# Mood ==disorders==
> [!exam] Know the **cutoffs**
> Two weeks, not [[Bipolar|one]].
>
> ${F}dsm
> title: Inside
> ---
> A | Inner
> ${F}

${F}astrolabe-dsm
title: Major Depressive Disorder
code: F32.9
duration: 2 weeks
threshold: 5
specifiers: Mild, Severe
---
A | Five or more symptoms
- [ ] Depressed mood ★
- [x] Poor **sleep**
B | Distress or impairment
${F}

${F}aster-case
title: Ana
widths: 50, 50
---
Ana sleeps | very little.
---
| Key Points | Notes |
| --- | --- |
| 3 weeks | over the \\| cutoff |
|  |  |
${F}

${F}astrolabe-table
title: Mania or not
header: top
stripe: true
widths: 40, 60
---
| Mania | Hypomania |
| --- | :---: |
| 1 week | 4 days<br>or more |
${F}

${F}astrolabe-flow
title: Steps
dir: TB
---
n1 | terminal | Start | 10,20
n2 | decision | Any mania? | | blue
n3 | process | Left out
n1 -> n2
n2 -> n1 | yes | dashed,both
${F}

${F}astrolabe-board
id: b1
height: 420
---
{"t":"s","p":[1,2,3,4,5,6],"c":"#123"}
{"t":"t","x":1,"y":2,"w":260,"s":"Board **words**"}
${F}

${F}js
let a = 1;
${F}
1. One
2. Two
   more
   - Deep

| a | b |
|---|---|
| x | $p|q$ |

Plain [site](https://x.y/z) and ![[pic.png|200]]
second line`, { text, stats } = C.astrolabe(md.replace(/\n/g, '\r\n'));
  A.deepEqual(stats, { dsm: 2, cases: 1, tables: 1, callouts: 1 }); for (const w of ['Tags: psych, mood', 'Also called: MDD', '> [!exam] Know', '> DSM criteria: Inside', 'DSM criteria: Major Depressive Disorder (F32.9)', 'Duration: 2 weeks', 'at least 5', '- Depressed mood ★ (core symptom)', '- Poor **sleep**\n', 'Specifiers: Mild, Severe', 'Case: Ana\nAna sleeps | very little.', '| 3 weeks | over the \\| cutoff |', 'Table: Mania or not', '4 days<br>or more', '- Start → Any mania?', '- Any mania? ↔ Start (yes)', '- Left out', 'Board **words**', 'let a = 1;']) A(text.includes(w), w + '\n' + text);
  for (const w of ['cssclasses', 'widths', 'stripe', '"t":', 'height', '10,20', 'dir:', '[ ]']) A(!text.includes(w), w); A.deepEqual(C.astrolabe('Just words\n\n- a').text, 'Just words\n\n- a'); A.equal(C.astrolabe('').text, ''); A.equal(C.astrolabe('```dsm\ntitle: Cut').stats.dsm, 1); A.equal(C.astrolabe('---\nnot properties').text, '---\nnot properties');
  const n = C.note(md), of = (k) => n.filter((x) => x.k === k); A.deepEqual(n.map((x) => x.k), ['meta', 'h', 'call', 'dsm', 'case', 'table', 'flow', 'board', 'code', 'list', 'table', 'p'], JSON.stringify(n.map((x) => x.k)));
  A.deepEqual([of('call')[0].type, of('call')[0].t, of('call')[0].kids.map((x) => x.k), of('call')[0].kids[0].t], ['exam', 'Know the **cutoffs**', ['p', 'dsm'], 'Two weeks, not one.']); A.deepEqual(of('dsm')[0].crit, [{ l: 'A', t: 'Five or more symptoms', s: [{ t: 'Depressed mood', core: true }, { t: 'Poor **sleep**' }] }, { l: 'B', t: 'Distress or impairment', s: [] }]);
  A.deepEqual(of('case')[0].kids, [{ k: 'p', t: 'Ana sleeps | very little.' }]); A.deepEqual(of('case')[0].rows, [['3 weeks', 'over the | cutoff']]); A.deepEqual(of('table').map((x) => x.rows), [[['1 week', '4 days\nor more']], [['x', '$p|q$']]]); A.deepEqual(of('list')[0].l.map((x) => [x.in, x.no, x.t]), [[0, '1', 'One'], [0, '2', 'Two\nmore'], [1, '', 'Deep']]); A.equal(of('p')[0].t, 'Plain site and [pic.png]\nsecond line'); A.equal(of('board')[0].kids[0].t, 'Board **words**'); A.deepEqual(C.note(''), []); }
console.log('logic ok');
// All exams in one plan: they share the days, and the day before any of them is free
{ const many = (n) => [{ n: 'X', scope: 'x', left: n }], sum = (l) => l.reduce((n, x) => n + (x.n || 0), 0), ks = (l) => l.map((x) => x.k).join(' ');
  const m = C.planAll([{ id: 'b', topics: many(60), days: 9, done: 0 }, { id: 'a', topics: many(30), days: 5, done: 0 }]), a = m.get('a'), b = m.get('b');
  A.equal(ks(a), 'learn learn mock review rest'); A.equal(a.length, 5); A.equal(b.length, 9); A.equal(b[4].k, 'free'); A.equal(b[4].of, 'a'); A.equal(b.at(-1).k, 'rest'); A.deepEqual([sum(a), sum(b)], [30, 60]);
  const day = a.slice(0, 2).map((x, i) => x.n + (b[i].n || 0)); A(Math.max(...day, ...b.map((x) => x.n || 0)) <= 23, day.join());
  const close = C.planAll([{ id: 'a', topics: many(10), days: 2 }, { id: 'b', topics: many(10), days: 3 }]); A.equal(sum(close.get('b')), 10); A.equal(ks(close.get('a')), 'learn rest');
  const back = C.planAll([{ id: 'a', topics: many(5), days: 1 }, { id: 'b', topics: many(12), days: 2 }]); A.equal(ks(back.get('b')), 'learn rest');
  for (let i = 1; i < 12; i++) for (let j = i; j < 14; j++) { const r = C.planAll([{ id: 'a', topics: many(25), days: i }, { id: 'b', topics: many(33), days: j }]); A.equal(r.get('a').length, i); A.equal(r.get('b').length, j); if (i > 1) A.equal(sum(r.get('a')), 25); if (j > 1) A.equal(sum(r.get('b')), 33); } }
