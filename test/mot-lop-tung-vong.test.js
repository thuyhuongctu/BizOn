/* Đặc tả 022, PR 7 – «Một lớp, từng vòng» (câu chuyện 7) trên bang-chung.html, mục 2a.
 * Kể lại một lớp thật đã ẩn danh theo từng vòng, chỉ bằng số tổng hợp đã công bố ở mục 2 của chính trang:
 *  - biểu đồ SVG viết tay (không thư viện), có role="img" + tiêu đề, và bảng dữ liệu thay thế có th scope;
 *  - mọi con số trong biểu đồ và bảng trùng với thanh điểm ở mục 2 (QT1–QT3, KTHP: trung bình ± độ lệch chuẩn);
 *  - ba khoảnh khắc đọc từ số liệu, ba câu hỏi thảo luận, dòng «đã đối chiếu»;
 *  - nói rõ trang không công bố quyết định từng đội theo vòng (không bịa);
 *  - không có email, mã sinh viên, tên sinh viên; VI/EN; 390 px không tràn ngang. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const chu = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const so = s => +String(s).replace(',', '.');

const h = read('bang-chung.html');
/* số gốc: các thanh điểm ở mục 2 */
const goc = [...h.matchAll(/<div class="bc-bar-row">[\s\S]*?<span data-en="([\d.]+)">([\d,]+)<\/span>[\s\S]*?±<span data-en="([\d.]+)">([\d,]+)<\/span>/g)].map(m => ({ tb: so(m[2]), sd: so(m[4]), tbEn: +m[1], sdEn: +m[3] }));
assert.equal(goc.length, 4, 'mục 2 có 4 thanh điểm (QT1, QT2, QT3, KTHP)');
goc.forEach(g => assert.ok(g.tb === g.tbEn && g.sd === g.sdEn, 'mục 2: số VI và EN khớp nhau'));

const sec = (h.match(/<section class="bc-sec" id="mot-lop"[\s\S]*?<\/section>\s*<section class="bc-sec" id="dot-10-2026"/) || [''])[0];
assert.ok(sec, 'mục «Một lớp, từng vòng» (#mot-lop) nằm ngay trước mục 2b');
assert.ok(/<h2 class="bc-h2">[\s\S]*?data-en="One class, round by round[^"]*"/.test(sec), 'tiêu đề có bản EN');

/* biểu đồ */
const svg = (sec.match(/<svg[\s\S]*?<\/svg>/) || [''])[0];
assert.ok(/role="img"/.test(svg) && /aria-labelledby="ml-svg-t ml-svg-d"/.test(svg) && /<title id="ml-svg-t"/.test(svg) && /<desc id="ml-svg-d"/.test(svg), 'SVG có role="img", title và desc');
const diem = [...svg.matchAll(/<g class="ml-diem" data-tb="([\d.]+)" data-sd="([\d.]+)"/g)].map(m => ({ tb: +m[1], sd: +m[2] }));
assert.deepEqual(diem, goc.map(g => ({ tb: g.tb, sd: g.sd })), 'điểm trên biểu đồ trùng mục 2');
/* vị trí điểm: y = 260 − (v − 7,5) / 2,5 × 220 (trục 7,5–10) */
const Y = v => +(260 - (v - 7.5) / 2.5 * 220).toFixed(1);
for (const m of svg.matchAll(/<g class="ml-diem" data-tb="([\d.]+)" data-sd="([\d.]+)">\s*<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"[^>]*\/>\s*<circle[^>]*cy="([\d.]+)"/g)) {
  const tb = +m[1], sd = +m[2];
  assert.ok(Math.abs(+m[5] - Y(tb)) < 0.2, 'điểm ' + tb + ' vẽ đúng độ cao');
  assert.ok(Math.abs(+m[3] - Y(tb + sd)) < 0.2 && Math.abs(+m[4] - Y(tb - sd)) < 0.2, 'vạch ± ' + sd + ' vẽ đúng');
}
assert.ok(!/<script/.test(sec) && !/chart\.js|d3\.|echarts/i.test(h), 'biểu đồ viết tay, không thư viện');

/* bảng thay thế */
const bang = (sec.match(/<table class="ml-bang"[\s\S]*?<\/table>/) || [''])[0];
assert.ok(bang && (bang.match(/<th scope="col"/g) || []).length >= 3 && (bang.match(/<th scope="row"/g) || []).length === 4, 'bảng dữ liệu thay thế có th scope (4 hàng)');
const hang = [...bang.matchAll(/<tr><th scope="row"[\s\S]*?<\/tr>/g)].map(r => chu(r[0]));
hang.forEach((t, i) => { const g = goc[i]; assert.ok(t.includes(String(g.tb).replace('.', ',')) && t.includes(String(g.sd).replace('.', ',')), 'bảng hàng ' + (i + 1) + ' khớp mục 2 («' + t + '»)'); });

/* ba khoảnh khắc, câu hỏi thảo luận, đối chiếu, không bịa */
assert.equal((sec.match(/class="ml-khoanh"/g) || []).length, 3, 'ba khoảnh khắc');
assert.equal((sec.match(/<li class="ml-hoi"/g) || []).length, 3, 'ba câu hỏi thảo luận');
const t = chu(sec);
assert.ok(/\+0,59/.test(t) && /0,48/.test(t) && /0,71/.test(t) && /r ≈ 0,31/.test(t), 'khoảnh khắc dùng đúng số của trang (+0,59 vòng 2→3, độ lệch 0,48 → 0,71, r ≈ 0,31)');
assert.ok(/đã đối chiếu/i.test(t) && /05\/12\/2026/.test(t), 'có dòng «đã đối chiếu» kèm ngày');
assert.ok(/không công bố quyết định/i.test(t), 'nói rõ không công bố quyết định từng đội');
assert.ok(!/@|\b\d{7,}\b|\bB\d{7}\b/.test(sec), 'không có email hay mã sinh viên');
assert.ok(+((read('sw.js').match(/bizon-v(\d+)/) || [])[1]) >= 1098, 'sw.js nâng CACHE (≥ v1098)');

(async () => {
  const b = await chromium.launch();
  try {
    for (const [w, lang] of [[1440, 'vi'], [390, 'en']]) {
      const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
      await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
      await p.goto(BASE + '/bang-chung.html', { waitUntil: 'load' }); await p.waitForTimeout(600);
      const r = await p.evaluate(() => { const s = document.getElementById('mot-lop'), svg = s.querySelector('svg').getBoundingClientRect(); return { h2: s.querySelector('h2').textContent, rong: svg.width, tran: document.documentElement.scrollWidth > innerWidth, nho: [...s.querySelectorAll('p, li, td, th, summary, figcaption')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 13).length }; });
      assert.ok(!r.tran, w + ' px: không tràn ngang');
      assert.ok(r.rong > 200 && r.rong <= w, w + ' px: biểu đồ co theo bề rộng (' + r.rong.toFixed(0) + ' px)');
      assert.equal(r.nho, 0, w + ' px: chữ ≥ 13 px');
      if (lang === 'en') assert.ok(/One class, round by round/.test(r.h2), 'EN: tiêu đề tiếng Anh');
      await p.click('#mot-lop .ml-bangwrap summary');
      assert.ok(await p.$eval('#mot-lop .ml-bangwrap', d => d.open), w + ' px: mở được bảng số liệu');
      assert.deepEqual(errs, [], w + ' px: không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ mot-lop-tung-vong đạt');
})().catch(e => { console.error(e); process.exit(1); });
