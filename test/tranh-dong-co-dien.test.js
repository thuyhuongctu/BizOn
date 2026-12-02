// Đặc tả 018, PR 1 (02/12/2026): tệp tranh động dùng chung cho các cảnh three.js kiểu cũ (js/tranh-dong-co-dien.js).
// Kiểm hàm thuần: chọn tờ theo hướng so với máy quay (ngưỡng 0,27π / 0,73π như js/ben-bizon-tranh-dong.js), nhịp bước kẹp 0,6–1,7,
// chiều cao theo CAO_TRANH × 1,05, tờ «qua lại», đường dẫn tờ «-v2» và ảnh tĩnh có thật trên đĩa; không dùng mô hình có xương.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { core } = require('../js/tranh-dong-co-dien.js');
const src = R('js/tranh-dong-co-dien.js');
assert.ok(!/GLTFLoader|\.glb|import /.test(src), 'không module, không mô hình có xương');
assert.match(src, /prefers-reduced-motion/, 'tôn trọng giảm chuyển động');
assert.deepEqual(core.VAI, ['ceo', 'cfo', 'cmo', 'coo', 'sec']);
// máy quay ở +z (veMay = 0)
assert.equal(core.chonTo(Math.PI, 0).to, 'di-sau', 'quay lưng về máy quay → tờ sau');
assert.equal(core.chonTo(0, 0).to, 'di-truoc', 'nhìn về máy quay → tờ trước');
assert.deepEqual(core.chonTo(Math.PI / 2, 0), { to: 'di-ngang', lat: 1 }, 'đi sang phải → tờ ngang gốc');
assert.deepEqual(core.chonTo(-Math.PI / 2, 0), { to: 'di-ngang', lat: -1 }, 'đi sang trái → lật gương');
assert.equal(core.chonTo(Math.PI - Math.PI * 0.26, 0).to, 'di-sau', 'trong ngưỡng 0,27π vẫn là tờ sau');
assert.equal(core.chonTo(Math.PI - Math.PI * 0.28, 0).to, 'di-ngang', 'qua ngưỡng 0,27π thành tờ ngang');
assert.equal(core.chonTo(Math.PI * 0.26, 0).to, 'di-truoc', 'gần nhìn thẳng máy quay (lệch > 0,73π) → tờ trước');
assert.equal(core.nhip(1.15), 1); assert.equal(core.nhip(5), 1.7); assert.equal(core.nhip(0.1), 0.6, 'nhịp khung kẹp 0,6–1,7');
assert.equal(core.nhip(2.3 * 3.6, 1.15 * 3.6), 1.7, 'nhịp theo tốc độ chuẩn của cảnh');
assert.ok(Math.abs(core.caoCanh('ceo', 1) - 1.26) < 1e-9 && Math.abs(core.caoCanh('sec', 2) - 2.31) < 1e-9, 'chiều cao = CAO_TRANH × 1,05 × hệ số cảnh');
assert.deepEqual([0, 1, 2, 3, 4, 5].map(k => core.khungCua({ khung: 4, quaLai: true }, k)), [0, 1, 2, 3, 2, 1], 'tờ qua lại: 0…3 rồi 2, 1');
assert.deepEqual([3, 4, 5].map(k => core.khungCua({ khung: 4 }, k)), [3, 0, 1], 'tờ đi lặp vòng');
for (const v of core.VAI) {
  for (const t of ['dung', 'di-truoc', 'di-ngang', 'di-sau']) {
    const f = core.tep(v, t); assert.ok(fs.existsSync(path.join(ROOT, f + '.webp')) && fs.existsSync(path.join(ROOT, f + '.json')), f + ' có trên đĩa');
    const j = JSON.parse(R(f + '.json')); assert.equal(j.fps, t === 'dung' ? 8 : 24, f + ': fps');
  }
  assert.ok(fs.existsSync(path.join(ROOT, core.anhTinh(v))), core.anhTinh(v) + ' có trên đĩa');
  assert.ok(core.TEN[v].vi && core.TEN[v].en);
}
assert.equal(core.tep('cfo', 'dung', '../'), '../assets/character/tranh-dong/cfo-dung-v2', 'đường dẫn từ thư mục con');
assert.ok(R('sw.js').includes("'./js/tranh-dong-co-dien.js'"), 'sw.js lưu sẵn tệp chung');
console.log('tranh-dong-co-dien: đạt');
