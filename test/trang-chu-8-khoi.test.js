/* Trang chủ gọn (đặc tả 017, PR 3 – 02/12/2026; chị chọn hai phương án đề xuất):
 * - 4 thẻ game gọn một hàng trên máy tính; dòng «Bản khác / Cho lớp học» gập trong «Bản khác & cho lớp học»;
 * - khối «Công cụ bổ trợ» (IE Lab, AIBIS, Lab thực hành, Thư viện tình huống) chuyển sang games.html#cong-cu, trang chủ còn một dòng liên kết;
 * - khối bằng chứng thành dải 4 con số, mỗi số dẫn tới nguồn; ba cam kết và lộ trình nghiên cứu gập trong «Xem thêm»;
 * - khối đội ngũ bản ngắn (2 người + liên kết Đội ngũ, Tầm nhìn, Bằng chứng, Kho nhạc), thẻ Cổng Trò Chơi Sử Việt giữ nguyên;
 * - tối đa 1 viên tin trên trang chủ (tin UMK chỉ hiện 13–30/11/2026).
 * Kiểm: trang chủ ≤ 6,6 màn (1 440 × 900) và ≤ 12,6 màn (390 × 844), trước đây 10,4 và 19,2. Ngày 04/12/2026 chị duyệt nâng từ 6 và 12
 *   lên 6,6 và 12,6 (bản EN 12,5 lên 13) để có dải «Bến BizOn 3D» dưới hero (đặc tả 021, PR 4), dài thêm khoảng nửa màn; các phần trên đúng; không tràn ngang; không lỗi JS.
 * Ngày 05/12/2026 chị duyệt nâng tiếp lên khoảng 13 màn ở điện thoại cho khối «Thử 30 giây» (đặc tả 022, PR 2; kết quả chỉ mở khi bấm):
 *   1 440 px 7,2 · 390 px 13,1 · 390 px EN 13,3 (đo được 7,05 · 13,00 · 13,18). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const home = R('index.html'), games = R('games.html');
assert.equal(home, R('academia3d-v2.html'), 'index.html giống hệt academia3d-v2.html');
assert.ok(!home.includes('class="hp-tools-head"') && home.includes('href="games.html#cong-cu"'), 'trang chủ không còn khối công cụ, có liên kết tới games.html#cong-cu');
assert.ok(games.includes('id="cong-cu"') && games.includes('href="css/cong-cu-bo-tro.css"') && fs.existsSync(path.join(ROOT, 'css/cong-cu-bo-tro.css')), 'games.html có mục Công cụ bổ trợ và CSS riêng');
for (const id of ['hp-aibis', 'hp-tinh-huong']) assert.ok(games.includes('id="' + id + '"'), 'games.html có thẻ #' + id);
assert.equal((home.match(/<details class="hp-more-ver"><summary/g) || []).length, 4, '4 thẻ game có mục «Bản khác & cho lớp học» gập lại');
assert.ok(R('sw.js').includes("'./css/cong-cu-bo-tro.css'"), 'sw.js tải trước css/cong-cu-bo-tro.css');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1058, 'sw.js ≥ v1058');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.error('✗ ' + m); } };
  for (const [w, h, maxMan, lang] of [[1440, 900, 7.2, 'vi'], [390, 844, 13.1, 'vi'], [390, 844, 13.3, 'en']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); const tag = w + ' px ' + lang;
    p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.clock.setFixedTime(new Date('2026-12-05T09:00:00'));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/index.html', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(800);
    const d = await p.evaluate(() => ({
      man: document.documentElement.scrollHeight / innerHeight, sw: document.documentElement.scrollWidth - innerWidth,
      news: [...document.querySelectorAll('.hp-hero .hp-news')].filter(a => !a.hidden && a.getBoundingClientRect().height > 0).length,
      stats: [...document.querySelectorAll('.hp-stats a')].map(a => ({ href: a.getAttribute('href'), b: a.querySelector('b').textContent.trim(), h: a.getBoundingClientRect().height })),
      cards: [...document.querySelectorAll('.hp-games > .hp-game')].map(c => Math.round(c.getBoundingClientRect().top)),
      ver: [...document.querySelectorAll('.hp-more-ver:not(.hp-more-bc)')].map(x => ({ open: x.open, sh: x.querySelector('summary').getBoundingClientRect().height, n: x.querySelectorAll('a').length })),
      people: [...document.querySelectorAll('.hp-people b')].map(x => x.textContent.trim()), links: [...document.querySelectorAll('.hp-people-links a')].map(a => a.getAttribute('href')),
      suViet: !!document.getElementById('hp-su-viet'), tools: document.querySelector('.hp-tools-link a') && document.querySelector('.hp-tools-link a').getBoundingClientRect().height
    }));
    ok(d.man <= maxMan, tag + ': trang chủ dài ' + d.man.toFixed(2) + ' màn (≤ ' + maxMan + ')');
    ok(d.sw <= 0, tag + ': không tràn ngang');
    ok(d.news <= 1, tag + ': tối đa 1 viên tin (' + d.news + ')');
    ok(d.stats.length === 4 && d.stats.every(s => s.h >= 44), tag + ': dải 4 con số, mỗi ô ≥ 44 px');
    for (const s of d.stats) { const [f, a] = s.href.split('#'); ok(fs.existsSync(path.join(ROOT, f)) && (!a || R(f).includes('id="' + a + '"')), tag + ': số «' + s.b + '» dẫn tới nguồn có thật ' + s.href); }
    ok(d.cards.length === 4 && (w < 1100 || new Set(d.cards).size === 1), tag + ': 4 thẻ game' + (w >= 1100 ? ' trên một hàng' : ''));
    ok(d.ver.length === 4 && d.ver.every(v => !v.open && v.sh >= 44 && v.n >= 1), tag + ': «Bản khác & cho lớp học» gập sẵn, tiêu đề ≥ 44 px, có liên kết');
    ok(d.people.length === 2 && ['doi-ngu.html', 'dinh-huong.html', 'bang-chung.html', 'am-nhac.html'].every(x => d.links.includes(x)), tag + ': khối đội ngũ ngắn đủ 2 người và 4 liên kết');
    ok(d.suViet && d.tools >= 44, tag + ': còn thẻ Cổng Trò Chơi Sử Việt; liên kết Công cụ bổ trợ ≥ 44 px');
    if (w === 1440) {
      await p.click('.hp-games > .hp-game:nth-child(3) .hp-more-ver summary'); await p.waitForTimeout(100);
      ok(await p.evaluate(() => { const d = document.querySelector('.hp-games > .hp-game:nth-child(3) .hp-more-ver'); return d.open && [...d.querySelectorAll('a')].some(a => /Ho Chieu Mini 3D\.html/.test(decodeURI(a.getAttribute('href'))) && a.getBoundingClientRect().height > 0); }), tag + ': mở «Bản khác» của Hộ Chiếu Thương Hiệu thấy «Rút gọn 3D»');
    }
    await ctx.close();
  }
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push('games: ' + e.message));
    await p.goto(BASE + '/games.html#cong-cu', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(800);
    const g = await p.evaluate(() => ({ n: document.querySelectorAll('#cong-cu .hp-tool').length, top: document.getElementById('cong-cu').getBoundingClientRect().top, sw: document.documentElement.scrollWidth - innerWidth,
      bg: getComputedStyle(document.querySelector('#cong-cu .hp-tool')).borderRadius }));
    ok(g.n >= 4 && g.top < 300 && g.sw <= 0 && g.bg !== '0px', 'games.html#cong-cu: đủ thẻ công cụ (' + g.n + ') có kiểu dáng, nhảy tới đúng mục, không tràn (' + JSON.stringify(g) + ')');
    await ctx.close(); }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('trang-chu-8-khoi: ' + fails + ' lỗi'); process.exit(1); }
  console.log('trang-chu-8-khoi: đạt');
})().catch(e => { console.error(e); process.exit(1); });
