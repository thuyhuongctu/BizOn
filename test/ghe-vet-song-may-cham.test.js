/* Bến Phù Sa 3D: ghe vẫn để lại vệt sóng trên máy vẽ chậm (30/11/2026).
 * Lỗi cũ: vệt sóng chỉ sinh ở khung hình rơi vào giữa chuyến (tốc độ > 0,25). Máy CI vẽ 3D bằng phần mềm có lúc không có
 * khung nào trong khoảng đó, ghe cập bến mà không có vệt sóng → test «có vệt sóng sau lái» (di-lai-tu-nhien) hỏng thất thường.
 * Test này giữ đồng hồ của trang (performance.now và requestAnimationFrame) để tái hiện đúng tình huống: chỉ một khung hình
 * chạy sau khi chuyến đã hết thời gian. Chuyến nào cũng phải để lại ít nhất một vệt sóng. */
'use strict';
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block' });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await page.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-bps-tour-seen', '1'); sessionStorage.setItem('bps-hs', '1'); } catch (e) {} });
    await page.goto(BASE + '/ben-phu-sa-3d.html', { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__bps3d && window.__bps, null, { timeout: 60000 });
    // Giữ đồng hồ: thời gian chỉ trôi khi test gọi __step, khung hình chỉ chạy khi test cho phép.
    await page.evaluate(() => {
      const real = performance.now.bind(performance); window.__t = real(); performance.now = () => window.__t;
      const q = window.__rafq = []; window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
      window.__step = ms => { window.__t += ms; q.splice(0).forEach(cb => cb(window.__t)); };
    });
    await page.waitForFunction(() => window.__rafq.length > 0, null, { timeout: 10000 });
    // Ghe hàng bông, tuần 1 (như test đi lại tự nhiên)
    await page.evaluate(() => { window.ftTeam(0); window.ftStart(); window.ftPick('menu', 0); window.ftPick('loc', 3); window.ftPick('m', 0); window.ftCommit(); });
    let started = false;
    for (let i = 0; i < 400 && !started; i++) { await page.evaluate(() => window.__step(1)); started = await page.evaluate(() => window.__bps3d.me && window.__bps3d.moving > 0); if (!started) await page.waitForTimeout(25); }
    check(started, 'ghe bắt đầu chuyến');
    const before = await page.evaluate(() => window.__bps3d.wakes.filter(w => w.visible).length);
    check(before === 0, 'chưa có vệt sóng khi ghe vừa rời bến');
    // Máy vẽ chậm: khung kế tiếp tới khi chuyến (1,6 s) đã hết
    // (khi khung 3D bị bảng che, trang chỉ xử lý 1/6 khung: cho thêm vài khung mà đồng hồ đứng yên)
    await page.evaluate(() => { window.__step(5000); for (let i = 0; i < 6 && window.__bps3d.moving > 0; i++) window.__step(0); });
    const after = await page.evaluate(() => ({ moving: window.__bps3d.moving, wakes: window.__bps3d.wakes.filter(w => w.visible).length }));
    check(after.moving === 0 && after.wakes >= 1, 'chỉ một khung hình sau khi cập bến vẫn có vệt sóng sau lái (' + after.wakes + ')');
    check(errors.length === 0, 'không lỗi JS' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nghe-vet-song-may-cham: ok');
  process.exit(fails ? 1 : 0);
})();
