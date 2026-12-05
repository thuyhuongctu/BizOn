/* Đặc tả 022, PR 4 – hero không xô lệch khi tải (câu chuyện 4, SC-004).
 * Rà ngày 05/12/2026: CLS = 1,0 ở games, tin-tuc, hoi-dap, lúc có lúc không. Nguyên nhân: #clay-nav được bizon-clay-nav.js
 * (defer) chèn vào đầu <body> sau lần vẽ đầu, đẩy cả trang xuống 86–92 px. Sửa: body.clay::before giữ sẵn đúng chiều cao
 * thanh menu tới khi menu vào trang (html.cn-on).
 * Đo 5 lần tải bình thường mỗi trang: 1 440 px mọi lần CLS < 0,1 (mức «tốt» của Web Vitals); 390 px mọi lần < 0,25.
 * Ở 390 px còn xô lệch nhỏ khi phông Be Vietnam Pro tải xong làm lời dẫn hero xuống thêm một dòng (font-display: swap; máy test
 * không có Arial nên phông thay thế chỉnh cỡ không có tác dụng). Việc riêng, ghi trong tasks.md của đặc tả 022. Cuộc đua «menu vào trước hay sau lần vẽ đầu» không lặp lại
 * chắc chắn được, nên phần cuối kiểm thẳng: chỗ giữ sẵn cao đúng bằng thanh menu. games.html còn viết sẵn lời dẫn và nút nhảy.
 * Thêm: chỗ giữ sẵn cao đúng bằng thanh menu (± 1 px) ở 1 440, 1 100, 1 099, 390 px; sau khi menu vào thì chỗ giữ biến mất. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
assert.ok(/body\.clay::before\{[^}]*height/.test(read('css/bizon-clay.css')), 'css/bizon-clay.css giữ chỗ cho thanh menu bằng body.clay::before');
assert.ok(/classList\.add\('cn-on'\)/.test(read('js/bizon-clay-nav.js')), 'bizon-clay-nav.js gắn html.cn-on khi chèn menu');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1093, 'sw.js ≥ bizon-v1093');

const TRANG = ['games.html', 'tin-tuc.html', 'hoi-dap.html', 'bang-chung.html', 'index.html'];
assert.ok(/<p id="ar-lead"[^>]*>[^<]{20,}<\/p>/.test(read('games.html')) && /<div id="ar-jumps"><a /.test(read('games.html')), 'games.html: lời dẫn và nút nhảy viết sẵn trong HTML');
(async () => {
  const b = await chromium.launch();
  const mo = async (w, cham) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    if (cham) await p.route(/bizon-clay-nav\.js/, async r => { await new Promise(t => setTimeout(t, cham)); await r.continue(); });
    await p.addInitScript(() => {
      try { localStorage.setItem('bizon-lang', 'vi'); } catch (e) {}
      window.__cls = 0; window.__nguon = [];
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__nguon.push(e.value.toFixed(3) + ' ' + (e.sources || []).map(s => s.node && (s.node.nodeName + (s.node.id ? '#' + s.node.id : ''))).join(',')); } }).observe({ type: 'layout-shift', buffered: true });
    });
    return { ctx, p, errs };
  };
  try {
    for (const w of [1440, 390]) for (const trang of TRANG) {
      const ra = [];
      for (let i = 0; i < 5; i++) {
        const { ctx, p, errs } = await mo(w, 0);
        await p.goto(BASE + '/' + trang, { waitUntil: 'load' });
        await p.waitForSelector('#clay-nav'); await p.waitForTimeout(1200);
        const r = await p.evaluate(() => ({ cls: window.__cls, nguon: window.__nguon }));
        ra.push(r.cls);
        assert.ok(r.cls < (w > 500 ? 0.1 : 0.25), trang + ' ' + w + ' px lần ' + (i + 1) + ': CLS ' + r.cls.toFixed(3) + ' < ' + (w > 500 ? '0,1' : '0,25') + ' (' + r.nguon.join(' | ') + ')');
        assert.deepEqual(errs, [], trang + ': không lỗi JS');
        await ctx.close();
      }
      console.log('  ' + trang + ' ' + w + ' px: CLS ' + ra.map(v => v.toFixed(3)).join(' '));
    }
    /* chỗ giữ sẵn khớp chiều cao thanh menu */
    for (const w of [1440, 1100, 1099, 390]) {
      const { ctx, p } = await mo(w, 0);
      await p.goto(BASE + '/games.html', { waitUntil: 'load' }); await p.waitForSelector('#clay-nav');
      const r = await p.evaluate(() => {
        const nav = document.getElementById('clay-nav').getBoundingClientRect().height;
        document.documentElement.classList.remove('cn-on');
        const giu = parseFloat(getComputedStyle(document.body, '::before').height);
        document.documentElement.classList.add('cn-on');
        const sau = getComputedStyle(document.body, '::before').content;
        return { nav, giu, sau };
      });
      assert.ok(Math.abs(r.nav - r.giu) <= 1, w + ' px: chỗ giữ ' + r.giu + ' px khớp thanh menu ' + r.nav + ' px');
      assert.ok(r.sau === 'none' || r.sau === 'normal', w + ' px: menu vào rồi thì chỗ giữ biến mất');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ cls-hero đạt');
})().catch(e => { console.error(e); process.exit(1); });
