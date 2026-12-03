/* Cổng «Cần mã lớp» (đặc tả 013, câu chuyện 3, PR 3). Máy chủ giả lập bằng page.route; ngày giả bằng ?cong_ngay= (chỉ trên máy thử). Kiểm:
 * - hàm thuần: chuẩn hóa mã, ngày xét, quyền nhớ 10 ngày, mã ứng viên (?lop= + khóa *-class), xét kết quả, nhận diện bản app;
 * - 22 trang trả phí: mỗi tệp chỉ THÊM đúng một dòng nạp cổng so với main (FR-011, SC-005), đúng data-game;
 *   trang miễn phí không nạp cổng;
 * - sau ngày bật, không mã: mọi trang trả phí phủ màn «Cần mã lớp» (SC-002); trang miễn phí không có cổng;
 * - trước ngày bật: chỉ một dòng báo không bắt chuột, không chặn;
 * - ?lop= hợp lệ vào thẳng; mã sai, hết hạn, không mở game này có câu báo đúng; nhập đúng thì cổng đóng;
 * - đã xác nhận rồi mất mạng: vào được trong 10 ngày, ngày 11 thì cần mạng; máy chủ chưa có hàm thì không chặn;
 * - bản app Android không có đường dẫn «gói cho nhà trường»; 360 px, VI/EN, ô nhập có tiêu điểm, nút ≥ 44 px; không lỗi JS;
 * - migration DEMO-2026 có trong danh sách áp; sw.js lưu sẵn cổng và tăng phiên bản.
 * Trang có cổng: chờ window.__bizonCong (cổng xét xong) thay vì chờ cố định; chặn ảnh, phông cho nhanh trên CI. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const { core } = require('../js/cong-giay-phep.js');

// 1. Hàm thuần
// 02/12/2026: bật khóa sớm từ hôm nay; cấu hình ngày bật lưu trên máy phải được hỏi lại (bản cũ nhớ mãi 04/01/2027 nên không bao giờ khóa)
assert.match(R('js/cong-giay-phep.js'), /NGAY_BAT_MAC_DINH = '2026-12-02'/, 'ngày bật mặc định 02/12/2026');
assert.equal(core.cauHinhCu({ ngay_bat_khoa: '2027-01-04' }, Date.now()), true, 'cấu hình cũ không có dấu thời gian: hỏi lại máy chủ');
assert.equal(core.cauHinhCu({ ngay_bat_khoa: '2026-12-02', luc: Date.now() - 3600e3 }, Date.now()), false, 'mới hỏi 1 giờ trước: dùng luôn');
assert.equal(core.cauHinhCu({ ngay_bat_khoa: '2026-12-02', luc: Date.now() - 7 * 3600e3 }, Date.now()), true, 'quá 6 giờ: hỏi lại');
assert.equal(core.cauHinhCu(null, Date.now()), true);
{ const mg = R('supabase/migrations/20261202010000_bat_khoa_som.sql');
  assert.match(mg, /set default date '2026-12-02'/); assert.match(mg, /update public\.bizon_cau_hinh set ngay_bat_khoa = date '2026-12-02'/);
  assert.doesNotMatch(mg, /drop |delete |truncate/i, 'migration bật khóa sớm không xóa gì');
  assert.ok(R('.github/workflows/supabase-migrate.yml').includes('- 20261202010000_bat_khoa_som.sql'), 'migration bật khóa sớm có trong danh sách áp'); }
assert.equal(core.normCode(' kt330h-hk2 '), 'KT330H-HK2'); assert.equal(core.normCode('sai mã!'), '');
assert.equal(core.homNay(new Date(2027, 0, 5), '', 'bizonland.com'), '2027-01-05');
assert.equal(core.homNay(new Date(2027, 0, 5), '', '127.0.0.1'), null, 'máy thử không có ?cong_ngay= thì cổng không chạy');
assert.equal(core.homNay(new Date(), '?cong_ngay=2027-02-01', '127.0.0.1'), '2027-02-01');
const q = { ma: 'LOP-OK', games: ['bat-nghiep'], het_han: '2027-07-31', xac_nhan: '2027-02-01' };
assert.ok(core.quyenHopLe(q, 'bat-nghiep', '2027-02-11', 10) && !core.quyenHopLe(q, 'bat-nghiep', '2027-02-12', 10), 'quyền nhớ đúng 10 ngày');
assert.ok(!core.quyenHopLe(q, 'hcth', '2027-02-02', 10), 'quyền nhớ chỉ cho game được mở');
assert.ok(!core.quyenHopLe({ ...q, het_han: '2027-02-05' }, 'bat-nghiep', '2027-02-06', 10), 'không vượt hạn giấy phép');
assert.deepEqual(core.maUngVien('?lop=kt330h&x=1', [['bpo-class', 'KT330H'], ['bp3d-class', 'umk-1'], ['bizon-lang', 'vi'], ['g3d-class', '']]), ['KT330H', 'UMK-1']);
assert.deepEqual(core.xet({ hop_le: true, games: ['hcth'] }, 'bat-nghiep'), { vao: false, ly_do: 'khong_mo_game' });
assert.deepEqual(core.xet({ hop_le: false, ly_do: 'het_han', het_han: '2027-01-01' }, 'hcth'), { vao: false, ly_do: 'het_han', het_han: '2027-01-01' });
assert.ok(core.laApp('android-app://com.bizonland.app', '') && core.laApp('', '?app=android') && !core.laApp('https://google.com', ''));
assert.match(core.cau('het_han', false, 'hcth', '2027-01-01'), /hết hạn giấy phép ngày 01\/01\/2027/);
assert.ok(fs.statSync(path.join(ROOT, 'js/cong-giay-phep.js')).size < 20000, 'cổng nhẹ');

// 2. Mỗi trang trả phí chỉ thêm đúng một dòng; trang miễn phí không nạp cổng
const PAGES = { 'game.html': 'bat-nghiep', 'BizOn Game 3D.html': 'bat-nghiep', 'brand-passport.html': 'hcth', 'brand-passport-v2.html': 'hcth', 'brand-passport-learning.html': 'hcth',
  'ho-chieu-thuong-hieu.html': 'hcth', 'Ho Chieu Thuong Hieu 3D.html': 'hcth', 'Ho Chieu Mini.dc.html': 'hcth', 'Ho Chieu Mini 3D.html': 'hcth',
  'lab/ho-chieu-sau-rieng.html': 'hcsr', 'lab/ho-chieu-sau-rieng-v2.html': 'hcsr', 'lab/ho-chieu-sau-rieng-3d.html': 'hcsr', 'hanh-trinh.html': 'hanh-trinh',
  'lab/cmr-lab.html': 'lab', 'lab/ie-lab.html': 'lab', 'lab/nha-may-fdi.html': 'lab', 'lab/khoi-nghiep-tinh-huong.html': 'lab', 'lab/day-chuyen-sau-rieng.html': 'lab',
  'lab/hanh-trinh-sau-rieng.html': 'lab', 'lab/pitch-goi-von.html': 'pitch', 'lab/pitch-quy.html': 'pitch', 'man-hinh-lop-hoc.html': 'lop-hoc' };
assert.equal(Object.keys(PAGES).length, 22);
let goc = null;
try { goc = execFileSync('git', ['log', '--diff-filter=A', '--format=%H', '-1', '--', 'js/cong-giay-phep.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) {}
for (const [f, g] of Object.entries(PAGES)) {
  const s = R(f), dong = s.split('\n').filter(l => l.includes('cong-giay-phep.js'));
  assert.equal(dong.length, 1, f + ': đúng một dòng nạp cổng');
  assert.equal(dong[0], '<script src="' + (f.startsWith('lab/') ? '../' : '') + 'js/cong-giay-phep.js" defer data-game="' + g + '"></script>', f + ': dòng nạp đúng mẫu');
  if (goc) {   // commit thêm cổng chỉ thêm đúng một dòng, không xóa hay sửa dòng nào (so bản TẠI commit ấy với bản ngay trước nó;
    // so với bản hiện tại thì mọi PR sửa trang về sau đều hỏng test này)
    const tai = rev => { try { return execFileSync('git', ['show', rev + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
    const luc = tai(goc), truoc = tai(goc + '^');   // CI lấy kho nông: không có bản trước thì bỏ qua
    if (luc !== null && truoc !== null) assert.equal(luc.split('\n').filter(l => !l.includes('cong-giay-phep.js')).join('\n'), truoc, f + ': ngoài dòng nạp cổng, tệp giữ nguyên từng ký tự');
  }
}
const MIEN_PHI = ['index.html', 'games.html', 'ben-phu-sa.html', 'ben-phu-sa-v2.html', 'ben-phu-sa-v8.html', 'ben-phu-sa-3d.html', 'hub-3d.html', 'bang-chung.html', 'truong-hoc-thuat.html', 'lab/cvp-studio.html', 'lab/bo-do-tien-quyet.html', 'Trang Giang Vien.dc.html'];
for (const f of MIEN_PHI) assert.ok(!R(f).includes('cong-giay-phep.js'), f + ': trang miễn phí không nạp cổng');
assert.ok(R('.github/workflows/supabase-migrate.yml').includes('- 20261202000000_giay_phep_demo.sql'), 'migration DEMO-2026 có trong danh sách áp');
assert.match(R('supabase/migrations/20261202000000_giay_phep_demo.sql'), /if v_code = 'DEMO-2026' then/);
// Rà an ninh 03/12/2026 (SEC-001, SEC-002): DEMO-2026 chỉ mở Màn hình lớp học mẫu; trần toàn hệ thống chỉ chặn mã sai
{ const an = R('supabase/migrations/20261203000000_an_ninh_ma_lop.sql');
  assert.match(an, /if v_code = 'DEMO-2026' then\s+return jsonb_build_object\('hop_le', true, 'ly_do', null, 'games', to_jsonb\(array\['lop-hoc'\]\)/, 'DEMO-2026 chỉ mở lop-hoc');
  assert.ok(an.indexOf('>= 2000') > an.indexOf('if not found then'), 'trần 2 000 lần chỉ xét sau khi tra không thấy mã');
  assert.ok(R('.github/workflows/supabase-migrate.yml').includes('- 20261203000000_an_ninh_ma_lop.sql'), 'migration an ninh mã lớp có trong danh sách áp'); }
assert.ok(R('sw.js').includes("'./js/cong-giay-phep.js'"), 'sw.js lưu sẵn cổng');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1027, 'sw.js tăng phiên bản');

// 3. Trình duyệt
const { chromium } = require('playwright');
const MA = {
  'LOP-OK': { hop_le: true, games: core.GAMES, het_han: '2027-07-31' },
  'LOP-HCTH': { hop_le: true, games: ['hcth'], het_han: '2027-07-31' },
  'LOP-HET': { hop_le: false, ly_do: 'het_han', het_han: '2027-01-20' },
  'DEMO-2026': { hop_le: true, games: ['lop-hoc'], het_han: null }   // như máy chủ từ 03/12/2026 (SEC-001)
};
async function mo(b, url, { mang = 'ok', w = 1280, lang = 'vi', luu = null, cho = true } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
  await ctx.addInitScript(([l, s]) => { try { localStorage.setItem('bizon-lang', l); if (s) for (const k in s) localStorage.setItem(k, s[k]); } catch (e) {} }, [lang, luu]);
  const pg = await ctx.newPage(), errs = [], goi = [];
  pg.on('pageerror', e => errs.push(url + ': ' + e.message));
  await pg.route(/\.(mp3|m4a|mp4|glb|gltf|webm)(\?|$)/, r => r.abort());
  await pg.route(r => true, r => ['image', 'media', 'font'].includes(r.request().resourceType()) ? r.abort() : r.fallback());   // nhanh hơn trên CI
  await pg.route(/supabase\.co\//, async r => {
    const u = r.request().url();
    if (!/rpc\/bizon_kiem_quyen/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    const ma = JSON.parse(r.request().postData() || '{}').p_ma; goi.push(ma);
    if (mang === 'mat') return r.abort();
    if (mang === 'thieu') return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function public.bizon_kiem_quyen' }) });
    const kq = MA[ma] || { hop_le: false, ly_do: 'khong_co' };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...kq, ngay_bat_khoa: '2026-12-02', han_nho_ngay: 10 }) });
  });
  await pg.goto(BASE + '/' + url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  // chờ cổng xét xong (trang có cổng) thay vì chờ cố định: máy CI chậm hơn máy thử nhiều
  if (cho) await pg.waitForFunction(() => window.__bizonCong, null, { timeout: 45000 }).catch(() => {}); else await pg.waitForTimeout(1500);
  // trang đóng gói (Hộ Chiếu Sầu Riêng 3D) thay cả <html> sau khi tải: chờ cổng gắn lại vào trang mới
  if (cho) await pg.waitForFunction(() => window.__bizonCong !== 'cong' || (document.readyState === 'complete' && document.getElementById('bizon-cong-giay-phep') && !document.getElementById('__bundler_loading')), null, { timeout: 30000 }).catch(() => {});
  await pg.waitForTimeout(700);
  return { ctx, pg, errs, goi };
}
const trangThai = pg => pg.evaluate(() => {
  const h = document.getElementById('bizon-cong-giay-phep'), sr = h && h.shadowRoot, phu = sr && sr.querySelector('.phu'), bao = sr && sr.querySelector('.bao');
  const btn = phu && phu.querySelector('button');
  return { co: !!h, phu: !!phu, bao: bao ? bao.textContent : '', baoChuot: bao ? getComputedStyle(bao).pointerEvents : '', chu: phu ? phu.innerText : '', loi: phu ? phu.querySelector('.loi').textContent : '',
    goi: !!(phu && phu.querySelector('a[href$="giai-phap.html"]')), tieuDiem: !!(sr && sr.activeElement && sr.activeElement.id === 'o'), nutCao: btn ? btn.getBoundingClientRect().height : 0,
    sw: document.documentElement.scrollWidth - innerWidth, quyen: localStorage.getItem('bizon-quyen-v1') };
});
async function nhap(pg, ma) {
  await pg.evaluate(m => { const sr = document.getElementById('bizon-cong-giay-phep').shadowRoot; sr.getElementById('o').value = m; sr.querySelector('form').requestSubmit(); }, ma);
  await pg.waitForFunction(() => { const h = document.getElementById('bizon-cong-giay-phep'), b = h && h.shadowRoot && h.shadowRoot.querySelector('button'); return !h || !b || !b.disabled; }, null, { timeout: 20000 }).catch(() => {});
  await pg.waitForTimeout(300);
}

(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const enc = f => f.split('/').map(encodeURIComponent).join('/');

  // a. Mọi trang trả phí, sau ngày bật, không mã: có cổng
  for (const f of Object.keys(PAGES)) {
    const { ctx, pg, errs: e } = await mo(b, enc(f) + '?cong_ngay=2027-02-01'); errs.push(...e);
    const s = await trangThai(pg); ok(s.phu && /Cần mã lớp/.test(s.chu), f + ': phủ màn «Cần mã lớp»'); await ctx.close();
  }
  // b. Trang miễn phí: không có cổng
  for (const f of ['games.html', 'ben-phu-sa-3d.html', 'lab/cvp-studio.html', 'index.html']) {
    const { ctx, pg, errs: e } = await mo(b, enc(f) + '?cong_ngay=2027-02-01', { cho: false }); errs.push(...e);
    ok(!(await trangThai(pg)).co, f + ': không có cổng'); await ctx.close();
  }
  // c. Máy thử không có ?cong_ngay=: cổng không chạy
  { const { ctx, pg } = await mo(b, 'game.html'); ok(!(await trangThai(pg)).co, 'máy thử không có ?cong_ngay=: cổng không chạy'); await ctx.close(); }
  // d. Trước ngày bật: dòng báo không bắt chuột, không chặn
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2026-11-25'); errs.push(...e); const s = await trangThai(pg);
    ok(!s.phu && /Từ 02\/12\/2026/.test(s.bao) && s.baoChuot === 'none', 'trước ngày bật: chỉ dòng báo, không chặn, không bắt chuột'); await ctx.close(); }
  // d2. 02/12/2026: máy đã nhớ ngày cũ 04/01/2027 (bản trước) thì hỏi lại máy chủ (trả 02/12/2026) và khóa
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2026-12-15', { luu: { 'bizon-cong-cau-hinh': JSON.stringify({ ngay_bat_khoa: '2027-01-04', han_nho_ngay: 10 }) } }); errs.push(...e);
    const s = await trangThai(pg); ok(s.phu && /Cần mã lớp/.test(s.chu), 'máy nhớ ngày cũ 04/01/2027: hỏi lại máy chủ rồi khóa'); await ctx.close(); }
  // e. ?lop= hợp lệ: vào thẳng, nhớ quyền; mở game khác cùng quyền không hỏi lại máy chủ trước khi vào
  { const { ctx, pg, errs: e, goi } = await mo(b, 'BizOn%20Game%203D.html?cong_ngay=2027-02-01&lop=lop-ok'); errs.push(...e); const s = await trangThai(pg);
    ok(!s.phu && JSON.parse(s.quyen || '{}').ma === 'LOP-OK' && goi[0] === 'LOP-OK', '?lop= hợp lệ: vào thẳng, lưu quyền'); await ctx.close(); }
  // f. Nhập mã: sai, hết hạn, không mở game này, rồi đúng; EN, 360 px, tiêu điểm, nút ≥ 44 px
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2027-02-01', { w: 360 }); errs.push(...e);
    let s = await trangThai(pg); ok(s.tieuDiem && s.nutCao >= 44 && s.sw <= 1 && s.goi, '360 px: ô nhập có tiêu điểm, nút ≥ 44 px, không tràn, có «gói cho nhà trường»');
    await nhap(pg, 'KHONG-CO'); ok(/Không tìm thấy mã lớp/.test((await trangThai(pg)).loi), 'mã lạ: «Không tìm thấy mã lớp»');
    await nhap(pg, 'LOP-HET'); ok(/hết hạn giấy phép ngày 20\/01\/2027/.test((await trangThai(pg)).loi), 'mã hết hạn: báo ngày hết hạn');
    await nhap(pg, 'LOP-HCTH'); ok(/không mở Bật Nghiệp/.test((await trangThai(pg)).loi), 'mã không mở game này: báo đúng game');
    await nhap(pg, 'lop-ok'); s = await trangThai(pg); ok(!s.phu && JSON.parse(s.quyen || '{}').ma === 'LOP-OK', 'nhập mã đúng (chữ thường): cổng đóng, lưu quyền'); await ctx.close(); }
  { const { ctx, pg, errs: e } = await mo(b, 'lab/ho-chieu-sau-rieng-3d.html?cong_ngay=2027-02-01', { lang: 'en' }); errs.push(...e);
    ok(/Class code needed/.test((await trangThai(pg)).chu), 'EN: «Class code needed»'); await ctx.close(); }
  // f2. Mã mẫu DEMO-2026 (in công khai) không mở game có phí, chỉ mở Màn hình lớp học mẫu (rà an ninh 03/12/2026, SEC-001)
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2027-02-01&lop=DEMO-2026'); errs.push(...e); const s = await trangThai(pg);
    ok(s.phu && /không mở Bật Nghiệp/.test(s.loi), 'DEMO-2026 không mở Bật Nghiệp'); await ctx.close(); }
  { const { ctx, pg, errs: e } = await mo(b, 'man-hinh-lop-hoc.html?cong_ngay=2027-02-01&lop=DEMO-2026'); errs.push(...e);
    ok(!(await trangThai(pg)).phu, 'DEMO-2026 vẫn mở Màn hình lớp học mẫu'); await ctx.close(); }
  // g. Mã đã lưu bởi cổng đăng nhập game (khóa *-class) được dùng
  { const { ctx, pg, errs: e } = await mo(b, 'brand-passport.html?cong_ngay=2027-02-01', { luu: { 'bp-class': 'LOP-HCTH' } }); errs.push(...e);
    ok(!(await trangThai(pg)).phu, 'mã lớp đã lưu (bp-class) mở được Hộ Chiếu Thương Hiệu'); await ctx.close(); }
  // h. Quyền nhớ khi mất mạng: ngày 7 vào được, ngày 11 cần mạng
  const nho = { 'bizon-quyen-v1': JSON.stringify({ ma: 'LOP-OK', games: core.GAMES, het_han: '2027-07-31', xac_nhan: '2027-02-01' }) };
  { const { ctx, pg, errs: e } = await mo(b, 'hanh-trinh.html?cong_ngay=2027-02-08', { mang: 'mat', luu: nho }); errs.push(...e);
    ok(!(await trangThai(pg)).phu, 'mất mạng, ngày 7 sau khi xác nhận: vẫn vào'); await ctx.close(); }
  { const { ctx, pg, errs: e } = await mo(b, 'hanh-trinh.html?cong_ngay=2027-02-12', { mang: 'mat', luu: nho }); errs.push(...e); const s = await trangThai(pg);
    ok(s.phu && /Lần đầu xác nhận mã lớp cần có mạng/.test(s.loi), 'mất mạng, ngày 11: cổng báo cần mạng'); await ctx.close(); }
  // i. Máy chủ chưa có hàm: không chặn
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2027-02-01&lop=LOP-OK', { mang: 'thieu' }); errs.push(...e);
    ok(!(await trangThai(pg)).phu, 'máy chủ chưa áp migration: không chặn'); await ctx.close(); }
  // j. Bản app Android: không có đường dẫn mua
  { const { ctx, pg, errs: e } = await mo(b, 'game.html?cong_ngay=2027-02-01&app=android'); errs.push(...e); const s = await trangThai(pg);
    ok(s.phu && !s.goi && /Nhập mã lớp do trường cấp/.test(s.chu), 'bản app: không có «gói cho nhà trường», chỉ ghi nhập mã do trường cấp'); await ctx.close(); }

  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await b.close();
  if (fails) { console.error('cong-giay-phep: ' + fails + ' lỗi'); process.exit(1); }
  console.log('cong-giay-phep: ok');
})().catch(e => { console.error(e); process.exit(1); });
