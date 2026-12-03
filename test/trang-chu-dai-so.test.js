/* Dải số trên trang chủ (03/12/2026, ảnh chị gửi): luật chung «liên kết trong li có gạch chân» (css/bizon-clay.css) gạch cả
 * 4 thẻ số, và trên điện thoại 4 thẻ chồng dọc cao hơn nửa màn hình. Kiểm:
 * - thẻ số (.hp-stat) không gạch chân, cả sáng lẫn tối;
 * - ≤ 600 px: lưới 2 × 2 (hai thẻ cùng hàng), dải số thấp hơn 300 px ở 390 px; máy tính: 4 thẻ một hàng, có mũi tên;
 * - thẻ cao ≥ 44 px (vùng chạm), không tràn ngang ở 360 px; index.html trùng academia3d-v2.html;
 * - có thẻ lớp Việt Nam (49 cặp phiếu, 2 lớp ĐH Cần Thơ 10/2026) giữa n = 40 và lớp quốc tế. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
assert.equal(R('index.html'), R('academia3d-v2.html'), 'index.html trùng academia3d-v2.html');
assert.equal((R('index.html').match(/<a class="hp-stat" href=/g) || []).length, 4, 'bốn thẻ số có class hp-stat');
// 03/12/2026 (chị yêu cầu): dải bằng chứng có cả lớp Việt Nam (đợt 10/2026, ĐH Cần Thơ) bên cạnh n = 40 và lớp quốc tế UM Kendari
{ const h = R('index.html'), the = [...h.matchAll(/<a class="hp-stat" href="([^"]+)">([\s\S]*?)<\/a>/g)].map(m => m[1]);
  assert.deepEqual(the.slice(0, 3), ['bang-chung.html#quy-mo', 'bang-chung.html#dot-10-2026', 'bang-chung.html#lop-quoc-te-umk'], 'thứ tự: n = 40, lớp Việt Nam, lớp quốc tế');
  assert.match(h, /<b data-en="49 pairs">49 cặp<\/b><span data-en="pre–post surveys · 2 classes at Can Tho University, 10\/2026">phiếu trước–sau · 2 lớp tại ĐH Cần Thơ, 10\/2026<\/span>/, 'thẻ lớp Việt Nam VI/EN');
  assert.match(R('bang-chung.html'), /id="dot-10-2026"[\s\S]{0,400}125 phiếu, 49 cặp ghép/, 'số 49 cặp khớp mục 2b trang Bằng chứng'); }

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  for (const [w, theme] of [[390, 'dark'], [390, 'light'], [360, 'dark'], [1280, 'dark'], [1280, 'light']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(t => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); } catch (e) {} }, theme);
    const p = await ctx.newPage();
    await p.route(/\.(mp3|m4a|mp4|webm)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/index.html', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(300);
    const d = await p.evaluate(() => {
      const a = [...document.querySelectorAll('.hp-stats .hp-stat')], r = a.map(x => x.getBoundingClientRect());
      return { n: a.length, gach: a.filter(x => getComputedStyle(x).textDecorationLine !== 'none').length, cao: document.querySelector('.hp-stats').getBoundingClientRect().height,
        hang1: r.filter(x => Math.abs(x.top - r[0].top) < 2).length, minH: Math.min(...r.map(x => x.height)),
        muiTen: getComputedStyle(a[0], '::after').content, sw: document.documentElement.scrollWidth - innerWidth };
    });
    const tag = w + ' px ' + theme;
    ok(d.n === 4 && d.gach === 0, tag + ': 4 thẻ số, không gạch chân');
    ok(d.minH >= 44, tag + ': thẻ cao ≥ 44 px (' + Math.round(d.minH) + ')');
    ok(d.sw <= 0, tag + ': không tràn ngang');
    if (w <= 600) { ok(d.hang1 === 2, tag + ': lưới 2 × 2 (hai thẻ mỗi hàng)'); if (w === 390) ok(d.cao < 300, tag + ': dải số gọn, cao ' + Math.round(d.cao) + ' px < 300'); ok(d.muiTen === 'none', tag + ': bỏ mũi tên cho đủ chỗ chữ'); }
    else { ok(d.hang1 === 4, tag + ': 4 thẻ một hàng'); ok(/→/.test(d.muiTen), tag + ': có mũi tên báo bấm được'); }
    await ctx.close();
  }
  await b.close();
  if (fails) { console.error('trang-chu-dai-so: ' + fails + ' lỗi'); process.exit(1); }
  console.log('trang-chu-dai-so: đạt');
})().catch(e => { console.error(e); process.exit(1); });
