/* Đặc tả 022, PR 2 – «Thử 30 giây» trên trang chủ (câu chuyện 2). Chị chọn hướng B «Đường container», kết quả mở khi bấm (05/12/2026).
 * - Bốn đường: Chính ngạch TQ, Tiểu ngạch, Đông lạnh, Nội địa; giá niêm yết viết sẵn trong HTML và phải khớp lõi mô phỏng
 *   Hộ Chiếu Sầu Riêng (vai Cơ sở đóng gói, hạt giống 20261205, vụ 1).
 * - Lõi (ho-chieu-sau-rieng-data.js, -engine.js) chỉ tải khi khối sắp vào màn hình; bấm thì kết quả (giá thực nhận, lãi vụ,
 *   «Vì sao?») hiện trong aria-live, khớp DurianEngine.forecast; nút «Chơi trọn vòng» mở lab/ho-chieu-sau-rieng.html?thu=<kênh>.
 * - ho-chieu-sau-rieng-core.js: freshDec đọc ?thu= và dồn cả 3 lô (hoặc 100 %) vào kênh đó cho ván mới (bản 2D và bản gọn v2).
 * - VI/EN, bàn phím, giảm chuyển động, không tràn ngang, CLS < 0,1, khối lúc đầu ≤ 0,65 màn ở 390 px. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const D = require('../lab/ho-chieu-sau-rieng-data.js'), E = require('../lab/ho-chieu-sau-rieng-engine.js');
const idx = read('index.html');
assert.ok(idx === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');

/* số liệu chuẩn từ lõi */
const ST = E.newGame(D, 'packer', 20261205);
const KQ = {};
for (const id of ['CN', 'BORDER', 'FROZEN', 'DOM']) {
  const alloc = {}; D.channels.forEach(c => { alloc[c.id] = c.id === id ? 100 : 0; });
  const f = E.forecast(D, ST, { priority: 'finance', linked: 0, induce: false, alloc, intel: [], option: 0 });
  const tong = f.byChannel.reduce((s, x) => s + x.qty, 0);
  KQ[id] = { niemYet: D.channels.find(c => c.id === id).priceMult * f.depotEstimate, nhan: f.revenue * 1000 / tong, lai: f.profit };
}
const vn = (x, d) => x.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const sec = (idx.match(/<section id="thu-30-giay"[\s\S]*?<\/section>/) || [''])[0];
assert.ok(sec, 'trang chủ có <section id="thu-30-giay">');
for (const id of Object.keys(KQ)) {
  const m = sec.match(new RegExp('<button type="button" class="t30-duong" data-k="' + id + '" aria-pressed="false"[^>]*>[\\s\\S]*?<b[^>]*>([\\d,]+)</b>'));
  assert.ok(m, 'nút đường ' + id + ' là <button type="button"> có giá');
  assert.equal(m[1], vn(KQ[id].niemYet, 1), id + ': giá niêm yết trong HTML khớp lõi mô phỏng (' + m[1] + ')');
}
assert.ok(/aria-live="polite"/.test(sec) && /data-en=/.test(sec), 'có vùng aria-live và chữ tiếng Anh');
assert.ok(!/ho-chieu-sau-rieng-(engine|data)\.js/.test(idx.replace(/<section id="thu-30-giay"[\s\S]*?<\/section>/, '')) || /js\/thu-30-giay\.js/.test(idx), 'trang chủ không nạp sẵn lõi mô phỏng');
assert.ok(/<script src="js\/thu-30-giay\.js" defer><\/script>/.test(idx) && fs.existsSync(path.join(__dirname, '..', 'js/thu-30-giay.js')), 'nạp js/thu-30-giay.js (defer)');
assert.ok(read('sw.js').includes("'./js/thu-30-giay.js'"), 'sw.js lưu sẵn js/thu-30-giay.js');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1094, 'sw.js ≥ bizon-v1094');

/* core.freshDec đọc ?thu= */
const lamCore = (search, lo) => {
  const ctx = { window: {}, location: { search }, console };
  ctx.window.location = ctx.location;
  if (lo) { ctx.window.DurianLots = Object.assign({}, require('../lab/ho-chieu-sau-rieng-lo.js'), { getMode: () => 'lo' }); }
  vm.createContext(ctx); vm.runInContext(read('lab/ho-chieu-sau-rieng-core.js'), ctx);
  return ctx.window.DurianCore;
};
let C = lamCore('?thu=BORDER', false);
assert.equal(C.freshDec(D, 'packer').alloc.BORDER, 100, 'chế độ chi tiết: ?thu=BORDER dồn 100 % vào tiểu ngạch');
C = lamCore('?thu=CN', true);
const a = C.freshDec(D, 'packer').alloc;
assert.ok(Math.abs(a.CN - 100) < 1e-6, 'chế độ 3 lô: ?thu=CN gửi cả 3 lô vào chính ngạch (' + JSON.stringify(a) + ')');
C = lamCore('?thu=XYZ', true);
assert.ok(Math.abs(C.freshDec(D, 'packer').alloc.DOM - 100) < 1e-6, '?thu= sai: giữ mặc định (3 lô ở chợ)');
C = lamCore('', false);
assert.deepEqual(C.freshDec(D, 'packer').alloc, Object.assign({}, D.roles.packer.defaultAlloc || D.params.defaultAlloc), 'không có ?thu=: giữ tỷ trọng mặc định');

