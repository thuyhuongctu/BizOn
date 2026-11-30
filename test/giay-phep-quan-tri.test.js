/* Trang Giảng viên – mục Quản trị «Giấy phép» (đặc tả 013, câu chuyện 2, PR 2). Máy chủ Supabase giả lập bằng page.route. Kiểm:
 * - quản trị mở «Quản trị hệ thống» thấy mục Giấy phép, danh sách giấy phép (loại, đơn vị, hạn, số lớp, nhãn ĐÃ HẾT HẠN);
 * - tạo mã dùng thử gửi đúng dữ liệu (loại, đơn vị, tên miền, đủ game) tới bizon_admin_giay_phep_luu, rồi tải lại danh sách;
 * - gắn lớp gửi mã viết hoa + id giấy phép; đổi ngày bật khóa gửi ngày đã chọn;
 * - chưa áp migration: mục hiện lời nhắc áp migration, phần còn lại của trang Quản trị vẫn chạy;
 * - giảng viên tạo lớp khi trường chưa có giấy phép: thấy đúng lời báo của máy chủ («Xin mã dùng thử…»);
 * - 360 px không tràn ngang; VI/EN; không lỗi JS. */
'use strict';
const assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const { chromium } = require('playwright');
const DS = [
  { id: 'g1', loai: 'giay_phep', don_vi: 'Trường Kinh tế – ĐH Cần Thơ', ten_mien: 'ctu.edu.vn', email: null, games: ['bat-nghiep', 'hcth'], bat_dau: '2026-12-01', het_han: '2027-07-31', so_lop_toi_da: 10, so_lop: 3 },
  { id: 'g2', loai: 'dung_thu', don_vi: 'Thử UMK', ten_mien: null, email: 'gv@umk.edu.my', games: ['hcth'], bat_dau: '2026-01-01', het_han: '2026-06-30', so_lop_toi_da: null, so_lop: 1 }
];

async function moTrang(b, { email, lang = 'vi', thieu = false, w = 1280 }) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(([e, l]) => { try {
    localStorage.setItem('bizon-instructor-session', JSON.stringify({ access: 'x', refresh: 'y', exp: Date.now() + 864e5, email: e }));
    localStorage.setItem('bizon-lang', l); localStorage.removeItem('bizon-lang-auto'); } catch (_) {} }, [email, lang]);
  const pg = await ctx.newPage(); const goi = [], errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route(/\/rest\/v1\/rpc\/(\w+)/, async r => {
    const fn = r.request().url().match(/rpc\/(\w+)/)[1], body = JSON.parse(r.request().postData() || '{}'); goi.push([fn, body]);
    const ok = j => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(j) });
    if (fn === 'bizon_admin_giay_phep_ds') return thieu ? r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function public.bizon_admin_giay_phep_ds' }) }) : ok(DS);
    if (fn === 'bizon_claim_class') return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: 'Trường hoặc tài khoản của thầy cô chưa có giấy phép BizOn còn hạn (hoặc đã dùng hết số lớp). Xin mã dùng thử tại bizonland.com/lien-he.html.' }) });
    if (fn === 'bizon_admin_giay_phep_luu') return ok('g3');
    if (/bizon_admin_giay_phep_gan_lop|bizon_admin_dat_ngay_bat_khoa/.test(fn)) return ok(null);
    if (/bizon_my_classes|bizon_admin_all_classes|bizon_giay_phep_lop_toi/.test(fn)) return ok([]);
    return ok(null);
  });
  await pg.route(/\.(mp3|mp4|glb)(\?|$)/, r => r.abort());
  await pg.goto(BASE + '/Trang%20Giang%20Vien.dc.html', { waitUntil: 'load', timeout: 60000 });
  await pg.waitForTimeout(1500);
  return { ctx, pg, goi, errs };
}

