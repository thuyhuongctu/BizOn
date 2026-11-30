/* Triển khai bizonland.com từ kho công khai BizOn-site (đặc tả 013, câu chuyện 5, cách 2: kho BizOn riêng tư không cần Pro). Kiểm:
 * - workflow deploy: có secret SITE_DEPLOY_TOKEN thì đẩy sang thuyhuongctu/BizOn-site, chưa có thì deploy Pages như cũ
 *   (gộp trước không làm trang ngừng chạy); script được chép ra ngoài trước khi bước lọc xóa scripts/; không force-push;
 * - chạy thật script với một kho git trần cục bộ: lần đầu (kho trống) đẩy đủ tệp, có .nojekyll, giữ .well-known và CNAME,
 *   không mang .git của nguồn; lần hai không đổi thì không tạo commit; tệp bỏ khỏi trang thì bị xóa ở kho đích;
 *   tác giả commit là thuyhuongctu;
 * - có hướng dẫn từng bước cho chủ kho (tạo kho, token chỉ quyền Contents, secret, chuyển tên miền). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const wf = R('.github/workflows/deploy-pages.yml');
assert.match(wf, /SITE_DEPLOY_TOKEN: \$\{\{ secrets\.SITE_DEPLOY_TOKEN \}\}/, 'workflow đọc secret SITE_DEPLOY_TOKEN');
assert.ok(wf.indexOf('cp scripts/release/day-sang-kho-cong-khai.sh "$RUNNER_TEMP/"') < wf.indexOf('rm -rf .github .claude'), 'chép script ra ngoài trước khi xóa scripts/');
assert.match(wf, /github\.com\/thuyhuongctu\/BizOn-site\.git/, 'đẩy sang kho BizOn-site');
assert.match(wf, /- uses: actions\/upload-pages-artifact@v3\n\s+if: steps\.che-do\.outputs\.v == 'pages'/, 'chỉ tải gói Pages khi chưa có token');
assert.match(wf, /deploy:\n\s+needs: build\n\s+if: needs\.build\.outputs\.che-do == 'pages'/, 'job deploy Pages chỉ chạy khi chưa có token');
const sh = R('scripts/release/day-sang-kho-cong-khai.sh');
assert.doesNotMatch(sh + wf, /push[^\n]*(--force|-f\b)/, 'không force-push');
assert.match(R('docs/trien-khai-bizon-site.md'), /Contents: Read and write/, 'hướng dẫn tạo token chỉ có quyền Contents');
assert.match(R('docs/trien-khai-bizon-site.md'), /xóa \*Custom domain\* `bizonland\.com`/, 'hướng dẫn chuyển tên miền');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1025, 'sw.js tăng phiên bản');

// chạy thật với kho trần cục bộ
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));
const tran = path.join(tam, 'BizOn-site.git'), nguon = path.join(tam, 'trang');
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
git(['init', '-q', '--bare', tran], tam);
fs.mkdirSync(path.join(nguon, '.well-known'), { recursive: true }); fs.mkdirSync(path.join(nguon, '.git'));
fs.writeFileSync(path.join(nguon, 'index.html'), '<!doctype html>'); fs.writeFileSync(path.join(nguon, 'CNAME'), 'bizonland.com');
fs.writeFileSync(path.join(nguon, '.well-known/assetlinks.json'), '[]'); fs.writeFileSync(path.join(nguon, 'cu.js'), '1');
fs.writeFileSync(path.join(nguon, '.git/rac'), 'không được đẩy');
const chay = () => execFileSync('bash', [path.join(ROOT, 'scripts/release/day-sang-kho-cong-khai.sh'), nguon, tran, 'abc12345'], { encoding: 'utf8' });
chay();
const tep = () => git(['--git-dir', tran, 'ls-tree', '-r', '--name-only', 'main']).split('\n').sort();
assert.deepEqual(tep(), ['.nojekyll', '.well-known/assetlinks.json', 'CNAME', 'cu.js', 'index.html'], 'lần đầu: đủ tệp, có .nojekyll, không có .git của nguồn');
assert.equal(git(['--git-dir', tran, 'log', '-1', '--format=%an <%ae>', 'main']), 'thuyhuongctu <thuyhuongctu@gmail.com>', 'tác giả commit là thuyhuongctu');
assert.match(chay(), /không có gì để đẩy/, 'lần hai không đổi thì không tạo commit');
assert.equal(git(['--git-dir', tran, 'rev-list', '--count', 'main']), '1');
fs.rmSync(path.join(nguon, 'cu.js')); fs.writeFileSync(path.join(nguon, 'index.html'), '<!doctype html><title>v2</title>');
chay();
assert.ok(!tep().includes('cu.js') && git(['--git-dir', tran, 'rev-list', '--count', 'main']) === '2', 'tệp bỏ khỏi trang bị xóa ở kho đích, thêm một commit');
fs.rmSync(tam, { recursive: true, force: true });
console.log('trien-khai-kho-cong-khai: ok');
