// Màn hình lớp học báo «đội cần giúp» (đặc tả specs/015-doi-can-giup, câu chuyện 1, PR 1).
// 1. Hàm thuần (Node): ngưỡng ⏳ theo nhịp lớp (2 × trung vị, sàn 6 phút, mặc định từng game khi < 3 khoảng),
//    dấu hiệu ⏳ ⏬ ✓, danh sách xếp theo thời gian chờ, lệch giờ không ra số âm, ghi nhịp qua các lần làm mới,
//    khoảng giữa hai vòng Bật Nghiệp. Dữ liệu 8 đội (SC-001).
// 2. Trình duyệt (máy chủ giả lập, giảng viên đã đăng nhập): mặc định không hiện dấu hiệu (màn chiếu cho cả lớp);
//    bấm 👁 thì hiện, nhớ sau khi tải lại; ?gv=1 mở sẵn; EN; 360 px không tràn; nút ≥ 44 px;
//    không gọi thêm hàm máy chủ nào (SC-002); không lỗi JS.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const SB = 'https://ceytblfelodpnudomccn.supabase.co';
const D = require('../js/man-hinh-lop-hoc-data.js');
const M = 60e3;

// ---- 1. Ngưỡng ⏳
assert.equal(typeof D.nguong, 'function', 'có hàm nguong()');
assert.equal(D.nguong('bps', []), 6 * M, 'Bến Phù Sa chưa đủ nhịp: mặc định 3 phút, sàn 6 phút');
assert.equal(D.nguong('hcth', [M, 2 * M]), 6 * M, 'Hộ Chiếu chưa đủ 3 khoảng: mặc định 6 phút');
assert.equal(D.nguong('bn', []), 8 * M, 'Bật Nghiệp mặc định 8 phút');
assert.equal(D.nguong('hcsr', [4 * M, 5 * M, 6 * M]), 10 * M, '2 × trung vị');
assert.equal(D.nguong('bps', [M, 2 * M, 2 * M, 3 * M]), 6 * M, 'trung vị 2 phút → 4 phút, vẫn giữ sàn 6 phút');
assert.equal(D.nguong('bn', [9 * M, 3 * M, 7 * M, 5 * M]), 12 * M, 'trung vị số chẵn khoảng = trung bình hai số giữa');

// ---- Dấu hiệu, 8 đội
const T0 = Date.parse('2026-12-01T03:00:00Z'), iso = ms => new Date(T0 + ms).toISOString();
const live = (name, round, at, finished) => ({ name, live: true, round, total: 6, finished: !!finished, at: iso(at) });
const teams = [
  live('A', 5, -2 * M), live('B', 5, -10 * M), live('C', 3, -3 * M), live('D', 6, -30 * M, true),
  live('E', 4, -20 * M), live('F', 2, -15 * M), { name: 'G', score: 90 }, live('H', 5, +1 * M),
];
const r = D.danhDau(teams, { game: 'bps', now: T0, nguong: 6 * M });
const by = Object.fromEntries(r.teams.map(t => [t.name, t.dau]));
assert.deepEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(n => [n, by[n].cho, by[n].tut, by[n].xong]), [
  ['A', false, 0, false], ['B', true, 0, false], ['C', false, 2, false], ['D', false, 0, true],
  ['E', true, 0, false], ['F', true, 3, false], ['G', false, 0, true], ['H', false, 0, false]],
'⏳ khi chưa xong và quá ngưỡng; ⏬ khi tụt ≥ 2 vòng sau đội nhanh nhất còn đang chơi; ✓ khi xong');
assert.deepEqual(r.canGiup.map(t => t.name), ['E', 'F', 'B', 'C'], 'danh sách xếp theo thời gian chờ giảm dần (SC-001)');
assert.equal(by.H.phut, 0, 'giờ máy chủ đi trước giờ máy: không ra thời gian chờ âm');
assert.equal(by.E.phut, 21, 'mốc «bây giờ» không sớm hơn lần cập nhật mới nhất của lớp');
assert.ok(r.teams.every(t => !t.dau.xong || !t.dau.cho), 'không đội đã xong nào có ⏳');
assert.deepEqual(D.danhDau([], { game: 'bps', now: T0, nguong: 6 * M }).canGiup, [], 'lớp trống');

