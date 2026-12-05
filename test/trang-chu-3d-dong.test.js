/* Đặc tả 021, PR 3 – chi tiết động trên hero 3D (câu chuyện 3).
 * - Theo chuột: ảnh nhân vật dịch ≤ 12 px, tem và hộ chiếu ít hơn, địa cầu ≤ 4 px; rê từ trái sang phải thì dịch đổi chiều.
 * - Lumina và thầy Tu Phan đung đưa rất nhẹ (≤ 1 độ); rê chuột vào Tèo Soi thì Tèo vỗ cánh (nhún một nhịp).
 * - Cẩu nâng hạ container; tàu ra khơi rồi quay lại, luôn nằm trên sa bàn.
 * - Chế độ tối có đèn (cảng, ghe, thành phố trên địa cầu); chế độ sáng không có.
 * - Giảm chuyển động: không nạp cảnh, ảnh không bị dịch. Không lỗi JS. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
assert.ok(read('index.html') === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1091, 'sw.js ≥ bizon-v1091');

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const mo = async ({ theme = 'light', rm = 'no-preference' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: rm, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await p.addInitScript(t => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); } catch (e) {} }, theme);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    return { ctx, p, errs };
  };
  const cho = p => p.waitForFunction(() => window.__bzTrangChu3d && window.__bzTrangChu3d.khung > 15, null, { timeout: 60000 });
  const dich = (p, sel) => p.$eval(sel, e => { const t = (e.style.translate || '0px 0px').split(' ').map(parseFloat); return [t[0] || 0, t[1] || 0]; });
  try {
    {
      const { ctx, p, errs } = await mo(); await cho(p);
      /* theo chuột */
      await p.mouse.move(40, 450); await p.waitForTimeout(1500);
      const tTrai = await dich(p, '.hp-stage img[src*="anh-tu"]'), hTrai = await dich(p, '.hp-stage img[src*="passport"]'), cTrai = await p.evaluate(() => window.__bzTrangChu3d.lech.cau);
      await p.mouse.move(1400, 450); await p.waitForTimeout(1500);
      const tPhai = await dich(p, '.hp-stage img[src*="anh-tu"]'), hPhai = await dich(p, '.hp-stage img[src*="passport"]'), cPhai = await p.evaluate(() => window.__bzTrangChu3d.lech.cau);
      assert.ok(Math.abs(tPhai[0] - tTrai[0]) > 6 && Math.abs(tTrai[0]) <= 12 && Math.abs(tPhai[0]) <= 12, 'thầy Tu Phan dịch theo chuột, ≤ 12 px (' + tTrai[0].toFixed(1) + ' → ' + tPhai[0].toFixed(1) + ')');
      assert.ok(Math.sign(tTrai[0]) !== Math.sign(tPhai[0]), 'rê trái và rê phải thì dịch ngược chiều');
      assert.ok(Math.abs(hPhai[0] - hTrai[0]) < Math.abs(tPhai[0] - tTrai[0]), 'hộ chiếu dịch ít hơn nhân vật (lớp xa hơn)');
      assert.ok(Math.abs(cTrai) <= 4 && Math.abs(cPhai) <= 4 && Math.abs(cPhai - cTrai) > 1, 'địa cầu dịch ≤ 4 px (' + cTrai.toFixed(1) + ' → ' + cPhai.toFixed(1) + ')');
      /* đung đưa */
      const xoay = await p.$$eval('.hp-stage img[src*="anh-tu"], .hp-stage img[src*="huong-ao-dai"]', a => a.map(i => parseFloat(i.style.rotate) || 0));
      await p.waitForTimeout(900);
      const xoay2 = await p.$$eval('.hp-stage img[src*="anh-tu"], .hp-stage img[src*="huong-ao-dai"]', a => a.map(i => parseFloat(i.style.rotate) || 0));
      assert.ok(xoay.concat(xoay2).every(v => Math.abs(v) <= 1) && xoay.some((v, i) => Math.abs(v - xoay2[i]) > 0.01), 'Lumina và thầy Tu Phan đung đưa ≤ 1 độ (' + xoay.map(v => v.toFixed(2)) + ' → ' + xoay2.map(v => v.toFixed(2)) + ')');
      /* Tèo vỗ cánh */
      const teo = await p.evaluate(() => { const e = document.querySelector('.hp-stage .bz-tranh-dong') || document.querySelector('.hp-stage img[data-tranh-dong]'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      const v0 = await p.evaluate(() => window.__bzTrangChu3d.vo || 0);
      await p.mouse.move(teo[0], teo[1]); await p.waitForTimeout(300);
      assert.ok(await p.evaluate(v => (window.__bzTrangChu3d.vo || 0) > v, v0), 'rê chuột vào Tèo Soi thì Tèo vỗ cánh');
      assert.equal(await p.evaluate(() => window.__bzTrangChu3d.chon), null, 'rê lên Tèo không chọn nơi nào trên sa bàn');
      /* cẩu và tàu */
      const a1 = await p.evaluate(() => window.__bzTrangChu3d.dong()); await p.waitForTimeout(2500);
      const a2 = await p.evaluate(() => window.__bzTrangChu3d.dong());
      assert.ok(Math.abs(a1.moc - a2.moc) > 0.5, 'cẩu nâng hạ container (' + a1.moc.toFixed(1) + ' → ' + a2.moc.toFixed(1) + ')');
      assert.ok(Math.hypot(a1.tau[0] - a2.tau[0], a1.tau[1] - a2.tau[1]) > 1, 'tàu đang chạy');
      assert.ok([a1, a2].every(a => a.tauR <= 0.96), 'tàu luôn nằm trên sa bàn (' + a1.tauR.toFixed(2) + ', ' + a2.tauR.toFixed(2) + ')');
      assert.equal(await p.evaluate(() => window.__bzTrangChu3d.den), 0, 'chế độ sáng không có đèn');
      assert.deepEqual(errs, [], 'sáng: không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo({ theme: 'dark' }); await cho(p);
      assert.ok(await p.evaluate(() => window.__bzTrangChu3d.den) >= 8, 'chế độ tối có đèn ở cảng, ghe và các thành phố trên địa cầu');
      assert.deepEqual(errs, [], 'tối: không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo({ rm: 'reduce' });
      await p.mouse.move(40, 450); await p.waitForTimeout(2000); await p.mouse.move(1400, 450); await p.waitForTimeout(1000);
      const r = await p.evaluate(() => ({ nap: !!window.__bzTrangChu3d, t: [...document.querySelectorAll('.hp-stage img')].map(i => i.style.translate + i.style.rotate).join('') }));
      assert.ok(!r.nap && r.t === '', 'giảm chuyển động: không nạp cảnh, ảnh không dịch, không xoay');
      assert.deepEqual(errs, [], 'giảm chuyển động: không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ trang-chu-3d-dong đạt');
})().catch(e => { console.error(e); process.exit(1); });
