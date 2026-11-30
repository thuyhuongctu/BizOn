'use strict';
// Trang Âm nhạc (am-nhac.html): mỗi nút phát MV (data-yt) có mã YouTube đúng 11 ký tự, poster WebP có thật,
// và có mục MV «Brand Passport» bản thế giới thu nhỏ 3D (đăng YouTube 04/11/2026).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const R = f => path.join(__dirname, '..', f);
const s = fs.readFileSync(R('am-nhac.html'), 'utf8');
const nut = [...s.matchAll(/<button type="button" data-yt="([^"]+)" aria-label="([^"]+)"(?: data-en-aria="([^"]+)")? style="background-image:url\('([^']+)'\)">/g)];
assert.ok(nut.length >= 8, 'phải có ít nhất 8 nút phát MV, thấy ' + nut.length);
const ma = new Set();
// 21/11/2026: mỗi nút có nhãn tiếng Anh cho trình đọc màn hình
assert.ok(nut.every(m => m[3]), 'nút MV nào cũng có data-en-aria');
for (const [, id, nhan, , poster] of nut) {
  assert.match(id, /^[A-Za-z0-9_-]{11}$/, 'mã YouTube sai: ' + id);
  assert.ok(!ma.has(id), 'mã YouTube trùng: ' + id); ma.add(id);
  assert.ok(nhan.length > 10, 'aria-label quá ngắn: ' + id);
  assert.match(poster, /^assets\/video\/[a-z0-9-]+-poster\.webp$/, 'poster phải là WebP: ' + poster);
  assert.ok(fs.existsSync(R(poster)) && fs.statSync(R(poster)).size > 10000, 'thiếu poster ' + poster);
}
// MV Brand Passport 3D: đúng mã, đúng poster, có liên kết về game, có bản tiếng Anh cho tiêu đề và mô tả
assert.ok(ma.has('Huf5fw858iQ'), 'thiếu MV Brand Passport 3D');
assert.ok(!ma.has('4Do7SZpc5pU'), 'còn mã MV Brand Passport cũ (trước hậu kỳ)');
assert.ok(s.includes("data-yt=\"Huf5fw858iQ\"") && s.includes("assets/video/mv-brand-passport-3d-v2-poster.webp"));
assert.match(s, /<h2 data-en="Music video «Brand Passport»">MV «Hộ chiếu thương hiệu»<\/h2>/);
assert.match(s, /href="ho-chieu-thuong-hieu.html"[^>]*>.*?data-en="Play the Brand Passport game"/, 'có liên kết về game Brand Passport (viên .clay-link)');
assert.ok(fs.existsSync(R('ho-chieu-thuong-hieu.html')));
// MV Durian Passport bản hoạt hình 3D (04/11/2026), cạnh bản lyric video
assert.ok(ma.has('4Y07yX8BARU') && !ma.has('d-LuG6_eAR4') && s.includes('assets/video/mv-durian-passport-3d-poster.webp'), 'thiếu MV Durian Passport 3D');
// 30/11/2026: video lyric tiếng Anh «Durian Passport» (Vy3dhR4ichs) đã bị người tải lên xóa trên YouTube → gỡ khỏi trang
assert.ok(!ma.has('Vy3dhR4ichs') && !s.includes('Vy3dhR4ichs'), 'đã gỡ video Durian Passport tiếng Anh bị xóa trên YouTube');
// 20/11/2026 tối: chị thay MV «Ngọn hải đăng soi đường» bằng bài mới «The Northern Shield» (link YouTube gửi sau) – Kho âm nhạc bỏ mục MV cũ
// 21/11/2026: chị gửi MV của bài mới, tên trên YouTube «Ngọn hải đăng soi đường» (The Northern Shield) – 8yottDb7Bg0
assert.ok(ma.has('8yottDb7Bg0') && s.includes('id="ngon-hai-dang"') && s.includes('assets/video/mv-ngon-hai-dang-soi-duong-v2-poster.webp'), 'có MV The Northern Shield trong Kho âm nhạc');
assert.ok(!ma.has('hGpwZgAsx2I') && !ma.has('sDI4m87s8Ss'), 'không còn hai bản MV cũ đã gỡ');
// 22/11/2026: chị gỡ MV Bến Phù Sa bản tranh sáp màu (ynmGb3GqUdU) khỏi album BizOn trên YouTube – Kho âm nhạc bỏ nút này, giữ bản 3D
assert.ok(!ma.has('ynmGb3GqUdU') && ma.has('LoIQxNs9ROo'), 'đã gỡ MV Bến Phù Sa tranh vẽ, còn bản 3D');
assert.ok(!s.includes('kể bằng hai MV') && !s.includes('in two music videos'), 'câu giới thiệu MV Bến Phù Sa không còn nói «hai MV»');
assert.ok(+(fs.readFileSync(R('sw.js'), 'utf8').match(/bizon-v(\d+)/) || [])[1] >= 955, 'sw.js ≥ v955');
console.log('am-nhac-mv: ' + nut.length + ' nút MV, poster và mã YouTube đều hợp lệ');