// ---- Ghi nhịp qua các lần làm mới (màn hình tự thấy đội sang vòng)
assert.equal(typeof D.ghiNhip, 'function', 'có hàm ghiNhip()');
let s = D.ghiNhip(null, [live('A', 2, 0)]);
assert.deepEqual(s.g, [], 'lần đầu chưa có khoảng nào');
s = D.ghiNhip(s, [live('A', 2, 0)]); assert.deepEqual(s.g, [], 'chưa sang vòng: không thêm');
s = D.ghiNhip(s, [live('A', 3, 7 * M)]); assert.deepEqual(s.g, [7 * M], 'sang vòng: thêm khoảng');
s = D.ghiNhip(s, [live('A', 5, 27 * M), { name: 'G', score: 1 }]); assert.deepEqual(s.g, [7 * M, 10 * M, 10 * M], 'nhảy 2 vòng: chia đều');
for (let i = 0; i < 80; i++) s = D.ghiNhip(s, [live('A', 6 + i, 30 * M + i * M)]);
assert.ok(s.g.length <= 60, 'giữ tối đa 60 khoảng gần nhất');
assert.ok(JSON.parse(JSON.stringify(s)).g.length === s.g.length, 'lưu được vào sessionStorage');

// ---- Bật Nghiệp: thời điểm nộp và khoảng giữa hai vòng liên tiếp
{
  const gctx = { window: {} }; vm.createContext(gctx); vm.runInContext(read('js/bizon-grading.js'), gctx);
  const P = gctx.window.BizOnInstructorPage;
  const sub = (team, round, hm, np = 50) => ({ team_name: team, round_number: round, created_at: '2026-12-01T' + hm + ':00Z', result_json: { netProfit: np, share: 20 } });
  const d = D.fromBn([sub('Đội A', 1, '01:00'), sub('Đội A', 2, '01:10'), sub('Đội A', 3, '01:25'), sub('Đội B', 1, '01:00'), sub('Đội B', 2, '01:08'),
    ...[1, 2, 3, 4, 5, 6].map(r => sub('Đội C', r, '02:0' + r))], P.teams);
  assert.deepEqual(d.gaps.slice().sort((a, b) => a - b), [M, M, M, M, M, 8 * M, 10 * M, 15 * M], 'khoảng giữa các vòng liền nhau');
  const A = d.teams.find(t => t.name === 'Đội A'), C = d.teams.find(t => t.name === 'Đội C');
  assert.equal(A.at, '2026-12-01T01:25:00Z'); assert.equal(A.finished, false); assert.equal(C.finished, true, 'nộp vòng 6 là xong');
  const k = D.danhDau(d.teams, { game: 'bn', now: Date.parse('2026-12-01T02:06:00Z'), nguong: 8 * M });
  assert.deepEqual(k.canGiup.map(t => t.name), ['Đội B', 'Đội A'], 'Bật Nghiệp: chờ lâu ở vòng 2 và vòng 3');
}
// Dữ liệu tiến độ đang chơi giữ mốc giờ cập nhật
{
  const w = D.withLive(D.fromFt([]), [{ team_name: 'N1', round: 2, rounds_total: 5, updated_at: '2026-12-01T03:00:00Z' }], 'bps');
  assert.equal(w.teams[0].at, '2026-12-01T03:00:00Z');
}

// ---- 2. Trang, service worker
const page = read('man-hinh-lop-hoc.html');
assert.ok(/<button type="button" class="tool" id="gvBtn" aria-pressed="false"/.test(page), 'nút 👁 «Đội cần giúp»');
assert.ok(+(read('sw.js').match(/const CACHE = 'bizon-v(\d+)'/) || [])[1] >= 1029, 'sw.js ≥ v1029');

