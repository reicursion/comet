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
got = C.pick([...fresh, ...later, ...due.slice(0, 3)], at, { isDue, random: rnd }); A.equal(got.filter((x) => !x.r).length, 5, 'not too many new ones at once'); A.equal(got.filter(isDue).length, 3);
A.equal(C.pick(fresh, at, { isDue }).length, 10); A.equal(C.pick(fresh.slice(0, 4), at, { isDue }).length, 4); A.equal(new Set(C.pick(due, at, { isDue })).size, 10);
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
for (let i = 0; i < 40; i++) { A(['quiz', 'tf'].includes(C.question(pool[0], 'mixed', pool, rnd).mode)); A(['fill', 'ident'].includes(C.question({ ...pool[0], r: 5, s: 40 }, 'mixed', pool, rnd).mode)); A.equal(C.question({ t: 'one two three four five six seven', m: 'x', r: 5, s: 40, mod: 'm' }, 'mixed', pool, rnd).mode, 'cards'); }
// Study time for Orbit
A.deepEqual(C.sittings([{ sub: 'a', ms: 6000 }, { sub: 'b', ms: 9000 }, { sub: 'a', ms: 4000 }, { sub: 'z', ms: 900 }], 1000), [{ sub: 'a', s: 1000, e: 11000 }, { sub: 'b', s: 11000, e: 20000 }]);
// Suggested cards
const s = C.clean([{ kind: 'term', answer: ' Etiology ', prompt: 'The cause', sentence: 'The etiology is unknown.' }, { kind: 'term', answer: 'etiology', prompt: 'again' }, { answer: '', prompt: 'x' }, null, { kind: 'question', answer: 'Two weeks', prompt: 'How long?', sentence: 'No match here' }, { kind: 'term', answer: 'Alogia', prompt: 'Little speech' }], [{ t: 'Alogia', m: 'x' }]);
A.deepEqual(s, { cards: [{ t: 'Etiology', m: 'The cause', cz: 'The etiology is unknown.', q: false }, { t: 'Two weeks', m: 'How long?', cz: '', q: true }], same: 2 }); A.deepEqual(C.clean('no').cards, []);
const text = [...Array(50)].map((_, i) => `Part ${i} ` + 'x'.repeat(900)).join('\n\n'), cut = C.chunks(text); A(cut.length > 1 && cut.every((x) => x.length <= 24000 && x.startsWith('Part'))); A.equal(cut.join('\n\n'), text); A.deepEqual(C.chunks('  '), []);
A.equal(C.slides({ 'ppt/slides/slide10.xml': '<a:p><a:r><a:t>Last</a:t></a:r></a:p>', 'ppt/slides/slide2.xml': '<a:p><a:r><a:t>Mood &amp; </a:t></a:r><a:r><a:t>affect</a:t></a:r></a:p><a:p/>', 'ppt/slides/_rels/slide2.xml.rels': '' }), 'Slide 2\nMood & affect\n\nSlide 10\nLast');
// Subjects like Orbit's
A.deepEqual(C.terms([{ term: 'Y1 - 2nd Term' }, { term: 'Year 2, First Term' }, { term: 'Y1 - 1st Term' }, { term: 'Y3 - 1st Term', off: true }, {}], 'Y2 - 1st Term'), ['Y2 - 1st Term', 'Y1 - 2nd Term', 'Y1 - 1st Term']); A.deepEqual(C.terms([{}], 'All'), []);
const m = C.mergeSubjects([{ id: 'x', n: 'Abnormal', c: 'orange', t: 1 }], [{ id: 'p1', n: 'abnormal ', code: 'PSY1207', term: 'Y2 - 1st Term', c: 'blue' }, { id: 'p2', n: 'Stats', term: 'Y1 - 1st Term', c: 'red' }], 'All'); A.deepEqual(m.map((x) => [x.id, x.nid, x.c]), [['x', 'p1', 'orange'], ['n-p2', 'p2', 'red']]); A(C.inTerm('Year 2, first semester', 'Y2 - 1st Term')); A(!C.inTerm('Y1 - 1st Term', 'Y2 - 1st Term')); A(C.inTerm('', 'Y2 - 1st Term'));
A.deepEqual(C.level(1840), { n: 4, in: 340, of: 500 });
console.log('logic ok');
