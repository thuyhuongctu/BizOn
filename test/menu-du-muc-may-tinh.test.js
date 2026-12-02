/* Menu máy tính hiện đủ mục, không bị cắt. 02/12/2026 (#1281): 10 mục phẳng bị cắt mất «Bằng chứng», «Pilot», «Đội ngũ»
 * ở mọi màn máy tính. Từ đặc tả 017 (cùng ngày), menu là 5 nhóm thả xuống, nên kiểm lại theo cấu trúc mới:
 * - ≥ 1 100 px: đủ 5 nút nhóm, nằm trọn trong khung (không phải cuộn), không chồng cụm nút bên phải;
 * - bấm từng nhóm: bảng mở nằm trọn trong màn hình, đủ trang con (tổng bằng số trang con trong BZ_SITE);
 * - < 1 100 px: nhóm vào bảng ☰ (xem test/menu-dien-thoai.test.js);
 * - trang chủ và trang Trò chơi, VI và EN, 1 100 · 1 280 · 1 366 · 1 440 · 1 536 · 1 920 px; trang không tràn ngang; không lỗi JS. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
/* Số trang con lấy từ BZ_SITE (từ 02/12/2026, đặc tả 017 PR 4: nhóm «Tài nguyên» có thêm Tin tức, Hỏi đáp) */
const SUB = (() => { const m = R('js/bizon-clay-nav.js').match(/var SITE = window\.BZ_SITE = window\.BZ_SITE \|\| (\{[\s\S]*?\n {2}\});/); return require('node:vm').runInNewContext('(' + m[1] + ')').groups.reduce((a, g) => a + g.items.length, 0); })();
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
for (const f of ['css/bizon-clay.css', 'css/bizon-clay-chrome.css']) {
  const c = R(f);
  assert.doesNotMatch(c, /cn-row2/, f + ': không còn hàng 2 (menu 5 nhóm vừa một hàng)');
  assert.match(c, /#clay-nav \.cn-links\{[^}]*\}/, f + ': có hộp nhóm');
  assert.doesNotMatch(c.match(/#clay-nav \.cn-links\{[^}]*\}/)[0], /overflow-x:auto/, f + ': hộp nhóm không cuộn ngang (bảng thả xuống không bị cắt)');
}
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.error('✗ ' + m); } };
  for (const pg of ['index.html', 'games.html']) for (const lang of ['vi', 'en']) for (const w of [1100, 1280, 1366, 1440, 1536, 1920]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(pg + ' ' + w + ': ' + e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    // Đo bề rộng menu bằng đúng phông của trang (assets/fonts, tải tại chỗ): chặn phông thì chữ hiện bằng phông dự phòng
    // của máy, trên máy CI (DejaVu Sans) rộng hơn khoảng 66 px nên test hỏng dù trang thật không tràn (02/12/2026).
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    const tag = pg + ' ' + lang + ' ' + w + ' px';
    const d = await p.evaluate(() => {
      const n = document.getElementById('clay-nav'), box = n.querySelector('.cn-links'), br = box.getBoundingClientRect();
      const bt = [...box.querySelectorAll('.cn-gbtn')].map(x => { const r = x.getBoundingClientRect(); return r.left >= br.left - 1 && r.right <= br.right + 1 && r.width > 0; });
      return { vis: getComputedStyle(box).display !== 'none', n: bt.length, inside: bt.every(Boolean), scroll: box.scrollWidth - box.clientWidth,
        overlap: br.right - n.querySelector('.cn-right').getBoundingClientRect().left, sw: document.documentElement.scrollWidth - innerWidth };
    });
    ok(d.vis && d.n === 5 && d.inside && d.scroll <= 1, tag + ': 5 nhóm nằm trọn trên thanh (phần thừa ' + d.scroll + ' px)');
    ok(d.overlap <= 0, tag + ': nhóm không chồng cụm nút phải (' + d.overlap + ' px)');
    ok(d.sw <= 0, tag + ': trang không tràn ngang ' + d.sw + ' px');
    let tong = 0;
    for (const g of ['tro-choi', 'giai-phap', 'nghien-cuu', 'tai-nguyen', 'gioi-thieu']) {
      await p.click('.cn-gbtn[data-g="' + g + '"]'); await p.waitForTimeout(60);
      const dd = await p.evaluate(id => { const el = document.getElementById(id), r = el.getBoundingClientRect(); return { open: !el.hidden, inside: r.left >= 0 && r.right <= innerWidth, n: el.querySelectorAll('a').length }; }, 'cn-drop-' + g);
      ok(dd.open && dd.inside && dd.n >= 3, tag + ': bảng «' + g + '» mở và nằm trọn trong màn hình');
      tong += dd.n;
    }
    ok(tong === SUB, tag + ': tổng ' + tong + ' trang con, cần ' + SUB);
    await ctx.close();
  }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('menu-du-muc-may-tinh: ' + fails + ' lỗi'); process.exit(1); }
  console.log('menu-du-muc-may-tinh: đạt');
})().catch(e => { console.error(e); process.exit(1); });
