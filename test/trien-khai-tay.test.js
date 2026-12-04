// Triển khai tay bizonland.com khi GitHub Actions của kho riêng tư bị chặn (04/12/2026): scripts/release/trien-khai-tay.sh
// phải lọc đúng như job «build» của .github/workflows/deploy-pages.yml (cùng danh sách thư mục/tệp bỏ đi, cùng danh sách
// tệp bắt buộc), dựng từ bản sạch origin/main và đẩy sang BizOn-site bằng day-sang-kho-cong-khai.sh. Không chạy đẩy thật.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sh = read('scripts/release/trien-khai-tay.sh'), wf = read('.github/workflows/deploy-pages.yml');
execFileSync('bash', ['-n', path.join(ROOT, 'scripts/release/trien-khai-tay.sh')]);
const dong = (s, re) => (s.match(re) || [''])[0].replace(/^\s+/, '');
const rmDir = /rm -rf \.github [^\n]*/, rmFile = /rm -f package\.json [^\n]*/, canCo = /for f in index\.html [^;]*;/;
for (const re of [rmDir, rmFile, canCo]) assert.equal(dong(sh, re), dong(wf, re), 'giống deploy-pages.yml: ' + dong(wf, re));
assert.ok(sh.includes('git archive origin/main') && sh.includes('sw-manifest.mjs') && sh.includes('khong-deploy.txt'), 'dựng từ origin/main, có sw-manifest, bỏ tệp không deploy');
assert.ok(sh.includes('day-sang-kho-cong-khai.sh') && sh.includes('BizOn-site.git'), 'đẩy sang kho công khai BizOn-site');
assert.ok(sh.includes('--thu'), 'có chế độ thử không đẩy');
assert.ok(!/push\s+(-f|--force)/.test(sh + read('scripts/release/day-sang-kho-cong-khai.sh')), 'không force-push');
assert.ok(read('docs/trien-khai-bizon-site.md').includes('trien-khai-tay.sh') && read('CLAUDE.md').includes('trien-khai-tay.sh'), 'tài liệu ghi cách triển khai tay');
console.log('trien-khai-tay: ok');
