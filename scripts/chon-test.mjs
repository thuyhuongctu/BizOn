#!/usr/bin/env node
/* BizOn – chọn test liên quan cho PR (02/12/2026, tiết kiệm phút GitHub Actions khi kho riêng tư).
 * Bộ test đầy đủ mất 50–75 phút mỗi lượt; 2000 phút miễn phí mỗi tháng hết sau vài chục lượt PR.
 * PR chỉ chạy những test liên quan tới tệp đã đổi; bộ đầy đủ chạy mỗi tuần và khi bấm «Run workflow».
 *
 * Luật chọn (hàm chonTest, test ở test/chon-test.test.js):
 *  - tệp test/*.test.js đã đổi: chạy chính nó;
 *  - tệp khác: chạy mọi test có nhắc tới tên tệp ấy (tên tệp kèm đuôi, ví dụ «bo-do-tien-quyet.html»);
 *  - đổi tệp dùng chung cho cả site (ĐẦY_ĐỦ) hoặc chọn ra quá TRẦN tệp: chạy bộ đầy đủ;
 *  - bỏ qua tệp không ảnh hưởng trang chạy: sw.js (mọi PR đều nâng phiên bản), specs/, .specify/, tài liệu .md;
 *  - luôn kèm vài test canh chung, nhẹ (CANH).
 * Dùng: node scripts/chon-test.mjs <tệp đã đổi …>  → in «FULL» hoặc danh sách tên tệp test, mỗi dòng một tệp. */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TRAN = 120;
export const CANH = ['third-party-notices.test.js', 'ci-gon.test.js', 'kho-rieng-tu.test.js', 'tests-yml-thoi-gian.test.js', 'chon-test.test.js'];
// Tệp nạp trên hầu hết các trang hoặc điều khiển chính việc chạy test: đổi là chạy bộ đầy đủ
export const DAY_DU = [/^js\/site-ui\.js$/, /^js\/bizon-lang\.js$/, /^js\/bizon-clay-[\w-]+\.js$/, /^css\//, /^index\.html$/, /^academia3d-v2\.html$/,
  /^scripts\/run-tests\.mjs$/, /^scripts\/chon-test\.mjs$/, /^package(-lock)?\.json$/, /^\.github\/workflows\/tests\.yml$/, /^js\/backend\.js$/, /^js\/engine\.js$/, /^app\.js$/];
const BO_QUA = [/^sw\.js$/, /^specs\//, /^\.specify\//, /^docs\/.*\.md$/, /^[^/]+\.md$/, /^\.claude\//];

export function chonTest(changed, tests) {
  // tests: { 'ten.test.js': 'nội dung tệp' }
  const chon = new Set(CANH.filter(t => t in tests));
  for (const f of changed) {
    if (BO_QUA.some(r => r.test(f))) continue;
    if (DAY_DU.some(r => r.test(f))) return 'FULL';
    if (/^test\/[^/]+\.test\.js$/.test(f)) { const t = basename(f); if (t in tests) chon.add(t); continue; }
    const ten = basename(f);
    for (const [t, src] of Object.entries(tests)) if (src.includes(ten)) chon.add(t);
  }
  return chon.size > TRAN ? 'FULL' : [...chon].sort();
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const tests = {};
  for (const f of readdirSync(join(ROOT, 'test')).filter(f => f.endsWith('.test.js'))) tests[f] = readFileSync(join(ROOT, 'test', f), 'utf8');
  const r = chonTest(process.argv.slice(2).filter(Boolean), tests);
  console.log(r === 'FULL' ? 'FULL' : r.join('\n'));
}
