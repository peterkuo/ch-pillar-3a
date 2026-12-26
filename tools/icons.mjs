// Custom minimalist stepped pillar 3a bars + Swiss cross accent icon for ch-pillar-3a (#f5f3ec & #d9a441 on #2f5746).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + r, Math.min(rx + rw - r, x));
  const cy = Math.max(ry + r, Math.min(ry + rh - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.03;
  // Three staggered vertical pillars (ascending steps) + subtle baseline + Swiss plus badge
  const bars = [
    { x: n * 0.20, y: n * 0.50, w: n * 0.14, h: n * 0.26, gold: false },
    { x: n * 0.43, y: n * 0.36, w: n * 0.14, h: n * 0.40, gold: false },
    { x: n * 0.66, y: n * 0.22, w: n * 0.14, h: n * 0.54, gold: true }
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x2f5746;
      // Baseline
      if (u >= n * 0.16 && u <= n * 0.84 && v >= n * 0.79 && v <= n * 0.825) {
        color = 0xf5f3ec;
      }
      // 3 staggered pillars
      for (const b of bars) {
        if (inRoundedRect(u, v, b.x, b.y, b.w, b.h, r)) {
          color = b.gold ? 0xd9a441 : 0xf5f3ec;
        }
      }
      // Minimalist Swiss cross mark top-left
      const cx = n * 0.27;
      const cy = n * 0.28;
      const arm = n * 0.065;
      const thick = n * 0.022;
      if ((Math.abs(u - cx) <= thick && Math.abs(v - cy) <= arm) ||
          (Math.abs(v - cy) <= thick && Math.abs(u - cx) <= arm)) {
        color = 0xf5f3ec;
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
