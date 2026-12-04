/* Đặc tả 021 – hero 3D trên trang chủ (PR 1): địa cầu giao thương thay mặt trời trống đồng, sa bàn sông ra biển thay
 * bệ tròn, ảnh Lumina, thầy Tu Phan, Tèo Soi giữ nguyên.
 * Tĩnh: mô-đun, importmap, đoạn nạp lười; index.html trùng byte academia3d-v2.html; sw.js.
 * Trình duyệt (Chromium + SwiftShader):
 * - 1 440 px: cảnh vẽ khung, .hp-stage có lớp co-3d, mặt trời và bệ mờ đi, ảnh nhân vật không đổi chỗ, cỡ (± 1 px);
 * - tab ẩn thì ngừng vẽ; đổi sáng/tối thì dựng lại với màu mới;
 * - 390 px, giảm chuyển động, Tiết kiệm dữ liệu: không tải three.js;
 * - không lỗi JS, không tràn ngang; LCP không chậm hơn bản không có 3D quá 5 % (+ 150 ms dung sai máy thử), CLS < 0,1. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const idx = read('index.html');
assert.ok(fs.existsSync(path.join(__dirname, '..', 'js/trang-chu-3d.js')), 'có js/trang-chu-3d.js');
assert.match(read('js/trang-chu-3d.js'), /from 'three'/, 'mô-đun dùng three qua importmap (bản r184 trong js/vendor)');
assert.match(idx, /<script type="importmap">\{ "imports": \{ "three": "\.\/js\/vendor\/three\.module\.min\.js" \} \}<\/script>/, 'trang chủ có importmap trỏ three bản chuẩn');
assert.match(idx, /import\('\.\/js\/trang-chu-3d\.js'\)/, 'nạp mô-đun bằng import() lười');
assert.match(idx, /min-width:1024px/, 'chỉ nạp ở màn ≥ 1 024 px');
assert.match(idx, /prefers-reduced-motion: reduce/, 'không nạp khi giảm chuyển động');
assert.match(idx, /saveData/, 'không nạp khi Tiết kiệm dữ liệu');
assert.match(idx, /requestIdleCallback/, 'chờ trình duyệt rảnh');
assert.ok(idx === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
const sw = read('sw.js');
assert.ok(+(sw.match(/bizon-v(\d+)/) || [])[1] >= 1088, 'sw.js ≥ bizon-v1088');
assert.ok(sw.includes("'./js/trang-chu-3d.js'") && sw.includes("'./js/trang-chu-3d-dat.js'"), 'sw.js lưu hai tệp mô-đun');

const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const ANH = '.hp-stage > img';

async function moTrang(b, { w = 1440, theme = 'light', rm = 'no-preference', chan3d = false, saveData = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, reducedMotion: rm, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = [], ycThree = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('request', r => { if (/three\.(core|module)\.min\.js/.test(r.url())) ycThree.push(r.url()); });
  await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
  if (chan3d) await p.route(/trang-chu-3d\.js/, r => r.abort());
  await p.addInitScript(([t, sd]) => {
    try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); } catch (e) {}
    if (sd) Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' } });
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  }, [theme, saveData]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  return { ctx, p, errs, ycThree };
}
const hopAnh = p => p.$$eval(ANH, a => a.map(i => [i.offsetLeft, i.offsetTop, i.offsetWidth, i.offsetHeight]));

(async () => {
  const b = await chromium.launch({ args: ARGS });
  try {
    /* 1 440 px sáng: dựng cảnh, giữ ảnh */
    {
      const { ctx, p, errs } = await moTrang(b);
      const truoc = await hopAnh(p);
      await p.waitForFunction(() => window.__bzTrangChu3d && window.__bzTrangChu3d.khung > 20, null, { timeout: 60000 });
      const r = await p.evaluate(() => ({
        co: document.querySelector('.hp-stage').classList.contains('co-3d'), cv: document.querySelectorAll('.hp-stage > canvas.hp-3d').length,
        aria: document.querySelector('canvas.hp-3d').getAttribute('aria-hidden'), dau: document.querySelector('.hp-stage').firstElementChild.tagName,
        mauSong: window.__bzTrangChu3d.mau.song
      }));
      assert.ok(r.co && r.cv === 1 && r.aria === 'true' && r.dau === 'CANVAS', '1440: có đúng một canvas aria-hidden, nằm đầu .hp-stage, sân khấu có lớp co-3d');
      await p.waitForTimeout(800);
      const op = await p.evaluate(() => [getComputedStyle(document.querySelector('.hp-sun')).opacity, getComputedStyle(document.querySelector('.hp-base')).opacity]);
      assert.deepEqual(op, ['0', '0'], '1440: mặt trời trống đồng và bệ tròn mờ đi khi có cảnh');
      const sau = await hopAnh(p);
      assert.ok(truoc.length >= 5 && truoc.every((a, i) => a.every((v, k) => Math.abs(v - sau[i][k]) <= 1)), '1440: ' + truoc.length + ' ảnh trên sân khấu không đổi chỗ, cỡ');
      /* ngừng vẽ khi tab ẩn */
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
      const k1 = await p.evaluate(() => window.__bzTrangChu3d.khung); await p.waitForTimeout(700);
      const k2 = await p.evaluate(() => window.__bzTrangChu3d.khung);
      assert.ok(k2 - k1 <= 1, 'tab ẩn: ngừng vẽ (' + k1 + ' → ' + k2 + ')');
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.waitForTimeout(700);
      assert.ok(await p.evaluate(k => window.__bzTrangChu3d.khung > k, k2), 'tab hiện lại: vẽ tiếp');
      /* đổi sang tối: dựng lại, màu sông theo --clay-c1 bản tối */
      await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
      await p.waitForTimeout(800);
      const r2 = await p.evaluate(() => ({ mau: window.__bzTrangChu3d.mau.song, cv: document.querySelectorAll('.hp-stage > canvas.hp-3d').length }));
      assert.ok(r2.cv === 1 && r2.mau !== r.mauSong, 'đổi sáng/tối: dựng lại một canvas, màu sông đổi (' + r.mauSong + ' → ' + r2.mau + ')');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '1440: không tràn ngang');
      assert.deepEqual(errs, [], '1440: không lỗi JS');
      await ctx.close();
    }
    /* LCP, CLS: so với bản chặn 3D */
    {
      const lcp = async chan => { const { ctx, p } = await moTrang(b, { chan3d: chan }); await p.waitForTimeout(4000); const v = await p.evaluate(() => [window.__lcp, window.__cls]); await ctx.close(); return v; };
      const [l0, c0] = await lcp(true), [l1, c1] = await lcp(false);
      assert.ok(l1 <= l0 * 1.05 + 150, 'LCP có 3D ' + Math.round(l1) + ' ms ≤ không 3D ' + Math.round(l0) + ' ms × 1,05 + 150');
      assert.ok(c1 < 0.1 && c1 <= c0 + 0.01, 'CLS có 3D ' + c1.toFixed(3) + ' < 0,1 và không hơn bản không 3D (' + c0.toFixed(3) + ')');
    }
    /* Không tải three.js ở 390 px, giảm chuyển động, Tiết kiệm dữ liệu */
    for (const [ten, o] of [['390 px', { w: 390 }], ['giảm chuyển động', { rm: 'reduce' }], ['Tiết kiệm dữ liệu', { saveData: true }]]) {
      const { ctx, p, errs, ycThree } = await moTrang(b, o);
      await p.waitForTimeout(3500);
      const r = await p.evaluate(() => ({ cv: document.querySelectorAll('canvas.hp-3d').length, co: document.querySelector('.hp-stage').classList.contains('co-3d') }));
      assert.ok(ycThree.length === 0 && r.cv === 0 && !r.co, ten + ': không tải three.js, sân khấu như cũ');
      assert.deepEqual(errs, [], ten + ': không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ trang-chu-3d đạt');
})().catch(e => { console.error(e); process.exit(1); });
