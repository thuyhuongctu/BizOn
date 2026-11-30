/* Thị trường động (js/market-dynamic.js) – hiện ngày giờ thật (30/11/2026, Hương hỏi: «Thị trường động nhưng lại
 * không hiển thị ngày giờ theo thời gian thực?»).
 * - Cạnh nhãn ● LIVE có đồng hồ thật của máy: «Thứ Hai, 30/11/2026 · 14:05:07», nhảy từng giây.
 * - Dưới đồ thị giá: «Giá cập nhật HH:MM:SS · mỗi 1,2 giây».
 * - «Điều gì đã thay đổi» ghi lúc chốt vòng; mỗi tin thị trường ghi giờ ra tin.
 * - TV trong văn phòng: «● LIVE HH:MM».
 * - Sửa lỗi: mở bảng lần đầu thì hàm vẽ lỗi lúc mồi nhịp giá và bị gỡ, nên giá «LIVE» đứng yên.
 * Giá live vẫn là dao động mô phỏng (chỉ hiển thị); chỉ thời điểm là thật. */
'use strict';
const fs = require('fs'), path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'market-dynamic.js'), 'utf8');
check(/m\.news\.unshift\(\{ round: n, at: Date\.now\(\)/.test(src), 'tin thị trường lưu thời điểm ra tin');
check(/m\.changesAt = Date\.now\(\)/.test(src), 'lưu thời điểm chốt vòng');
check(/clearInterval\(clk\)/.test(src), 'đồng hồ dừng khi đóng bảng');
check(/<i>● LIVE \$\{hm\(Date\.now\(\)\)\}<\/i>/.test(src), 'TV văn phòng hiện giờ cạnh LIVE');

const TRANG = BASE + '/__thi-truong-gio-thuc.html';
const HTML = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>tt</title></head><body>
<script>window.T = (vi, en) => (window.__en ? en : vi);</script>
<script src="js/engine.js"></script><script src="js/market-dynamic.js"></script></body></html>`;

async function mo(browser, en) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(TRANG, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML }));
  // Thứ Hai 30/11/2026 14:05:00 giờ máy.
  await p.clock.install({ time: new Date(2026, 10, 30, 14, 5, 0) });
  if (en) await p.addInitScript(() => { window.__en = true; });
  await p.goto(TRANG, { waitUntil: 'load' });
  await p.evaluate(() => {
    const s = newGameState({ email: 'test@vlute.edu.vn', teamName: 'Đội giờ thật', role: 'CEO' }); window.S = s;
    const d = { price: 150, production: 2000, marketing: 50, rd: 30, workers: 45, training: 0, funding: 'equity', paymentTerm: 30 };
    simulateRound(s, Object.assign({}, d)); simulateRound(s, Object.assign({}, d));
    BizonMarket.open({ result: true });
  });
  return { ctx, p, errs };
}

(async () => {
  const browser = await chromium.launch();
  try {
    const { ctx, p, errs } = await mo(browser, false);
    const a = await p.evaluate(() => ({
      clk: document.querySelector('#bzmk .clk span')?.textContent || '',
      upd: document.querySelector('#bzmk .upd')?.textContent || '',
      at: document.querySelector('#bzmk h3 .at')?.textContent || '',
      news: [...document.querySelectorAll('#bzmk .nw p')].map(e => e.textContent),
      live: !!document.querySelector('#bzmk .live'),
      ngang: document.documentElement.scrollWidth <= innerWidth + 1,
    }));
    check(a.live, 'bảng thị trường mở, có nhãn LIVE');
    check(/^Thứ Hai, 30\/11\/2026 · 14:05:0\d$/.test(a.clk), 'đồng hồ cạnh LIVE hiện thứ, ngày, giờ thật: ' + a.clk);
    check(/^Giá cập nhật 14:05:\d\d · mỗi 1,2 giây$/.test(a.upd), 'dòng giá cập nhật lúc: ' + a.upd);
    check(/chốt vòng lúc 14:05$/.test(a.at), '«Điều gì đã thay đổi» ghi lúc chốt vòng: ' + a.at);
    const tinCoGio = a.news.filter(t => /Sau vòng \d · lúc 14:05 · /.test(t)).length;
    check(a.news.length === 0 || tinCoGio === a.news.filter(t => /^Sau vòng/.test(t)).length, `tin thị trường ghi giờ ra tin (${tinCoGio}/${a.news.length})`);
    check(a.ngang, 'không tràn ngang ở 375 px');

    await p.clock.runFor(3000);
    const b = await p.evaluate(() => ({ clk: document.querySelector('#bzmk .clk span')?.textContent || '', upd: document.querySelector('#bzmk .upd')?.textContent || '' }));
    check(/14:05:0[3-4]$/.test(b.clk) && b.clk !== a.clk, 'đồng hồ chạy theo giây: ' + a.clk + ' → ' + b.clk);
    // Lỗi cũ: mở bảng khi nhịp giá chưa chạy thì hàm vẽ lỗi lúc mồi và bị gỡ → giá «LIVE» đứng yên mãi.
    check(/14:05:0[2-3]/.test(b.upd), 'bảng vẽ lại theo nhịp giá 1,2 s (giá LIVE không đứng yên): ' + b.upd);

    await p.clock.fastForward('26:00:00'); await p.clock.runFor(2500);
    const c = await p.evaluate(() => ({ clk: document.querySelector('#bzmk .clk span')?.textContent || '', at: document.querySelector('#bzmk h3 .at')?.textContent || '' }));
    check(/^Thứ Ba, 01\/12\/2026 · 16:05:0[4-7]$/.test(c.clk), 'qua ngày thì đổi thứ và ngày: ' + c.clk);
    check(/chốt vòng lúc 14:05 · 30\/11$/.test(c.at), 'chốt vòng hôm trước thì ghi kèm ngày: ' + c.at);

    await p.evaluate(() => document.querySelector('#bzmk .x').click());
    check(!(await p.$('#bzmk')), 'đóng bảng được');
    check(errs.length === 0, 'không lỗi JS' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await ctx.close();

    const e = await mo(browser, true);
    const clkEn = await e.p.evaluate(() => document.querySelector('#bzmk .clk span')?.textContent || '');
    check(/^Mon, 30 Nov 2026 · 14:05:0\d$/.test(clkEn), 'bản tiếng Anh: ' + clkEn);
    await e.ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? `\n✗ ${fails} kiểm tra hỏng` : '\n✓ Thị trường động hiện ngày giờ thật');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
