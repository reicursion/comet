// Opens without internet, keeps what was answered, and moves to a newer version by itself.
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), server = require('./server.js');
(async () => {
  let name = 'comet-1'; const sw = fs.readFileSync(path.join(__dirname, '../web/public/sw.js'), 'utf8'), s = await server(5057, { '/config.json': { projectId: 'demo-life', apiKey: 'fake', appId: '1:1:web:1' }, '/sw.js': () => sw.replace(/NAME = 'comet-[^']*'/, `NAME = '${name}'`) });
  const b = await chromium.launch(), ctx = await b.newContext(), p = await ctx.newPage(); p.setDefaultTimeout(15000);
  try {
    await p.goto('http://localhost:5057'); await p.getByLabel('Email').fill('off@example.com'); await p.getByLabel('Password').fill('secret1'); await p.getByRole('button', { name: "I don't have one yet" }).click(); await p.getByRole('button', { name: 'Create account' }).click(); await p.getByText('Make your first cards').waitFor();
    await p.evaluate(() => { Store.put('subjects', 's', { n: 'Stats', t: 1 }); Store.put('cometDecks', 'd', { sub: 's', n: '1. Means', o: 1, cards: { a: { t: 'Mean', m: 'The average' }, b: { t: 'Mode', m: 'The most common' } } }); }); await p.waitForFunction(() => !Store.busy()); await p.waitForFunction(() => caches.keys().then((k) => k.includes('comet-1'))); await p.evaluate(() => navigator.serviceWorker.ready);
    s.closeAllConnections(); s.close(); await ctx.setOffline(true); await p.reload(); await p.getByText('Stats').first().waitFor(); console.log('ok  opens offline');
    await p.evaluate(() => { startRound('m:d', 'cards'); rate(3); rate(3); }); await p.getByText('Round done').waitFor(); await p.waitForTimeout(400); await p.reload(); await p.waitForFunction(() => Store.state === 'ready' && mine().xp === 20); console.log('ok  a round offline is kept');
    await ctx.setOffline(false); const s2 = await server(5057, { '/config.json': { projectId: 'demo-life', apiKey: 'fake', appId: '1:1:web:1' }, '/sw.js': () => sw.replace(/NAME = 'comet-[^']*'/, `NAME = 'comet-2'`) });
    await p.goto('http://localhost:5057/#'); await p.reload(); await p.waitForFunction(() => caches.keys().then((k) => k.length === 1 && k[0] === 'comet-2')); await p.getByText('Stats').first().waitFor(); assert.equal(await p.evaluate(() => mine().xp), 20); console.log('ok  moves to a newer version by itself'); s2.closeAllConnections(); s2.close();
  } catch (e) { console.log(e, await p.evaluate(() => ({ st: Store.state, xp: mine(), kept: Store.kept(), busy: Store.busy(), n: cards().length }))); process.exitCode = 1; } await b.close(); s.close(); process.exit();
})();
