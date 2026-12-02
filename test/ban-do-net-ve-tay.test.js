// Bản đồ tiên quyết (lab/bo-do-tien-quyet.html): đường nối như vẽ tay bằng Rough.js (02/12/2026).
// - nạp js/vendor/rough.min.js (Rough.js 4.6.6, MIT), sw.js lưu sẵn tệp này;
// - 10 đường nối đều vẽ tay (nhiều nét trong một đường), vẫn giữ trạng thái cam/xanh khi chọn ô;
// - hạt giống cố định: bấm chọn rồi bỏ chọn, nét không đổi (không rung);
// - không nạp được Rough.js: vẫn đủ 10 đường cong mềm, không lỗi JS.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const { chromium } = require('playwright');
assert.match(read('js/vendor/rough.min.js').slice(0, 200), /Rough\.js 4\.6\.6/);
assert.ok(read('lab/bo-do-tien-quyet.html').includes('<script src="../js/vendor/rough.min.js" defer></script>'));
const sw = read('sw.js');
assert.ok(sw.includes("'./js/vendor/rough.min.js'"), 'sw.js lưu sẵn rough.min.js');
assert.ok(+(sw.match(/const CACHE = 'bizon-v(\d+)'/) || [])[1] >= 1058, 'sw.js ≥ v1058');

(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async block => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    if (block) await p.route(/rough\.min\.js/, r => r.abort());
    await p.goto(BASE + '/lab/bo-do-tien-quyet.html', { waitUntil: 'load' });
    await p.waitForFunction(() => document.querySelectorAll('#links path.pq-edge').length === 10);
    await p.waitForTimeout(1300);
    return { c, p };
  };
  try {
    const { c, p } = await open(false);
    const edges = () => p.$$eval('#links path.pq-edge', ps => ps.map(e => ({ cls: e.getAttribute('class'), d: e.getAttribute('d') })));
    const e1 = await edges();
    assert.equal(e1.length, 10);
    assert.ok(e1.every(e => /ve-tay/.test(e.cls)), 'mọi đường có lớp ve-tay');
    assert.ok(e1.every(e => (e.d.match(/M/g) || []).length >= 2), 'mỗi đường vẽ bằng nhiều nét (nét tay)');
    await p.click('.pq-node[data-id="an-toan"]');
    assert.equal(await p.locator('#links path.pq-edge.on').count(), 5, 'vẫn sáng 5 đường dẫn tới ô đang chọn');
    await p.click('.pq-node[data-id="an-toan"]');
    const e2 = await edges();
    assert.deepEqual(e2.map(e => e.d), e1.map(e => e.d), 'chọn rồi bỏ chọn: nét không đổi (hạt giống cố định)');
    await c.close();
    const f = await open(true);
    const e3 = await f.p.$$eval('#links path.pq-edge', ps => ps.map(e => e.getAttribute('class')));
    assert.equal(e3.length, 10, 'không có Rough.js: vẫn đủ 10 đường');
    assert.ok(e3.every(x => !/ve-tay/.test(x)), 'không có Rough.js: đường cong mềm');
    await f.c.close();
  } finally { await b.close(); }
  assert.deepEqual(errs, []);
  console.log('ban-do-net-ve-tay: ok');
})().catch(e => { console.error(e); process.exit(1); });
