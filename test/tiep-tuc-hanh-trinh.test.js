/* Đặc tả 022, PR 4 – dải «Tiếp tục hành trình» trên trang chủ và games.html (câu chuyện 4).
 * Đọc hộ chiếu hành trình 3 bậc đã lưu trên máy (localStorage 'bizon-journey', js/journey-store.js) – chỉ đọc, không ghi, không gửi.
 * - chưa có hộ chiếu, hoặc hộ chiếu hỏng: không hiện gì;
 * - đang dở: «Đội X · Bậc N: <game>» + nút «Chơi tiếp» đúng liên kết sâu của js/journey-card.js (gameLink) + «Xem hộ chiếu»;
 * - xong cả ba bậc: chúc mừng + «Xem hộ chiếu»;
 * - tên đội là chữ thuần (không chèn HTML); VI/EN; script chạy đồng bộ ngay sau chỗ đặt nên không xô lệch (CLS < 0,1). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const J = require('../js/core/journey.js');
global.BizOnJourney = J;
const Card = require('../js/journey-card.js');
const idx = read('index.html');
assert.ok(idx === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
for (const f of ['index.html', 'games.html']) {
  assert.ok(/<div id="bz-tiep-tuc" class="bz-tiep-tuc" hidden><\/div>\s*<script src="js\/tiep-tuc\.js"><\/script>/.test(read(f)), f + ': chỗ đặt dải + script đồng bộ ngay sau');
}
assert.ok(read('sw.js').includes("'./js/tiep-tuc.js'"), 'sw.js lưu sẵn js/tiep-tuc.js');
assert.ok(!/setItem|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/.test(read('js/tiep-tuc.js')), 'tiep-tuc.js chỉ đọc: không ghi localStorage, không gửi mạng, không dùng innerHTML');

const ho = (st, extra = {}) => { const p = J.createPassport({ classCode: 'KT330H', teamName: extra.teamName || 'Đội Sen Hồng', createdAt: '2026-12-01T08:00:00Z' }); p.tiers.t1.status = st[0]; p.tiers.t2.status = st[1]; p.tiers.t3.status = st[2]; if (extra.variant) p.tiers.t3.variant = extra.variant; return p; };

(async () => {
  const b = await chromium.launch();
  const mo = async (trang, raw, { w = 1440, lang = 'vi' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await p.addInitScript(([raw, l]) => {
      try { localStorage.setItem('bizon-lang', l); if (raw != null) localStorage.setItem('bizon-journey', raw); } catch (e) {}
      window.__cls = 0; new PerformanceObserver(x => { for (const e of x.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      window.__xss = 0;
    }, [raw, lang]);
    await p.goto(BASE + '/' + trang, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const e = document.getElementById('bz-tiep-tuc'); return { an: e.hidden || e.offsetParent === null, chu: e.textContent.replace(/\s+/g, ' ').trim(), links: [...e.querySelectorAll('a')].map(a => a.getAttribute('href')), img: e.querySelectorAll('img').length, cls: window.__cls, xss: window.__xss, tran: document.documentElement.scrollWidth > innerWidth }; });
    await ctx.close();
    return Object.assign(r, { errs });
  };
  try {
    for (const trang of ['index.html', 'games.html']) {
      /* chưa có hộ chiếu, hỏng */
      for (const raw of [null, '{hỏng', JSON.stringify({ a: 1 })]) {
        const r = await mo(trang, raw);
        assert.ok(r.an, trang + ': hộ chiếu ' + (raw === null ? 'không có' : 'hỏng') + ' thì không hiện dải');
        assert.deepEqual(r.errs, [], trang + ': không lỗi JS');
      }
      /* đang dở bậc 2 */
      const p2 = ho(['done', 'playing', 'pending']);
      let r = await mo(trang, JSON.stringify(p2));
      assert.ok(!r.an, trang + ': đang dở thì hiện dải');
      assert.ok(/Đội Sen Hồng/.test(r.chu) && /Bậc 2/.test(r.chu) && /Bật Nghiệp/.test(r.chu), trang + ': ghi tên đội, bậc, game («' + r.chu + '»)');
      assert.deepEqual(r.links, [Card.gameLink(p2, 't2'), 'hanh-trinh.html'], trang + ': nút Chơi tiếp đúng liên kết sâu, nút Xem hộ chiếu');
      assert.ok(r.cls < 0.1, trang + ': dải hiện ngay khi tải, CLS ' + r.cls.toFixed(3) + ' < 0,1');
      assert.deepEqual(r.errs, [], trang + ': không lỗi JS');
      /* bậc 3, biến thể sầu riêng; tiếng Anh; 390 px */
      const p3 = ho(['done', 'done', 'pending'], { variant: 'durian' });
      r = await mo(trang, JSON.stringify(p3), { w: 390, lang: 'en' });
      assert.ok(/Level 3/.test(r.chu) && /Durian Passport/.test(r.chu) && /Continue/.test(r.chu), trang + ' EN: «' + r.chu + '»');
      assert.equal(r.links[0], Card.gameLink(p3, 't3'), trang + ': bậc 3 sầu riêng đúng liên kết');
      assert.ok(!r.tran, trang + ' 390 px: không tràn ngang');
      /* xong cả ba */
      r = await mo(trang, JSON.stringify(ho(['done', 'done', 'done'])));
      assert.ok(!r.an && /cả ba bậc/.test(r.chu) && r.links.length === 1 && r.links[0] === 'hanh-trinh.html', trang + ': xong cả ba thì chúc mừng + Xem hộ chiếu («' + r.chu + '»)');
      /* tên đội chứa HTML */
      r = await mo(trang, JSON.stringify(ho(['playing', 'pending', 'pending'], { teamName: '<img src=x onerror="window.__xss=1">' })));
      assert.ok(r.img === 0 && r.xss === 0 && /<img/.test(r.chu), trang + ': tên đội hiện như chữ thuần, không chèn HTML');
    }
  } finally { await b.close(); }
  console.log('✓ tiep-tuc-hanh-trinh đạt');
})().catch(e => { console.error(e); process.exit(1); });