(async () => {
  const b = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const errs = [];

  // 1. Quản trị: danh sách, tạo mã dùng thử, gắn lớp, đổi ngày
  { const { ctx, pg, goi, errs: e } = await moTrang(b, { email: 'thuyhuongctu@gmail.com' }); errs.push(...e);
    await pg.getByRole('button', { name: /Quản trị/ }).first().click(); await pg.waitForTimeout(800);
    const sec = pg.locator('#gp-quan-tri');
    ok(await sec.isVisible(), 'quản trị thấy mục Giấy phép');
    const chu = await sec.innerText();
    ok(/Giấy phép · Trường Kinh tế – ĐH Cần Thơ/.test(chu) && /@ctu\.edu\.vn/.test(chu) && /3\/10 lớp/.test(chu), 'danh sách: loại, đơn vị, tên miền, số lớp');
    ok(/Mã dùng thử · Thử UMK/.test(chu) && /ĐÃ HẾT HẠN/.test(chu), 'mã dùng thử hết hạn có nhãn ĐÃ HẾT HẠN');
    await sec.locator('select').first().selectOption('dung_thu');
    await sec.getByPlaceholder(/Đơn vị/).fill('Trường Đại học UMK'); await sec.getByPlaceholder(/Đơn vị/).dispatchEvent('change');
    await sec.getByPlaceholder(/Tên miền/).fill('umk.edu.my'); await sec.getByPlaceholder(/Tên miền/).dispatchEvent('change');
    const truoc = goi.filter(g => g[0] === 'bizon_admin_giay_phep_ds').length;
    await sec.getByRole('button', { name: /Tạo giấy phép/ }).click(); await pg.waitForTimeout(800);
    const luu = goi.find(g => g[0] === 'bizon_admin_giay_phep_luu');
    ok(!!luu && luu[1].p.loai === 'dung_thu' && luu[1].p.don_vi === 'Trường Đại học UMK' && luu[1].p.ten_mien === 'umk.edu.my' && luu[1].p.games.length === 7 && luu[1].p.het_han === '',
      'tạo mã dùng thử gửi đúng dữ liệu (' + JSON.stringify(luu && luu[1].p) + ')');
    ok(goi.filter(g => g[0] === 'bizon_admin_giay_phep_ds').length > truoc && /Đã lưu giấy phép/.test(await sec.innerText()), 'lưu xong: báo và tải lại danh sách');
    await sec.getByPlaceholder(/Mã lớp cần gắn/).fill('kt330h-hk2'); await sec.getByPlaceholder(/Mã lớp cần gắn/).dispatchEvent('change');
    await sec.locator('select[aria-label="Chọn giấy phép"]').selectOption('g1');
    await sec.getByRole('button', { name: /Gắn lớp/ }).click(); await pg.waitForTimeout(600);
    const gan = goi.find(g => g[0] === 'bizon_admin_giay_phep_gan_lop');
    ok(!!gan && gan[1].p_class_code === 'KT330H-HK2' && gan[1].p_giay_phep === 'g1', 'gắn lớp gửi mã viết hoa và id giấy phép');
    await sec.locator('input[type="date"]').first().fill('2027-02-15'); await sec.locator('input[type="date"]').first().dispatchEvent('change');
    await sec.getByRole('button', { name: /Đổi ngày/ }).click(); await pg.waitForTimeout(600);
    const ngay = goi.find(g => g[0] === 'bizon_admin_dat_ngay_bat_khoa');
    ok(!!ngay && ngay[1].p_ngay === '2027-02-15', 'đổi ngày bật khóa gửi ngày đã chọn');
    await ctx.close(); }

  // 2. Chưa áp migration, bản tiếng Anh, 360 px
  { const { ctx, pg, errs: e } = await moTrang(b, { email: 'thuyhuongctu@gmail.com', lang: 'en', thieu: true, w: 360 }); errs.push(...e);
    await pg.getByRole('button', { name: /admin/i }).first().click(); await pg.waitForTimeout(800);
    const chu = await pg.locator('#gp-quan-tri').innerText();
    ok(/Licences and trial codes/.test(chu) && /not applied yet/.test(chu), 'EN: chưa áp migration thì hiện lời nhắc');
    ok(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, '360 px: không tràn ngang');
    await ctx.close(); }

  // 3. Giảng viên trường chưa có giấy phép tạo lớp: thấy lời báo của máy chủ
  { const { ctx, pg, errs: e } = await moTrang(b, { email: 'gv@truong-khac.edu.vn' }); errs.push(...e);
    ok(!(await pg.locator('#gp-quan-tri').count()) || !(await pg.locator('#gp-quan-tri').isVisible()), 'giảng viên thường không thấy mục Giấy phép');
    const o = pg.locator('input[placeholder*="KT"], input[placeholder*="Mã lớp"], input[placeholder*="mã lớp"]').first();
    await o.fill('LOP-MOI-1'); await o.dispatchEvent('input'); await o.dispatchEvent('change');
    await pg.getByRole('button', { name: /Đăng ký|Tạo lớp|Thêm lớp|Nhận/ }).first().click(); await pg.waitForTimeout(800);
    ok(/Xin mã dùng thử tại bizonland\.com\/lien-he\.html/.test(await pg.locator('body').innerText()), 'tạo lớp bị từ chối: hiện lời báo «Xin mã dùng thử…»');
    await ctx.close(); }

  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('giay-phep-quan-tri: ' + fails + ' lỗi'); process.exit(1); }
  console.log('giay-phep-quan-tri: ok');
})().catch(e => { console.error(e); process.exit(1); });
