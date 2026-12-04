// Kho riêng tư, phút GitHub Actions có giới hạn (30/11/2026: Actions bị chặn vì hết phút / lỗi thanh toán).
// Chỉ bốn workflow tự chạy: tests.yml (PR không nháp + hằng tuần), deploy-pages.yml (gộp vào main),
// supabase-student-login.yml (kiểm SQL khi đổi migration). 04/12/2026: supabase-backup.yml chỉ còn chạy tay, lịch hằng ngày
// chạy ở kho công khai thuyhuongctu/BizOn-Sao-Luu.
// Các workflow còn lại chỉ chạy tay (workflow_dispatch); tests.yml vẫn chạy mọi test/*.test.js.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const DIR = path.join(__dirname, '..', '.github', 'workflows');
const GIU = ['deploy-pages.yml', 'supabase-student-login.yml', 'tests.yml'];
const tuChay = [];
for (const f of fs.readdirSync(DIR).filter(f => /\.ya?ml$/.test(f))) {
  const s = fs.readFileSync(path.join(DIR, f), 'utf8');
  const m = s.match(/^on:\s*\n((?:[ \t#].*\n|\s*\n)*)/m); assert.ok(m, f + ': có khối on:');
  if (/^  (push|pull_request|pull_request_target|schedule|workflow_run):/m.test(m[1])) tuChay.push(f);
  else assert.match(m[1], /^  workflow_dispatch:/m, f + ': chạy tay được');
}
assert.deepEqual(tuChay.sort(), GIU, 'chỉ ba workflow tự chạy, còn lại chạy tay');
assert.match(fs.readFileSync(path.join(__dirname, '..', 'docs', 'BRANCH-POLICY.md'), 'utf8'), /workflow phụ chỉ chạy tay/);
assert.ok(+(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').match(/bizon-v(\d+)/) || [])[1] >= 1028, 'sw.js tăng phiên bản');
console.log('workflow-phu-chay-tay: ok');
