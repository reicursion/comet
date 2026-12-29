// The refresher sheet of an exam: what you get wrong most often, on one page to read, print or keep in Obsidian.
// It counts first answers in rounds, and the questions you shaded wrong in this exam's practice tests. A question that is also a card counts with that card. Blanks don't count.
// Situations aren't made for one exam, so each question counts for the exams that cover its module or topic. A switch in Settings leaves them out.
function casesFor(t) {
  if (mine().nosit) return []; const names = new Set(topicsOf(t).map((x) => C.norm(x.n)));
  return papers().filter((p) => p.k === 'cases' && p.sub === t.sub).map((p) => { const [k, id] = [p.scope?.[0], p.scope?.slice(2).split('/')[0]], all = k === 't' ? id === t.id : (k === 'm' || k === 'p') && t.mods.includes(id); return { ...p, skip: (q) => !all && !names.has(C.norm(q.p)) }; });
}
function missedOf(t) {
  const list = within('t:' + t.id), by = new Map(), known = new Map(), add = (key, x) => { by.set(key, x); return x; };
  list.forEach((c) => { const x = add(c.id, { id: c.id, c, q: askOf(c), a: tellOf(c), y: c.y || '', p: topicName(c), n: C.missed(c), g: 0, of: c.r || 0 }); [c.m, C.plain(c.m)].forEach((s) => known.set(C.norm(s), x)); });
  [...papersOf(t.id), ...casesFor(t)].filter((p) => p.done).forEach((p) => p.qs.forEach((q, i) => {
    const mine_ = p.ans[i]; if (p.skip?.(q) || mine_ === undefined || mine_ === '') return; const k = C.norm(q.q), x = known.get(k) || add('q:' + k, { id: 'q:' + k, q: q.q, a: q.o ? q.o[q.a] : q.a, y: q.y || '', p: q.p || 'Practice tests', n: 0, g: 0, of: 0 }); known.set(k, x); x.of++;
    if (!C.graded(q, mine_)) x.n++; else if (p.guess?.[i]) x.g++;
  }));
  return [...by.values()].filter((x) => x.n || x.g).map((x) => ({ ...x, of: Math.max(x.of, x.n + x.g) })).sort((a, b) => (b.n + b.g) - (a.n + a.g) || (b.n + b.g) / b.of - (a.n + a.g) / a.of);
}
// "Most often" is at least half of the tries.
const often = (l) => l.filter((x) => (x.n + x.g) / x.of >= 0.5);
const byTopic = (l) => { const m = new Map(); l.forEach((x) => m.set(x.p, [...(m.get(x.p) || []), x])); return [...m]; };
const missWord = (x) => x.n && x.g ? `Missed ${x.n}, guessed ${x.g} of ${x.of}` : x.g ? `Guessed ${x.g} of ${x.of}` : `Missed ${x.n} of ${x.of}`;
// Each one is a folded question callout, so Obsidian hides the answer until you open it.
const asNote = (t, l) => `# ${t.n} refresher\n\n${subName(t.sub)}, ${say(today())}\n\n${byTopic(l).map(([n, xs]) => `## ${n}\n\n${xs.map((x) => { const [first, ...more] = x.q.split('\n'); return [`> [!question]- ${first}`, ...more, '', ...x.a.split('\n'), ...(x.y ? ['', `*Why:* ${x.y}`] : []), '', missWord(x)].map((s, i) => i ? ('> ' + s).trimEnd() : s).join('\n'); }).join('\n\n')}`).join('\n\n')}\n`;

function Refresh({ id }) {
  const t = test(id); if (!t) return html`<div class="page"><${Top} t="Refresher sheet"/><p>This one was deleted.</p></div>`; const all = missedOf(t), most = often(all), l = S.miss === 'all' ? all : most;
  return html`<div class="page refresh"><${Top} t="Refresher sheet" id=${t.sub} sub=${`${t.n}, ${subName(t.sub)}`}/>
    ${!all.length ? html`<p>Nothing here yet. What you get wrong in rounds${mine().nosit ? '' : ', Situations'} and practice tests for this exam is collected here.</p>` : html`<div class="noprint stack"><${Pick} l="Which ones" now=${S.miss || 'most'} on=${(miss) => set({ miss })} of=${[['most', `Missed most, ${most.length}`], ['all', `All missed, ${all.length}`]]}/><div class="sheetgo"><button class="main" data-snd="open" disabled=${!l.length} onClick=${() => print()}><${Icon} n="note"/>Print or save as PDF</button><button class="line" data-snd="save" disabled=${!l.length} onClick=${() => saveFile(`${t.n} refresher`.replace(/[\\/:*?"<>|#^[\]]/g, '') + '.md', asNote(t, l), 'text/markdown')}>Save for Obsidian</button></div></div>
    ${l.length ? byTopic(l).map(([n, xs]) => html`<section key=${n}><h2>${n}</h2><div class="fresh">${xs.map((x) => html`<article key=${x.id}><div class="kq"><${Rich} s=${x.q}/></div>${x.c && html`<${Front} c=${x.c}/><${Front} c=${x.c} side/>`}<div><${Rich} s=${x.a}/></div>${x.y && html`<div class="whyline"><${Rich} s=${x.y}/></div>`}<small>${missWord(x)}</small></article>`)}</div></section>`) : html`<p>You get all of these right at least half of the time now. <b>All missed</b> still has them.</p>`}`}</div>`;
}
