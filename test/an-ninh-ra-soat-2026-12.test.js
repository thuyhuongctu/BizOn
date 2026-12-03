/* Rà an ninh 03/12/2026 (docs/an-ninh/ra-soat-2026-12-03.md): giữ các chỗ đã sửa không quay lại.
 * - SEC-004: instructor-grading.html – esc() thoát đủ 5 ký tự (giá trị từ tệp JSON nằm trong data-*="…");
 * - SEC-005: CSV giảng viên – ô chữ bắt đầu bằng = + - @ (sinh viên gõ) có dấu ' phía trước để Excel không chạy công thức;
 *   số âm giữ nguyên (js/bizon-grading.js caseTaskCsv, Bang Giao Vien.dc.html csv);
 * - SEC-001, SEC-002: kiểm ở test/cong-giay-phep.test.js và test/sql/giay_phep_smoke.sql. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';

// SEC-004: chạy đúng hàm esc() của trang
{ const src = R('instructor-grading.html'), m = /function esc\(s\) \{[\s\S]*?\n {4}\}\);\n {2}\}/.exec(src);
  assert.ok(m, 'instructor-grading.html: có hàm esc()');
  const esc = new Function(m[0] + '; return esc;')();
  assert.equal(esc('x" autofocus onfocus="alert(1)'), 'x&quot; autofocus onfocus=&quot;alert(1)', 'esc thoát dấu "');
  assert.equal(esc("a'b<c>&"), 'a&#39;b&lt;c&gt;&amp;', "esc thoát ' < > &");
  assert.equal(esc(null), '', 'esc(null) rỗng'); }

// SEC-005 (tĩnh): CSV trang Bảng giáo viên có chặn công thức
{ const g = R('Bang Giao Vien.dc.html');
  assert.match(g, /const esc=v=>\{let t=String\(v\);if\(\/\^\[\\t\\r\\n \]\*\[=\+\\-@\]\/\.test\(t\)&&!\/\^-\?\\d\+\(\\\.\\d\+\)\?\$\/\.test\(t\)\)t="'"\+t;/, 'Bang Giao Vien: CSV chặn công thức, giữ số âm'); }

// SEC-005 (chạy thật): caseTaskCsv của trang Giảng viên
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), page = await b.newPage();
  await page.setContent(`<script src="${BASE}/js/case-task-data.js"></script><script src="${BASE}/js/bizon-grading.js"></script>`);
  await page.waitForFunction(() => window.BizOnInstructorPage && window.BizOnCaseTaskData, null, { timeout: 20000 });
  const lines = await page.evaluate(() => { HTMLAnchorElement.prototype.click = function () {}; return BizOnInstructorPage.caseTaskCsv('KT-TEST', [
    { student_email: 'a@b.vn', team_name: '=HYPERLINK("http://x","bấm")', phase: 'pre', form: 'A', duration_s: 60, updated_at: '2026-12-03T00:00:00Z',
      answers: { version: 'ct-v1', items: [{ id: 'u1', mech: 'uppsala', choice: 'b', why: '+1 vì rẻ' }, { id: 'o1', mech: 'outsidership', choice: 'a', why: '@lệnh' }, { id: 'u2', mech: 'uppsala', choice: 'a', why: '-5' }] } }]); });
  const c = lines.slice(1).map(l => l.split(',')[2] + ' | ' + l);
  assert.ok(lines[1].includes(`"'=HYPERLINK(""http://x"",""bấm"")"`), 'tên đội bắt đầu bằng = có dấu \' phía trước: ' + c[0]);
  assert.ok(lines[1].includes(",'+1 vì rẻ,"), 'lý do bắt đầu bằng + có dấu \'');
  assert.ok(lines[2].includes(",'@lệnh,"), 'lý do bắt đầu bằng @ có dấu \'');
  assert.ok(lines[3].includes(',-5,'), 'số âm thuần giữ nguyên');
  await b.close();
  console.log('an-ninh-ra-soat-2026-12: đạt');
})().catch(e => { console.error(e); process.exit(1); });
