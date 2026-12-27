// The path: a module's cards sorted into topics, each one a stop. Nothing is locked, and a stop you finished stays finished.
// A module keeps the topics' order in tops, and each card its topic in p.
const tops = (d) => d?.tops || [], PLANETS = ['blue', 'teal', 'pink', 'orange', 'purple'], STEP = 92;
const stops = (d, all) => tops(d).map((n) => { const l = all.filter((c) => c.p === n); return { n, l, p: share(l), scope: `p:${d.id}/${n}` }; }).filter((x) => x.l.length);
const SORT = { busy: '', mod: '', msg: '' };
async function makePath(id) {
  const l = cards().filter((c) => c.mod === id); if (SORT.busy || !l.length) return; Object.assign(SORT, { busy: id, mod: id, msg: '' }); draw();
  try {
    const got = await sortTopics(l), now = Store.lists.cometDecks.get(id)?.cards || {}; Store.put('cometDecks', id, { tops: got.map((x) => x[0]), cards: Object.fromEntries(got.flatMap(([p, cs]) => cs.filter((c) => now[c.id]).map((c) => [c.id, { p }]))) }); play('make'); toast(`${titleOf(id)} has a path now`);
  } catch (e) { play('almost'); SORT.msg = (WHYNOT[e?.why] || WHYNOT.odd).replace('Your notes stay here, try', 'Try').replace('Your notes stay here. Try', 'Try').replace(' Your notes stay here.', '').replace('Making cards from notes', 'Gemini').replace(' You can still type cards yourself.', ''); } SORT.busy = ''; draw();
}
function Planet({ k, x, y, c }) {
  const v = `var(--${c})`, line = 'var(--bg)';
  if (k === 'done') return html`<g><circle cx=${x} cy=${y} r="28" fill=${v} stroke="none"/><path d=${`M${x - 20} ${y - 9}q20 9 40 0M${x - 25} ${y + 8}q25 11 50 0`} stroke=${line} stroke-opacity=".28" style="stroke-width:4"/><path d=${`M${x - 10} ${y + 1}l7 7 13-15`} stroke=${line} style="stroke-width:3.6"/></g>`;
  if (k === 'next') return html`<g><circle cx=${x} cy=${y} r="31" fill=${v} stroke="none"/><circle cx=${x - 10} cy=${y - 11} r="6" fill=${line} fill-opacity=".35" stroke="none"/><circle cx=${x + 12} cy=${y + 12} r="4" fill=${line} fill-opacity=".25" stroke="none"/><ellipse cx=${x} cy=${y} rx="47" ry="13" transform=${`rotate(-18 ${x} ${y})`} stroke="var(--ink)" style="stroke-width:2.6" stroke-dasharray="112 78" stroke-dashoffset="8"/><circle cx=${x + 44} cy=${y - 14} r="5" fill="var(--ink)" stroke="none"/></g>`;
  if (k === 'star') return html`<g><circle cx=${x} cy=${y} r="27" fill=${c ? v : line} stroke=${c ? 'none' : 'var(--edge)'} style="stroke-width:2"/><g transform=${`translate(${x - 14} ${y - 14}) scale(1.17)`}><path d=${I.star} stroke=${c ? line : 'var(--dim)'} fill=${c ? line : 'none'} style="stroke-width:1.7"/></g></g>`;
  return html`<g><circle cx=${x} cy=${y} r="27" fill=${`color-mix(in srgb,${v} 16%,var(--bg))`} stroke=${v} style="stroke-width:2" stroke-dasharray="5 5"/><circle cx=${x - 8} cy=${y - 7} r="4.500" fill=${v} fill-opacity=".45" stroke="none"/><circle cx=${x + 9} cy=${y + 8} r="3" fill=${v} fill-opacity=".45" stroke="none"/></g>`;
}
function Path({ d, all }) {
  const l = stops(d, all), loose = all.filter((c) => !tops(d).includes(c.p)).length, busy = SORT.busy === d.id, first = l.findIndex((x) => x.p < 100), msg = SORT.mod === d.id && SORT.msg;
  const sort = (t, main) => html`<div class="stack"><button class=${main ? 'main' : 'line'} data-snd="start" disabled=${!!SORT.busy} onClick=${() => makePath(d.id)}><${Icon} n="planet" c=${main ? null : 'pink'}/>${busy ? 'Sorting your cards…' : t}</button>${msg ? html`<p role="alert">${msg}</p>` : html`<small>Your cards go to Google's Gemini on its free plan, and Google may use what is sent. The cards and your memory of them don't change.</small>`}</div>`;
  if (!l.length) return html`<h2>Study this one topic at a time</h2><p>Comet can sort these ${many(all.length, 'card')} into topics, in the order that makes sense to learn them.</p>${sort('Make the path', true)}`;
  const X = [54, 100, 134, 100], pts = [...l, null].map((_, i) => [X[i % 4], 46 + i * STEP]), h = STEP * pts.length, line = pts.map(([x, y], i) => i ? `C${pts[i - 1][0]} ${pts[i - 1][1] + 46} ${x} ${y - 46} ${x} ${y}` : `M${x} ${y}`).join('');
  return html`<div class="path" style=${`height:${h}px`}><svg aria-hidden="true" width="230" height=${h} viewBox=${`0 0 230 ${h}`}><path d=${line} stroke="var(--edge)" style="stroke-width:3" stroke-dasharray="1 11"/>${l.map((x, i) => html`<${Planet} k=${x.p === 100 ? 'done' : i === first ? 'next' : ''} x=${pts[i][0]} y=${pts[i][1]} c=${PLANETS[i % 5]}/>`)}<${Planet} k="star" x=${pts.at(-1)[0]} y=${pts.at(-1)[1]} c=${first < 0 ? 'pink' : ''}/></svg>
    ${l.map((x, i) => { const got = x.l.filter((c) => c.r).length; return html`<button key=${x.n} class=${'stop' + (i === first ? ' next' : '')} style=${`top:${i * STEP}px;padding-left:${pts[i][0] + (i === first ? 62 : 44)}px`} data-snd="start" onClick=${() => startRound(x.scope, 'mixed')}><span>${x.n}</span><small>${many(x.l.length, 'card')}${got && got < x.l.length ? `, ${got} studied` : got ? ', done' : ''}</small></button>`; })}
    <button class="stop" style=${`top:${l.length * STEP}px;padding-left:${pts.at(-1)[0] + 44}px`} data-snd="start" onClick=${() => startRound('m:' + d.id, 'mixed')}><span>Module review</span><small>A bit of everything</small></button></div>${loose > 0 && html`<p>${loose === 1 ? 'One card has' : `${loose} cards have`} no topic yet.</p>${sort('Sort all cards again')}`}`;
}
