// Video «Đường ngắn nhất đi qua Singapore» – bản tiếng Việt bằng giọng tác giả (03/12/2026): chị thu 13 câu, em dựng lại
// bằng scripts/video/dung-cang-cai-mep.mjs --giong vi-giong-chi --phien v2. Tệp mới hậu tố -v2, không ghi đè bản giọng máy.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => path.join(ROOT, f), read = f => fs.readFileSync(R(f), 'utf8'), size = f => fs.statSync(R(f)).size;
const dur = f => { try { return parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', R(f)], { encoding: 'utf8' })); } catch (e) { return null; } };

// giọng nguồn: 13 câu của tác giả, bản giọng máy cũ vẫn còn
const src = fs.readdirSync(R('assets/video/src/cang-cai-mep/vi-giong-chi')).filter(f => /^\d\d\.mp3$/.test(f)).sort();
assert.deepEqual(src, Array.from({ length: 13 }, (_, i) => String(i + 1).padStart(2, '0') + '.mp3'), 'đủ 13 câu giọng tác giả 01…13');
assert.equal(fs.readdirSync(R('assets/video/src/cang-cai-mep/vi')).filter(f => /^\d\d\.mp3$/.test(f)).length, 13, 'giọng máy cũ giữ nguyên');
for (const f of ['assets/video/cang-cai-mep-vi.mp4', 'assets/video/cang-cai-mep-vi-720p.mp4', 'assets/video/subs/cang-cai-mep-vi.vi.vtt'])
  assert.ok(fs.existsSync(R(f)), 'bản cũ giữ trong kho (không ghi đè): ' + f);
// thành phẩm v2
for (const f of ['assets/video/cang-cai-mep-vi-v2.mp4', 'assets/video/cang-cai-mep-vi-v2-720p.mp4']) {
  const head = fs.readFileSync(R(f)).subarray(0, 64 * 1024).toString('latin1');
  assert.ok(head.includes('moov') && head.includes('avc1') && head.includes('mp4a'), f + ': H.264 + AAC, faststart');
}
assert.ok(size('assets/video/cang-cai-mep-vi-v2-720p.mp4') < size('assets/video/cang-cai-mep-vi-v2.mp4') * 0.7, 'bản 720p nhẹ hơn nhiều');
assert.ok(size('assets/video/cang-cai-mep-vi-v2-720p.mp4') < 12e6, 'bản 720p dưới 12 MB');
const d = dur('assets/video/cang-cai-mep-vi-v2-720p.mp4');
if (d !== null) assert.ok(d > 85 && d < 98, 'dài khoảng 91 giây theo giọng tác giả: ' + d);
for (const l of ['vi', 'en']) {
  const v = read(`assets/video/subs/cang-cai-mep-vi-v2.${l}.vtt`);
  assert.ok(v.startsWith('WEBVTT') && (v.match(/-->/g) || []).length === 13, `phụ đề v2 ${l}: đủ 13 câu`);
}
assert.ok(read('assets/video/subs/cang-cai-mep-vi-v2.vi.vtt').includes('Còn khi cảng tắc, đường nào ngắn nhất, là đội bạn chọn.'), 'phụ đề VI có câu kết');
// trang Hướng dẫn dùng bản v2 cho tiếng Việt, bản tiếng Anh giữ nguyên
const hd = read('huong-dan.html');
assert.ok(hd.includes("portVid:'assets/video/cang-cai-mep-vi-v2-720p.mp4'") && hd.includes("portSub:'assets/video/subs/cang-cai-mep-vi-v2.vi.vtt'"), 'Hướng dẫn VI dùng bản giọng tác giả');
assert.ok(hd.includes("portVid:'assets/video/cang-cai-mep-en-720p.mp4'"), 'Hướng dẫn EN giữ bản tiếng Anh');
assert.ok(hd.includes('91 giây, giọng đọc của tác giả'), 'mô tả độ dài mới');
// ghi nguồn, không đưa bản không dùng lên web, script có tùy chọn giọng
assert.ok(/giọng thật của tác giả/.test(read('THIRD-PARTY-NOTICES.md')), 'THIRD-PARTY-NOTICES ghi giọng tác giả');
const kd = read('scripts/release/khong-deploy.txt').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
assert.ok(kd.includes('assets/video/cang-cai-mep-vi-720p.mp4') && kd.includes('assets/video/cang-cai-mep-vi-v2.mp4') && !kd.includes('assets/video/cang-cai-mep-vi-v2-720p.mp4'), 'không deploy bản cũ và bản 1080p, giữ bản 720p v2');
const sc = read('scripts/video/dung-cang-cai-mep.mjs');
assert.ok(sc.includes("arg('--giong')") && sc.includes("arg('--phien')"), 'script dựng có --giong, --phien');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1068, 'sw.js ≥ v1068');
console.log('video-cang-cai-mep-giong-chi: ok');
