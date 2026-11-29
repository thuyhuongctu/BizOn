/* Chuẩn bị chuyển kho BizOn sang riêng tư (đặc tả 013, câu chuyện 5; Hương chọn «khóa kho hai bước» ngày 29/11/2026). Kiểm:
 * - các tệp được đưa lên web (bỏ thư mục mà deploy-pages.yml bỏ) không còn liên kết tới github.com/thuyhuongctu/BizOn,
 *   trừ tệp thuộc hồ sơ bản quyền chưa được sửa (game.html, classic-home.html, doi-ngu.html) và bản dựng kt330h/ của kho khác;
 * - liên kết sang kho tài liệu công khai BizOn-nghien-cuu chỉ trỏ tới tệp có trong scripts/release/tai-lieu-cong-khai.txt,
 *   và mọi tệp trong danh sách có thật; script chép tài liệu chạy được;
 * - bản deploy bỏ specs/, .specify/, CLAUDE.md (chạy đúng bước «Chỉ giữ tệp của trang» trên một bản sao tạm);
 * - bộ test đầy đủ không chạy trên PR nháp, không chạy lại sau mỗi lần gộp vào main, có hủy lượt cũ;
 * - câu chữ không còn hứa «phát triển công khai trên GitHub», «bấm tên tệp để mở trên GitHub». */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// 1. Liên kết tới kho
const BO = new Set(['.git', '.github', '.claude', 'docs', 'test', 'scripts', 'supabase', 'android', 'play-store', 'config', 'release', 'design', 'node_modules', 'specs', '.specify', 'kt330h']);
const NGOAI_LE = new Set(['game.html', 'classic-home.html', 'doi-ngu.html']);   // hồ sơ bản quyền: sửa ở Giai đoạn 3
const tep = [];
(function di(d) {
  for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const p = d ? d + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!BO.has(p.split('/')[0])) di(p); }
    else if (/\.(html|js|mjs|json|webmanifest|css|xml|txt)$/.test(e.name)) tep.push(p);
  }
})('');
const KHO = /github\.com\/thuyhuongctu\/BizOn(?![-\w])/;
const con = tep.filter(f => !NGOAI_LE.has(f) && KHO.test(R(f)));
assert.deepEqual(con, [], 'còn liên kết tới kho BizOn: ' + con.join(', '));
for (const f of NGOAI_LE) assert.ok(KHO.test(R(f)), f + ': tệp hồ sơ giữ nguyên (không sửa trong đợt khóa)');

const ds = R('scripts/release/tai-lieu-cong-khai.txt').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
for (const f of ds) assert.ok(fs.existsSync(path.join(ROOT, f)), 'danh sách tài liệu công khai: thiếu ' + f);
const NC = /github\.com\/thuyhuongctu\/BizOn-nghien-cuu\/(?:blob|tree)\/main\/([^"'&\s)<\\]+)/g;
let soLienKet = 0;
for (const f of tep) for (const m of R(f).matchAll(NC)) {
  const p = decodeURIComponent(m[1]); soLienKet++;
  assert.ok(ds.includes(p) || ds.some(x => x.startsWith(p + '/')), f + ': trỏ tới ' + p + ' không có trong danh sách tài liệu công khai');
}
assert.ok(soLienKet >= 15, 'các trang nghiên cứu trỏ sang kho tài liệu công khai (' + soLienKet + ' liên kết)');
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
execSync('bash scripts/release/dong-bo-tai-lieu-cong-khai.sh ' + JSON.stringify(tam), { cwd: ROOT, stdio: 'pipe' });
for (const f of ds) assert.ok(fs.existsSync(path.join(tam, f)), 'script chép ' + f);
fs.rmSync(tam, { recursive: true, force: true });

// 2. Bản deploy bỏ specs/, .specify/, CLAUDE.md
const wf = R('.github/workflows/deploy-pages.yml');
const buoc = wf.slice(wf.indexOf('- name: Chỉ giữ tệp của trang'), wf.indexOf('- uses: actions/upload-pages-artifact'));
const rm = buoc.split('\n').filter(l => /^\s+rm -(rf|f) /.test(l)).map(l => l.trim());
assert.equal(rm.length, 2, 'bước «Chỉ giữ tệp của trang» có hai lệnh rm');
const ban = fs.mkdtempSync(path.join(os.tmpdir(), 'deploy-'));
for (const d of ['specs/x', '.specify/memory', 'docs', 'supabase', '.github']) fs.mkdirSync(path.join(ban, d), { recursive: true });
for (const f of ['CLAUDE.md', 'index.html', 'specs/x/spec.md', '.specify/memory/constitution.md', 'package.json']) fs.writeFileSync(path.join(ban, f), 'x');
execSync(rm.join('\n'), { cwd: ban, shell: '/bin/bash' });
for (const f of ['specs', '.specify', 'CLAUDE.md', 'docs', 'supabase', 'package.json']) assert.ok(!fs.existsSync(path.join(ban, f)), 'bản deploy không còn ' + f);
assert.ok(fs.existsSync(path.join(ban, 'index.html')), 'bản deploy còn index.html');
fs.rmSync(ban, { recursive: true, force: true });

// 3. Bộ test đầy đủ hợp ngân sách phút CI của kho riêng tư
const t = R('.github/workflows/tests.yml');
const on = t.slice(t.indexOf('\non:'), t.indexOf('\npermissions:'));
assert.doesNotMatch(on, /\n  push:/, 'tests.yml không chạy lại sau mỗi lần gộp vào main');
assert.match(on, /pull_request:\n\s+types: \[opened, synchronize, reopened, ready_for_review\]/, 'tests.yml chạy khi PR rời nháp');
assert.match(on, /schedule:/, 'tests.yml có lượt chạy định kỳ trên main');
assert.match(t, /if: github\.event_name != 'pull_request' \|\| !github\.event\.pull_request\.draft/, 'không chạy trên PR nháp');
assert.match(t, /concurrency:\n\s+group: tests-\$\{\{ github\.ref \}\}\n\s+cancel-in-progress: true/, 'hủy lượt cũ khi có lượt mới');
assert.match(R('CLAUDE.md'), /bỏ chế độ nháp để CI chạy/, 'CLAUDE.md: quy trình mới, bỏ nháp để CI chạy');
assert.match(R('docs/BRANCH-POLICY.md'), /kho riêng tư/i, 'BRANCH-POLICY ghi lý do');

// 4. Câu chữ
assert.doesNotMatch(R('du-an.html'), /phát triển công khai trên GitHub|developed in the open on GitHub/, 'du-an.html: bỏ câu «phát triển công khai trên GitHub»');
assert.doesNotMatch(R('dinh-huong.html'), /mở trên GitHub|open it on GitHub/, 'dinh-huong.html: bỏ «bấm tên tệp để mở trên GitHub»');
assert.match(R('dinh-huong.html'), /cấp cho hội đồng thẩm định và đối tác nghiên cứu khi có yêu cầu/, 'dinh-huong.html: mã nguồn cấp khi có yêu cầu');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1024, 'sw.js tăng phiên bản');
console.log('kho-rieng-tu: ok');
