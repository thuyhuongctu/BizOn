/* Văn phòng của đội (js/van-phong-doi-3d.js, trang van-phong-doi.html) – nhân vật «đứng thở» bằng tranh động (30/11/2026).
 * Trước: bảy nhân vật là ảnh tĩnh dựng đứng. Nay: tờ sprite «dung» của Bến BizOn (5 vai đội -v2, Lumina, thầy Tu Phan v3) thay vào
 * đúng chỗ khi tải xong; ảnh tĩnh hiện trước, tải hỏng hay «giảm chuyển động» thì giữ ảnh tĩnh. Thở tại chỗ, không nhún nhảy. */
'use strict';
const fs = require('fs'), path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'js/van-phong-doi-3d.js'), 'utf8');
const TD = ['ceo-dung-v2', 'cfo-dung-v2', 'cmo-dung-v2', 'coo-dung-v2', 'sec-dung-v2', 'lumina-dung', 'tu-dung-v3'];
check(TD.every(f => js.includes("'" + f + "'") && fs.existsSync(path.join(root, 'assets/character/tranh-dong', f + '.webp')) && fs.existsSync(path.join(root, 'assets/character/tranh-dong', f + '.json'))), 'đủ 7 tờ «đứng thở» và mô-đun văn phòng trỏ tới chúng');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const trang of ['van-phong-doi.html']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(BASE + '/' + trang, { waitUntil: 'load', timeout: 60000 });
      const c = await p.waitForSelector('canvas', { timeout: 20000 }); await c.scrollIntoViewIfNeeded();
      const ok = await p.waitForFunction(() => { const v = document.querySelector('canvas').__vanPhong; return v && v.tranhDong.length === 7; }, null, { timeout: 30000 }).then(() => true, () => false);
      const a = await p.evaluate(() => document.querySelector('canvas').__vanPhong.tranhDong);
      await p.waitForTimeout(1200);
      const b = await p.evaluate(() => document.querySelector('canvas').__vanPhong.tranhDong);
      check(ok, trang + ': cả 7 nhân vật dùng tranh động (' + a.map(x => x.id).join(', ') + ')');
      check(b.some((x, i) => a[i] && (x.khung !== a[i].khung || x.ox !== a[i].ox || x.oy !== a[i].oy)), trang + ': khung hình chạy (đứng thở)');
      check(errs.length === 0, trang + ': không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
      await ctx.close();
    }
    // Ba trang văn phòng của game khác có bộ nhân vật riêng, chưa có tờ tranh động: giữ nguyên ảnh của trang (không thay nhầm người).
    //   Bến Phù Sa: CFO Thanh Trúc, CMO Lan Chi, COO Kim Oanh…; Hộ Chiếu Sầu Riêng: ảnh sr-* theo trang phục vườn; Thương Hiệu: Bà Sáu Lành, Minh Khang…
    for (const trang of ['van-phong-ben-phu-sa.html', 'van-phong-hc-sau-rieng.html', 'van-phong-hc-thuong-hieu.html']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(BASE + '/' + trang, { waitUntil: 'load', timeout: 60000 }); const c = await p.waitForSelector('canvas'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(4000);
      check(await p.evaluate(() => { const v = document.querySelector('canvas').__vanPhong; return v && v.lanVe > 0 && v.tranhDong.length === 0; }) && errs.length === 0, trang + ': bộ nhân vật riêng giữ nguyên ảnh của trang, không lỗi JS');
      await ctx.close();
    }
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(BASE + '/van-phong-doi.html', { waitUntil: 'load', timeout: 60000 }); const c = await p.waitForSelector('canvas'); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(3000);
    check(await p.evaluate(() => { const v = document.querySelector('canvas').__vanPhong; return v && v.lanVe > 0 && v.tranhDong.length === 0; }), 'giảm chuyển động: giữ ảnh tĩnh, không phát tranh động');
    await ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nvan-phong-tranh-dong: ok');
  process.exit(fails ? 1 : 0);
})();
