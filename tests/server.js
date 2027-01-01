// Serves web/public like the real site does, with the same headers, for a practice database on this computer.
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../web/public');
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, '../web/firebase.json'))).hosting.headers, [headers, frame] = rules.map((r) => Object.fromEntries(r.headers.map((h) => [h.key, h.value]))); // everything, then the page a note is drawn in
headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace("connect-src 'self'", "connect-src 'self' http://localhost:9099 http://localhost:8080 ws://localhost:8080");
const type = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', css: 'text/css', png: 'image/png', woff2: 'font/woff2' };
module.exports = (port, extra = {}) => new Promise((ok) => { const s = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u); if (typeof extra[u] === 'function') return r.writeHead(200, { ...headers, 'Content-Type': 'text/javascript' }).end(extra[u]()); if (extra[u]) return r.writeHead(200, { ...headers, 'Content-Type': 'application/json' }).end(JSON.stringify(extra[u]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { ...(u === '/note-view.html' ? frame : headers), 'Content-Type': type[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(port, () => ok(s)); });
