// Chọn test liên quan cho PR (scripts/chon-test.mjs, 02/12/2026): tiết kiệm phút GitHub Actions khi kho riêng tư.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const { chonTest, CANH, TRAN } = await import('../scripts/chon-test.mjs');
  const T = { 'a.test.js': "read('lab/bo-do-tien-quyet.html')", 'b.test.js': "require('../js/man-hinh-lop-hoc-data.js')", 'c.test.js': 'khác',
    'third-party-notices.test.js': '', 'ci-gon.test.js': '', 'kho-rieng-tu.test.js': '', 'tests-yml-thoi-gian.test.js': '', 'chon-test.test.js': '' };
  const canh = CANH.slice().sort();
  assert.deepEqual(chonTest(['lab/bo-do-tien-quyet.html', 'sw.js'], T), ['a.test.js', ...canh].sort(), 'trang đổi → test nhắc tới trang; sw.js bỏ qua');
  assert.deepEqual(chonTest(['test/c.test.js'], T), ['c.test.js', ...canh].sort(), 'test đổi → chạy chính nó');
  assert.deepEqual(chonTest(['specs/019-x/spec.md', 'docs/a.md', 'README.md'], T), canh, 'chỉ đổi tài liệu → chỉ test canh');
  assert.equal(chonTest(['js/site-ui.js'], T), 'FULL', 'tệp dùng chung → bộ đầy đủ');
  assert.equal(chonTest(['css/bizon-clay.css'], T), 'FULL');
  assert.equal(chonTest(['.github/workflows/tests.yml'], T), 'FULL');
  const many = Object.fromEntries(Array.from({ length: TRAN + 5 }, (_, i) => ['t' + i + '.test.js', 'x/chung.js']));
  assert.equal(chonTest(['x/chung.js'], many), 'FULL', 'chọn quá ' + TRAN + ' tệp → bộ đầy đủ');
  // Workflow: PR chạy test liên quan, lịch tuần và chạy tay vẫn chạy bộ đầy đủ
  const y = fs.readFileSync(path.join(__dirname, '..', '.github/workflows/tests.yml'), 'utf8');
  assert.match(y, /fetch-depth: 2/, 'lấy 2 commit để so PR với nhánh đích');
  assert.match(y, /git diff --name-only HEAD\^1 HEAD/, 'so tệp đổi của PR');
  assert.match(y, /node scripts\/chon-test\.mjs/, 'gọi bộ chọn test');
  assert.match(y, /run: npm test/, 'vẫn có bước chạy bộ đầy đủ');
  assert.match(y, /github\.event_name != 'pull_request'/, 'lịch tuần và chạy tay: bộ đầy đủ');
  console.log('chon-test: ok');
})().catch(e => { console.error(e); process.exit(1); });