// ---- 3. Trình duyệt
let chromium; try { chromium = require('playwright').chromium; } catch (e) { console.error('Cần cài playwright.'); process.exit(2); }
const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  const ago = m => new Date(Date.now() - m * M).toISOString();
  const rows = () => [
    { team_name: 'Lotus', round: 4, rounds_total: 5, score: 400, updated_at: ago(1) },
    { team_name: 'Bamboo', round: 4, rounds_total: 5, score: 380, updated_at: ago(12) },
    { team_name: 'Kite', round: 2, rounds_total: 5, score: 200, updated_at: ago(2) },
    { team_name: 'Delta', round: 3, rounds_total: 5, score: 300, updated_at: ago(25) },
  ];
  const ctxFor = async (vp, seen) => {
    const c = await b.newContext({ viewport: vp });
    await c.addInitScript(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.removeItem('bizon-lop-gv'); }
      localStorage.setItem('bizon-instructor-session', JSON.stringify({ access: 'tok-gv', refresh: 'r', exp: Date.now() + 3600e3, email: 'gv@ctu.edu.vn' })); });
    await c.route(/\.(woff2?|mp3|mp4)(\?|$)/, r => r.abort());
    await c.route(SB + '/rest/v1/rpc/**', r => {
      const fn = r.request().url().split('/rpc/')[1]; if (seen) seen.add(fn);
      const data = { bizon_my_classes: [{ class_code: 'KT-01' }], bizon_live_progress_class: rows() }[fn];
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(data == null ? [] : data) });
    });
    return c;
  };
  const open = async (c, q) => {
    const pg = await c.newPage();
    pg.on('pageerror', e => errs.push(q + ': ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push(q + ': ' + m.text()); });
    await pg.goto(BASE + '/man-hinh-lop-hoc.html?' + q, { waitUntil: 'load', timeout: 60000 });
    await pg.waitForFunction(() => document.querySelectorAll('#rank li b').length === 4, null, { timeout: 30000 });
    return pg;
  };
  const visible = (pg, sel) => pg.locator(sel).first().isVisible().catch(() => false);
  try {
    const seen = new Set();
    const c = await ctxFor({ width: 1280, height: 800 }, seen);
    const pg = await open(c, 'game=bps');
    assert.equal(await visible(pg, '#help'), false, 'mặc định (màn chiếu) không hiện danh sách');
    assert.equal(await pg.locator('#rank .flag:visible').count(), 0, 'mặc định không hiện dấu hiệu trên bảng');
    assert.equal(await pg.getAttribute('#gvBtn', 'aria-pressed'), 'false');
    await pg.click('#gvBtn');
    assert.equal(await pg.getAttribute('#gvBtn', 'aria-pressed'), 'true');
    assert.equal(await visible(pg, '#help'), true, 'bấm 👁: hiện danh sách');
    const items = await pg.$$eval('#help li', els => els.map(e => e.textContent));
    assert.deepEqual(items.map(t => t.split(' ·')[0]), ['Delta', 'Bamboo', 'Kite'], 'xếp theo thời gian chờ: ' + JSON.stringify(items));
    assert.ok(/⏳/.test(items[0]) && /chờ 25 phút ở tuần 3/.test(items[0]), 'dòng có dấu hiệu và «chờ N phút ở tuần R»: ' + items[0]);
    assert.ok(/⏬/.test(items[2]) && /tụt 2/.test(items[2]), 'đội tụt 2 vòng có ⏬ kèm chữ: ' + items[2]);
    const flags = await pg.$$eval('#rank li', els => els.map(e => [e.querySelector('b').textContent, (e.querySelector('.flag') || {}).textContent || '']));
    assert.ok(flags.some(([n, f]) => n === 'Delta' && /⏳/.test(f) && /chờ lâu/.test(f)), 'ô đội có dấu hiệu bằng chữ: ' + JSON.stringify(flags));
    const h = await pg.evaluate(() => document.getElementById('gvBtn').getBoundingClientRect().height);
    assert.ok(h >= 44, 'nút 👁 cao ≥ 44 px (' + h + ')');
    await pg.reload({ waitUntil: 'load' });
    await pg.waitForFunction(() => document.querySelectorAll('#help li').length === 3, null, { timeout: 30000 });
    assert.equal(await pg.getAttribute('#gvBtn', 'aria-pressed'), 'true', 'nhớ lựa chọn sau khi tải lại');
    await pg.click('#gvBtn'); assert.equal(await visible(pg, '#help'), false, 'tắt lại được');
    assert.deepEqual([...seen].sort(), ['bizon_live_progress_class', 'bizon_my_classes', 'ft_class_leaderboard'], 'không gọi thêm hàm máy chủ nào (SC-002): ' + [...seen]);
    await c.close();

    // ?gv=1 mở sẵn; tiếng Anh; 360 px
    const c3 = await ctxFor({ width: 360, height: 780 });
    const ph = await open(c3, 'game=bps&gv=1&lang=en');
    assert.equal(await visible(ph, '#help'), true, '?gv=1: mở sẵn');
    const en = await ph.textContent('#help');
    assert.ok(/Teams needing help/.test(en) && /waiting 25 min in week 3/.test(en), 'EN: ' + en);
    assert.ok(!VI.test(en), 'EN: không còn chữ tiếng Việt: ' + en);
    assert.ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('header, header *, .hud, .hud *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -1 && r.right <= innerWidth + 1); })), '360 px: không tràn ngang');
    await c3.close();
  } finally { await b.close(); }
  assert.deepEqual(errs, []);
  console.log('doi-can-giup: ok');
})().catch(e => { console.error(e); process.exit(1); });
