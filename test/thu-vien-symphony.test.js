// Thư viện Sáng tạo, mục MV 3D: 12 ảnh của MV «The Symphony of Decisions (BizOn Land Anthem)», dựng trên cảnh Bến BizOn 3D.
// Mỗi ảnh phải tồn tại, là WebP 16:9, có tên/chú thích và bản tiếng Anh; ghi chú mục phải nhắc tên MV ở cả hai thứ tiếng.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('js/thu-vien-data.js'), ctx); vm.runInContext(read('js/thu-vien-data-en.js'), ctx);
const D = ctx.window.BZ_LIB, E = ctx.window.BZ_LIB_EN;
const sy = D.mv.filter(a => a[0].startsWith('mv3d/symphony-of-decisions/'));
assert.equal(sy.length, 12, 'phải đủ 12 ảnh The Symphony of Decisions');
for (const [f, ten, ghi] of sy) {
  const p = path.join(ROOT, 'assets', f); assert.ok(fs.existsSync(p), 'thiếu tệp assets/' + f);
  const b = fs.readFileSync(p); assert.ok(b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP', f + ' phải là WebP');
  assert.ok(b.length < 400 * 1024, f + ' nặng quá 400 KB');
  assert.ok(ten && /«The Symphony of Decisions»/.test(ghi), 'thiếu tên/chú thích: ' + f);
  assert.ok(E[f] && E[f][0] && /«The Symphony of Decisions»/.test(E[f][1]), 'thiếu bản tiếng Anh: ' + f);
}
assert.equal((read('js/thu-vien-clay.js').match(/«The Symphony of Decisions»/g) || []).length >= 2, true, 'ghi chú mục MV 3D chưa nhắc The Symphony of Decisions ở cả hai thứ tiếng');
assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(read('sw.js')) || [])[1] >= 1042, 'sw.js ≥ v1042');
console.log('thu-vien-symphony: ok (' + sy.length + ' ảnh)');
