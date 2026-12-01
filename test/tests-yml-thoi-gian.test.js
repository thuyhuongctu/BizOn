// Bộ test đầy đủ (tests.yml) phải đủ thời gian chạy hết: 01/12/2026 có 346 tệp, lượt PR #1266 bị hủy đúng phút 75 khi đã xong 345/346.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const y = fs.readFileSync(path.join(__dirname, '..', '.github/workflows/tests.yml'), 'utf8');
const m = y.match(/^    timeout-minutes: (\d+)$/m);
assert.ok(m && +m[1] >= 90, 'job test có timeout-minutes ≥ 90 (đang ' + (m && m[1]) + ')');
console.log('tests-yml-thoi-gian: ok');
