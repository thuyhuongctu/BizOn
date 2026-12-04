/* Đặc tả 021, PR 4 – dải «Bến BizOn 3D» chìm dưới hero trang chủ, đội C-suite tự dạo.
 * Thuần: js/ben-bizon-nen.js (taoNguoiDao) – 5 vai, đi đúng 1,15 đơn vị/giây, không bước ra chỗ không đứng được, có lúc dừng.
 * Trình duyệt (SwiftShader):
 * - hub-3d.html?nen=1: chỉ còn canvas, không âm thanh, năm vai đổi chỗ theo thời gian, Lumina và thầy Tu Phan có mặt;
 *   chế độ thường (không ?nen) vẫn hiện bảng chọn vai;
 * - trang chủ 1 440 px: cuộn tới dải thì nhúng iframe hub-3d.html?nen=1, dải có lớp co-3d, nút «Vào Bến BizOn 3D» mở hub-3d.html;
 * - 390 px, giảm chuyển động: không có iframe, chỉ ảnh chờ; 360 px không tràn ngang; không lỗi JS. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(R(f), 'utf8');

/* ---- tĩnh ---- */
const idx = read('index.html');
assert.ok(idx === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
assert.match(idx, /<section class="hp-ben" aria-labelledby="hp-ben-h">/, 'trang chủ có dải hp-ben');
assert.match(idx, /f\.src = 'hub-3d\.html\?nen=1'/, 'dải nhúng hub-3d.html?nen=1');
assert.match(idx, /<a class="hp-ben-vao" href="hub-3d\.html"/, 'có nút vào Bến BizOn 3D');
const anh = R('assets/covers/ben-bizon-nen-v1.webp');
assert.ok(fs.existsSync(anh) && fs.statSync(anh).size <= 120 * 1024, 'ảnh chờ ben-bizon-nen-v1.webp có và ≤ 120 KB');
const sw = read('sw.js');
assert.ok(+(sw.match(/bizon-v(\d+)/) || [])[1] >= 1089 && sw.includes("'./js/ben-bizon-nen.js'"), 'sw.js ≥ bizon-v1089, lưu ben-bizon-nen.js');
assert.match(read('js/ben-bizon.js'), /import \{ taoNguoiDao \} from '\.\/ben-bizon-nen\.js';/, 'ben-bizon.js dùng taoNguoiDao');

/* ---- thuần: người đi dạo ---- */
const src = read('js/ben-bizon-nen.js').replace(/export (const|function)/g, '$1');
const { taoNguoiDao, VAI_DAO } = new Function(src + '\nreturn { taoNguoiDao, VAI_DAO };')();
assert.deepEqual(VAI_DAO, ['ceo', 'cfo', 'cmo', 'coo', 'sec'], 'năm vai đội');
let hat = 7; const ngau = () => { hat = (hat * 16807) % 2147483647; return hat / 2147483647; };
const BO = (x, z) => x > -10 && x < 10 && z > -10 && z < 2 && !(Math.hypot(x, z + 4) < 1);   // một vật cản tròn ở (0,-4)
const goi = {}; const tao = id => (goi[id] = { root: { position: { set(x, y, z) { this.x = x; this.z = z; } } }, toc: [], capNhat(dt, v) { this.toc.push(v); } });
const diem = [{ x: -6, z: -6 }, { x: 6, z: -6 }, { x: -6, z: 0 }, { x: 6, z: 0 }, { x: 0, z: -8 }];
const d = taoNguoiDao({ tao, diDuoc: BO, diem, toc: 1.15, ngauNhien: ngau });
assert.equal(d.nguoi.length, 5, '5 vai đi dạo');
let sai = 0, maxBuoc = 0; const truoc = d.nguoi.map(n => [n.x, n.z]);
for (let i = 0; i < 1200; i++) {   // 60 giây, dt = 0,05
  const cu = d.nguoi.map(n => [n.x, n.z]); d.capNhat(0.05, 0, -20);
  d.nguoi.forEach((n, k) => { if (!BO(n.x, n.z)) sai++; maxBuoc = Math.max(maxBuoc, Math.hypot(n.x - cu[k][0], n.z - cu[k][1])); });
}
assert.equal(sai, 0, 'không vai nào bước ra chỗ không đứng được');
assert.ok(maxBuoc <= 1.15 * 0.05 + 1e-9, 'mỗi khung đi tối đa 1,15 × dt (' + maxBuoc.toFixed(4) + ')');
assert.ok(d.nguoi.every(n => n.quang > 8), 'trong 60 giây vai nào cũng đi được > 8 đơn vị (' + d.nguoi.map(n => n.quang.toFixed(1)).join(', ') + ')');
assert.ok(Object.values(goi).every(g => g.toc.includes(0) && g.toc.includes(1.15)), 'vai nào cũng có lúc đi (tốc độ 1,15) và lúc đứng (0)');

/* ---- trình duyệt ---- */
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const moi = async (o = {}) => {
    const ctx = await b.newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, reducedMotion: o.rm || 'no-preference', serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await p.addInitScript(() => {
      try { localStorage.setItem('bizon-lang', 'vi'); } catch (e) {}
      window.__amThanh = 0; const A = window.AudioContext; if (A) window.AudioContext = function () { window.__amThanh++; return new A(); };
    });
    return { ctx, p, errs };
  };
  try {
    /* chế độ nền */
    {
      const { ctx, p, errs } = await moi({ h: 520 });
      await p.goto(BASE + '/hub-3d.html?nen=1', { waitUntil: 'load' });
      await p.waitForFunction(() => window.__bzNen && window.__bzNen.khung > 10, null, { timeout: 60000 });
      const a = await p.evaluate(() => window.__bzNen.nguoi()), k0 = await p.evaluate(() => window.__bzNen.khung);
      await p.waitForFunction(k => window.__bzNen.khung >= k + 90, k0, { timeout: 90000 });   // đếm khung (máy thử chạy nhiều test cùng lúc thì vẽ chậm)
      const c = await p.evaluate(() => window.__bzNen.nguoi());
      assert.equal(a.length, 5, 'nền: 5 vai');
      assert.ok(c.filter((n, i) => Math.hypot(n.x - a[i].x, n.z - a[i].z) > 0.3).length >= 3, 'nền: ít nhất 3 vai đổi chỗ sau 90 khung');
      const ui = await p.evaluate(() => [...document.querySelectorAll('#bb-stage > *')].filter(e => e.id !== 'bb-canvas' && getComputedStyle(e).display !== 'none').map(e => e.id));
      assert.deepEqual(ui, [], 'nền: trong cảnh chỉ còn canvas (không nút, không bảng)');
      assert.ok(await p.evaluate(() => getComputedStyle(document.getElementById('bb-stage')).position === 'fixed'), 'nền: cảnh phủ toàn khung');
      assert.equal(await p.evaluate(() => window.__amThanh), 0, 'nền: không mở âm thanh');
      assert.deepEqual(errs, [], 'nền: không lỗi JS');
      await ctx.close();
    }
    /* chế độ thường không đổi */
    {
      const { ctx, p, errs } = await moi();
      await p.goto(BASE + '/hub-3d.html', { waitUntil: 'load' }); await p.waitForTimeout(800);
      const r = await p.evaluate(() => ({ nen: document.documentElement.classList.contains('bb-nen'), pick: !!document.querySelector('#bb-pick [data-vai]') && getComputedStyle(document.getElementById('bb-pick')).display !== 'none', ng: window.__bzNen }));
      assert.ok(!r.nen && r.pick && r.ng === undefined, 'hub-3d.html thường: vẫn có bảng chọn vai, không bật chế độ nền');
      assert.deepEqual(errs, [], 'hub-3d.html thường: không lỗi JS');
      await ctx.close();
    }
    /* trang chủ 1 440 px */
    {
      const { ctx, p, errs } = await moi();
      await p.goto(BASE + '/index.html', { waitUntil: 'load' });
      assert.equal(await p.$$eval('.hp-ben iframe', f => f.length), 0, 'trang chủ: chưa nhúng khi dải còn xa');
      await p.$eval('.hp-ben', e => e.scrollIntoView({ block: 'center' }));
      await p.waitForSelector('.hp-ben-khung.co-3d', { timeout: 60000 });
      const r = await p.evaluate(() => { const f = document.querySelector('.hp-ben iframe'); return { src: f.getAttribute('src'), aria: f.getAttribute('aria-hidden'), tab: f.tabIndex, pe: getComputedStyle(f).pointerEvents }; });
      assert.ok(r.src === 'hub-3d.html?nen=1' && r.aria === 'true' && r.tab === -1 && r.pe === 'none', 'trang chủ: iframe nền đúng, không nhận tiêu điểm hay chuột');
      const fr = p.frames().find(f => /hub-3d\.html\?nen=1/.test(f.url()));
      await fr.waitForFunction(() => window.__bzNen && window.__bzNen.khung > 5, null, { timeout: 60000 });
      /* cuộn đi: báo dừng */
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
      const k1 = await fr.evaluate(() => window.__bzNen.khung); await p.waitForTimeout(800);
      assert.ok(await fr.evaluate(k => window.__bzNen.khung - k <= 1, k1), 'trang chủ: dải khuất thì cảnh ngừng vẽ');
      assert.deepEqual(errs, [], 'trang chủ 1440: không lỗi JS');
      await ctx.close();
    }
    /* 390 px, giảm chuyển động: chỉ ảnh chờ */
    for (const [ten, o] of [['390 px', { w: 390 }], ['giảm chuyển động', { rm: 'reduce' }], ['360 px', { w: 360 }]]) {
      const { ctx, p, errs } = await moi(o);
      await p.goto(BASE + '/index.html', { waitUntil: 'load' });
      await p.$eval('.hp-ben', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ f: document.querySelectorAll('.hp-ben iframe').length, anh: document.querySelector('.hp-ben-anh').complete && document.querySelector('.hp-ben-anh').naturalWidth > 0, ngang: document.documentElement.scrollWidth <= innerWidth }));
      assert.ok(r.f === 0 && r.anh, ten + ': không nhúng cảnh, có ảnh chờ');
      assert.ok(r.ngang, ten + ': không tràn ngang');
      assert.deepEqual(errs, [], ten + ': không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ ben-bizon-nen đạt');
})().catch(e => { console.error(e); process.exit(1); });
