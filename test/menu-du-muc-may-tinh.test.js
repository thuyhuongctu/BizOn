/* Menu máy tính hiện đủ 10 mục (02/12/2026). Trước đây thanh menu rộng tối đa 1 200 px nhưng 10 mục cần ~900 px (EN) và
 * ~940 px (VI), trong khi chỗ trống chỉ ~700 px: «Bằng chứng / Evidence», «Pilot», «Đội ngũ / About» bị cắt mất ở mọi màn
 * máy tính, kể cả 1 920 px, và không có dấu hiệu cuộn. Nay ≥ 1 480 px thanh nới tới 1 480 px, 821–1 479 px mục trang
 * xuống hàng 2 và cụm nút bên phải dạt về mép phải. Kiểm ở trang chủ và một trang khác, VI và EN:
 * - đủ 10 mục, mục nào cũng nằm trọn trong khung (không phải cuộn), danh sách không tràn;
 * - đúng chỗ: ≥ 1 480 px trên thanh, < 1 480 px ở hàng 2; cụm nút bên phải sát mép phải thanh;
 * - trang không tràn ngang; không lỗi JS; hai tệp CSS có cùng quy tắc. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
for (const f of ['css/bizon-clay.css', 'css/bizon-clay-chrome.css']) {
  const c = R(f);
  assert.match(c, /@media \(max-width:1479px\)\{\s*#clay-nav \.cn-links\{display:none\}\s*#clay-nav \.cn-row2\{display:flex\}/, f + ': < 1480 px mục trang ở hàng 2');
  assert.match(c, /@media \(min-width:1480px\)\{\s*#clay-nav\{max-width:1480px\}/, f + ': ≥ 1480 px thanh rộng 1480 px');
}
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.error('✗ ' + m); } };
  for (const pg of ['index.html', 'games.html']) for (const lang of ['vi', 'en']) for (const w of [1200, 1280, 1366, 1440, 1479, 1480, 1536, 1920]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(pg + ' ' + w + ': ' + e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(400);
    const d = await p.evaluate(() => {
      const n = document.getElementById('clay-nav'), vis = e => e && getComputedStyle(e).display !== 'none';
      const box = [n.querySelector('.cn-links'), n.querySelector('.cn-row2')].find(vis);
      const br = box.getBoundingClientRect(), bar = n.querySelector('.cn-bar').getBoundingClientRect(), rr = n.querySelector('.cn-right').getBoundingClientRect();
      const a = [...box.querySelectorAll('a')].map(x => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), inside: r.left >= br.left - 1 && r.right <= br.right + 1 && r.width > 0 }; });
      return { where: box.classList.contains('cn-links') ? 'bar' : 'row2', n: a.length, out: a.filter(x => !x.inside).map(x => x.t), scroll: box.scrollWidth - box.clientWidth, gapRight: Math.round(bar.right - rr.right), sw: document.documentElement.scrollWidth - innerWidth };
    });
    const tag = pg + ' ' + lang + ' ' + w + ' px';
    ok(d.n === 10, tag + ': có ' + d.n + ' mục, cần 10');
    ok(!d.out.length && d.scroll <= 1, tag + ': mục bị cắt ' + JSON.stringify(d.out) + ', phần thừa ' + d.scroll + ' px');
    ok(d.where === (w >= 1480 ? 'bar' : 'row2'), tag + ': mục trang ở ' + d.where);
    ok(d.gapRight <= 24, tag + ': cụm nút bên phải cách mép phải ' + d.gapRight + ' px');
    ok(d.sw <= 0, tag + ': trang tràn ngang ' + d.sw + ' px');
    await ctx.close();
  }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('menu-du-muc-may-tinh: ' + fails + ' lỗi'); process.exit(1); }
  console.log('menu-du-muc-may-tinh: đạt');
})().catch(e => { console.error(e); process.exit(1); });
