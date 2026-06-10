/**
 * Generates brand PWA icons (no image library — pure zlib PNG encoder).
 * Green background (#0f5132) with a gold (#f3a712) rounded-square mark.
 * Output: frontend/public/icon-192.png, icon-512.png, apple-touch-icon.png
 *
 * Run from frontend/:  node scripts/gen-icons.js
 * Placeholder brand mark — replace with the real JB logo when available.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const GREEN = [0x0f, 0x51, 0x32];
const GOLD  = [0xf3, 0xa7, 0x12];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function makePng(size) {
  const r = size * 0.22;                 // corner radius of the gold tile
  const pad = size * 0.22;               // margin around the gold tile
  const x0 = pad, y0 = pad, x1 = size - pad, y1 = size - pad;

  const inRoundRect = (x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    // round the corners
    const cx = Math.min(Math.max(x, x0 + r), x1 - r);
    const cy = Math.min(Math.max(y, y0 + r), y1 - r);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r || (x >= x0 + r && x <= x1 - r) || (y >= y0 + r && y <= y1 - r);
  };

  // raw RGBA scanlines, each prefixed with filter byte 0
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0;
    for (let x = 0; x < size; x++) {
      const [R, G, B] = inRoundRect(x, y) ? GOLD : GREEN;
      const o = y * stride + 1 + x * 4;
      raw[o] = R; raw[o + 1] = G; raw[o + 2] = B; raw[o + 3] = 255;
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0; // 8-bit RGBA
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const outDir = path.resolve(__dirname, '..', 'public');
fs.mkdirSync(outDir, { recursive: true });
const targets = [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]];
for (const [name, size] of targets) {
  fs.writeFileSync(path.join(outDir, name), makePng(size));
  console.log(`✓ ${name} (${size}x${size})`);
}
console.log('Done →', outDir);