(async () => {
  const b = await chromium.launch();
  const mo = async ({ w = 1440, lang = 'vi', rm = 'no-preference' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, reducedMotion: rm, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = [], tai = [];
    p.on('pageerror', e => errs.push(String(e)));
    p.on('request', r => { if (/ho-chieu-sau-rieng-(engine|data)\.js/.test(r.url())) tai.push(r.url()); });
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await p.route(/hub-3d\.html/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>x</title>' }));
    await p.addInitScript(l => {
      try { localStorage.setItem('bizon-lang', l); } catch (e) {}
      window.__cls = 0; new PerformanceObserver(x => { for (const e of x.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    }, lang);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' }); await p.waitForTimeout(600);
    return { ctx, p, errs, tai };
  };
  const toi = async p => { await p.$eval('#thu-30-giay', e => e.scrollIntoView({ block: 'center' })); await p.waitForFunction(() => window.__bzThu30 && window.__bzThu30.san, null, { timeout: 15000 }); };
  try {
    {
      const { ctx, p, errs, tai } = await mo({ w: 390 });
      assert.equal(tai.length, 0, '390 px: chưa cuộn tới thì chưa tải lõi mô phỏng');
      const cao = await p.$eval('#thu-30-giay', e => e.getBoundingClientRect().height);
      assert.ok(cao <= 0.65 * 844, '390 px: khối lúc đầu ≤ 0,65 màn (' + Math.round(cao) + ' px)');
      await toi(p);
      assert.ok(tai.length >= 2, 'cuộn tới thì tải lõi và dữ liệu');
      await p.click('.t30-duong[data-k="CN"]'); await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ kq: document.querySelector('#thu-30-giay [aria-live]').textContent.replace(/\s+/g, ' '), cta: (document.querySelector('#thu-30-giay .t30-cta') || {}).getAttribute && document.querySelector('#thu-30-giay .t30-cta').getAttribute('href'), chan: document.querySelector('.t30-duong[data-k="CN"]').classList.contains('bi-chan') }));
      assert.ok(r.kq.includes(vn(KQ.CN.nhan, 1)) && r.kq.includes(vn(Math.abs(KQ.CN.lai), 2)) && /mã số vùng trồng/.test(r.kq), 'CN: giá thực nhận, lãi vụ, lý do thiếu mã vùng trồng («' + r.kq.slice(0, 160) + '»)');
      assert.ok(r.chan, 'CN: đường bị chặn ở cửa khẩu');
      assert.equal(r.cta, 'lab/ho-chieu-sau-rieng.html?thu=CN', 'nút Chơi trọn vòng mở đúng game với ?thu=CN');
      await p.focus('.t30-duong[data-k="BORDER"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
      const r2 = await p.$eval('#thu-30-giay [aria-live]', e => e.textContent);
      assert.ok(r2.includes('+' + vn(KQ.BORDER.lai, 2)), 'bàn phím: Enter trên Tiểu ngạch ra lãi dương (' + vn(KQ.BORDER.lai, 2) + ')');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '390 px: không tràn ngang');
      assert.ok(await p.evaluate(() => window.__cls) < 0.1, 'CLS < 0,1');
      assert.deepEqual(errs, [], 'không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo({ lang: 'en', rm: 'reduce' });
      await toi(p);
      const chu = await p.$eval('#thu-30-giay', e => e.textContent);
      assert.ok(/Try it in 30 seconds/.test(chu) && /China official/.test(chu), 'EN: tiêu đề và tên đường tiếng Anh');
      await p.click('.t30-duong[data-k="FROZEN"]'); await p.waitForTimeout(150);
      const kq = await p.$eval('#thu-30-giay [aria-live]', e => e.textContent);
      assert.ok(/cold storage/.test(kq) && /Why\?/.test(kq), 'EN: kết quả và «Why?» tiếng Anh («' + kq.slice(0, 120) + '»)');
      assert.equal(await p.$eval('.t30-duong[data-k="FROZEN"] .t30-cont', e => getComputedStyle(e).transitionDuration), '0s', 'giảm chuyển động: container không chạy');
      assert.deepEqual(errs, [], 'EN: không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ thu-30-giay đạt');
})().catch(e => { console.error(e); process.exit(1); });
