// Minimal geometric Jeonse-Wolse conversion icon (opposing balance bars & exchange arrows).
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

function distToSeg(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

function isIconInk(nx, ny) {
  // Normalized coordinates in [0, 1] x [0, 1]
  const stroke = 0.042;
  // Upper arrow pointing right: shaft (0.24, 0.37) -> (0.74, 0.37), head -> (0.61, 0.25)
  const d1 = distToSeg(nx, ny, 0.24, 0.37, 0.74, 0.37);
  const d2 = distToSeg(nx, ny, 0.60, 0.24, 0.74, 0.37);
  const d3 = distToSeg(nx, ny, 0.60, 0.48, 0.74, 0.37);
  // Lower arrow pointing left: shaft (0.26, 0.63) -> (0.76, 0.63), head -> (0.40, 0.75)
  const d4 = distToSeg(nx, ny, 0.26, 0.63, 0.76, 0.63);
  const d5 = distToSeg(nx, ny, 0.40, 0.52, 0.26, 0.63);
  const d6 = distToSeg(nx, ny, 0.40, 0.76, 0.26, 0.63);
  // Subtle outer rounded frame
  const bx = Math.abs(nx - 0.5), by = Math.abs(ny - 0.5);
  const frame = Math.max(bx, by) > 0.40 && Math.max(bx, by) < 0.435;
  return Math.min(d1, d2, d3, d4, d5, d6) < stroke || frame;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      const ink = isIconInk(nx, ny);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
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
