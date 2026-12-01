// IE Lab (lab/ie-lab.js) và trang Toàn cầu – câu chữ (01/12/2026):
// 1. Cụm «FIP» ở kịch bản Đảo nhỏ (SIDS): không dịch máy «hình phạt quốc tế hóa cưỡng bức»; giữ thuật ngữ gốc tiếng Anh, kèm giải nghĩa tiếng Việt.
// 2. Nước cùng nhóm thể chế (Việt Nam – Trung Quốc – Ấn Độ; Singapore – Nhật Bản) dùng chung đường cong: nói rõ trên trang.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
for (const f of ['lab/ie-lab.js', 'global.html']) {
  const s = read(f);
  assert.ok(!/cưỡng bức/.test(s), f + ': không còn «cưỡng bức»');
  assert.ok(s.includes('FIP (Forced Internationalization Penalty – thiệt hại khi buộc phải quốc tế hóa sớm)'), f + ': giữ thuật ngữ gốc, kèm giải nghĩa');
}
assert.ok(read('lab/ie-lab.js').includes('bị buộc quốc tế hóa sớm còn tệ hơn'), 'lời Lumina khi giữ FSTS thấp');
assert.ok(+(read('sw.js').match(/const CACHE = 'bizon-v(\d+)'/) || [])[1] >= 1045, 'sw.js ≥ v1045');


// Nước cùng nhóm thể chế dùng chung đường cong: nói rõ để người học không tưởng biểu đồ bị đứng
const L = require('../lab/ie-lab.js');
assert.equal(L.ieCungNhom('cn', true), 'Cùng nhóm thể chế chuyển đổi với Việt Nam (nội địa), Ấn Độ: mô phỏng dùng chung một đường cong. Các nước khác nhau ở bối cảnh, không ở công thức.');
assert.ok(L.ieCungNhom('in', false).startsWith('Same transition-institutions group as Vietnam (domestic), China:'));
assert.ok(/với Singapore: .*riêng Singapore có thêm «lá chắn số»/.test(L.ieCungNhom('jp', true)));
assert.ok(/với Nhật Bản:/.test(L.ieCungNhom('sg', true)));
assert.equal(L.ieCungNhom('sids', true), '', 'SIDS không có nước cùng nhóm');
assert.equal(L.ieCungNhom('asia', true), '', 'mẫu gộp châu Á không phải một nước');
for (const id of ['vn', 'cn', 'in']) assert.equal(L.ipPerf(L.ieMarket(id), 30, 40, 40), L.ipPerf(L.ieMarket('vn'), 30, 40, 40), 'cùng nhóm thì cùng đường cong: ' + id);
console.log('ie-lab-chu: ok');
