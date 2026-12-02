/* Bộ hồ sơ Microsoft Store (30/11/2026, docs/microsoft-store.md): manifest đủ cho PWABuilder (ảnh chụp ngang/dọc đúng
 * kích thước, danh mục, hướng xoay dùng được trên máy tính), 5 ảnh 1920×1080 để tải lên Partner Center, và câu chữ trang
 * Store khớp phạm vi miễn phí của đặc tả 013 (không hứa miễn phí cho cả app, ghi mã lớp từ 02/12/2026, dữ liệu chỉ gửi
 * khi có mã lớp). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Kích thước ảnh đọc thẳng từ phần đầu tệp (không cần thư viện)
function pngSize(buf) { assert.equal(buf.toString('ascii', 1, 4), 'PNG'); return [buf.readUInt32BE(16), buf.readUInt32BE(20)]; }
function webpSize(buf) {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF'); assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  throw new Error('WebP lạ: ' + kind);
}

// --- manifest ---
const m = JSON.parse(read('manifest.webmanifest'));
assert.notEqual(m.orientation, 'portrait', 'không khóa dọc: Windows và màn hình ngang cần xoay tự do');
assert.ok(['any', 'natural', undefined].includes(m.orientation));
assert.ok(Array.isArray(m.categories) && m.categories.includes('education'), 'danh mục education');
assert.ok(m.id && m.start_url && m.display === 'standalone' && m.name && m.short_name && m.description, 'trường bắt buộc của PWABuilder');
assert.ok(m.icons.some(i => i.sizes === '512x512' && (i.purpose || 'any').includes('any')) && m.icons.some(i => (i.purpose || '').includes('maskable')), 'biểu tượng 512 và maskable');
const wide = m.screenshots.filter(s => s.form_factor === 'wide'), narrow = m.screenshots.filter(s => s.form_factor === 'narrow');
assert.ok(wide.length >= 3 && narrow.length >= 3, 'ít nhất 3 ảnh ngang, 3 ảnh dọc');
for (const s of m.screenshots) {
  const f = path.join(ROOT, s.src); assert.ok(fs.existsSync(f), 'có tệp ' + s.src);
  const buf = fs.readFileSync(f), [w, h] = s.type === 'image/webp' ? webpSize(buf) : pngSize(buf);
  assert.equal(w + 'x' + h, s.sizes, s.src + ': kích thước khớp «sizes»');
  assert.ok(s.form_factor === 'wide' ? w > h : h > w, s.src + ': đúng chiều ' + s.form_factor);
  assert.ok(buf.length < 200 * 1024, s.src + ': nhẹ (< 200 KB) vì tải về khi cài');
  assert.ok(s.label && s.label.length > 10, s.src + ': có nhãn mô tả');
}

// --- ảnh tải lên Partner Center (≥ 1366×768, PNG) ---
const dir = path.join(ROOT, 'docs/ms-store-assets'), shots = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
assert.ok(shots.length >= 4 && shots.length <= 10, 'Store nhận 1–10 ảnh; bộ hồ sơ có ' + shots.length);
for (const f of shots) { const [w, h] = pngSize(fs.readFileSync(path.join(dir, f))); assert.ok(w >= 1366 && h >= 768 && w > h, f + ': ảnh ngang ≥ 1366×768'); }

// --- câu chữ trang Store ---
const doc = read('docs/microsoft-store.md');
for (const f of shots) assert.ok(doc.includes(f), 'hướng dẫn liệt kê ' + f);
assert.match(doc, /https:\/\/bizonland\.com\/chinh-sach\.html/, 'URL chính sách quyền riêng tư');
assert.match(doc, /storedeveloper\.microsoft\.com/, 'lối đăng ký miễn phí cho cá nhân');
assert.match(doc, /Gói Khám phá/); assert.match(doc, /02\/12\/2026/); assert.match(doc, /2 December 2026/);
assert.match(doc, /mã lớp/); assert.match(doc, /class code/);
assert.match(doc, /Khi nhập mã lớp, kết quả từng vòng được gửi cho giảng viên/, 'khai dữ liệu đúng: chỉ gửi khi có mã lớp');
assert.doesNotMatch(doc, /hoàn toàn miễn phí|miễn phí hoàn toàn|completely free|100% free|Không thu thập dữ liệu\./i, 'không hứa miễn phí cho cả app, không nói sai về dữ liệu');
assert.match(doc, /Cố vấn học tập Lumina[^.]*theo luật/, 'Lumina là cố vấn chạy theo luật (hiến chương II)');

// --- deploy: ảnh manifest được đưa lên web, ảnh Store thì không ---
const dep = read('.github/workflows/deploy-pages.yml');
assert.match(dep, /rm -rf [^\n]*\bdocs\b/, 'docs/ không lên web');
assert.doesNotMatch(dep, /rm -rf [^\n]*\bassets\b/, 'assets/ (ảnh manifest) lên web');

console.log('microsoft-store: ok');
