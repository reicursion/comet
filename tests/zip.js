// A tiny zip writer (no compression), to make a practice PowerPoint.
const zlib = require('zlib');
module.exports = (files) => {
  const front = [], list = []; let at = 0;
  for (const [n, t] of Object.entries(files)) {
    const name = Buffer.from(n), d = Buffer.from(t), h = Buffer.alloc(30), e = Buffer.alloc(46), sizes = (b, i) => { b.writeUInt32LE(zlib.crc32(d), i); b.writeUInt32LE(d.length, i + 4); b.writeUInt32LE(d.length, i + 8); b.writeUInt16LE(name.length, i + 12); };
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); sizes(h, 14); front.push(h, name, d); e.writeUInt32LE(0x02014b50, 0); e.writeUInt16LE(20, 6); sizes(e, 16); e.writeUInt32LE(at, 42); list.push(e, name); at += h.length + name.length + d.length;
  }
  const mid = Buffer.concat(list), end = Buffer.alloc(22), n = Object.keys(files).length; end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(n, 8); end.writeUInt16LE(n, 10); end.writeUInt32LE(mid.length, 12); end.writeUInt32LE(at, 16); return Buffer.concat([...front, mid, end]);
};
