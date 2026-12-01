// Văn phòng đội Bến Phù Sa (01/12/2026): bỏ bục «CEO MINH LONG» dưới chân CEO cho giống các bạn khác trong «Gặp cả đội».
// Ảnh gốc bps-ceo.webp giữ nguyên; trang dùng bản mới bps-ceo-v2.webp (cắt sát chân), kích thước và tỉ lệ (tl) khớp ảnh.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function webpSize(f) {   // VP8X / VP8 / VP8L
  const b = fs.readFileSync(path.join(ROOT, f)), t = b.toString('ascii', 12, 16);
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const OLD = 'assets/character/van-phong/bps-ceo.webp', NEW = 'assets/character/van-phong/bps-ceo-v2.webp';
assert.deepEqual(webpSize(OLD), [448, 720], 'ảnh gốc vẫn còn, không bị ghi đè');
const [w, h] = webpSize(NEW);
assert.ok(h < 700, 'ảnh mới đã cắt phần bục (cao ' + h + ' px)');
const s = read('van-phong-ben-phu-sa.html');
assert.ok(!s.includes('bps-ceo.webp'), 'trang không còn dùng ảnh có bục');
assert.equal((s.match(/bps-ceo-v2\.webp/g) || []).length, 3, 'thẻ nhân vật, hàng «Gặp cả đội» và văn phòng 3D đều dùng ảnh mới');
assert.equal((s.match(new RegExp('bps-ceo-v2\\.webp"[^>]*width="' + w + '" height="' + h + '"', 'g')) || []).length, 2, 'width/height khớp ảnh mới');
assert.ok(s.includes('"anh": "' + NEW + '", "tl": ' + Math.round(w / h * 1e4) / 1e4), 'văn phòng 3D: tỉ lệ khớp ảnh mới');
assert.ok(read('scripts/van-phong/tao-trang.py').includes("nguoi('ceo', 'bps-ceo-v2',"), 'script tạo trang cũng dùng ảnh mới');
assert.ok(+(read('sw.js').match(/const CACHE = 'bizon-v(\d+)'/) || [])[1] >= 1049, 'sw.js ≥ v1049');
console.log('ceo-bo-buc: ok');
