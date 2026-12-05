/* Đặc tả 022, PR 3 – ô «Trích dẫn trang này» (câu chuyện 3, FR-004), theo mẫu «Cite this work» của Our World in Data.
 * Năm trang nghiên cứu có <aside class="trich-dan" data-trang="…">; js/trich-dan.js dựng từ một nguồn dữ liệu (js/trich-dan-data.js):
 *  - APA 7 cho trang web: Đỗ, T. H., & Phan, A. T. (năm, ngày tháng). Tiêu đề. BizOn. URL chuẩn (canonical);
 *  - BibTeX @misc có url;
 *  - nút «Chép» cho từng dạng, báo «Đã chép» qua aria-live;
 *  - dòng giấy phép và ngày cập nhật; VI/EN; không tràn ngang ở 390 px. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const TRANG = ['bang-chung', 'truong-hoc-thuat', 'thiet-ke-nghien-cuu', 'dinh-huong', 'khi-hau-dau-tu'];
global.window = {};
require('../js/trich-dan-data.js');
const DATA = global.window.BZ_TRICH_DAN;
assert.ok(DATA, 'js/trich-dan-data.js khai window.BZ_TRICH_DAN');
for (const t of TRANG) {
  const h = read(t + '.html');
  assert.ok(new RegExp('<aside class="trich-dan" data-trang="' + t + '"').test(h), t + ': có chỗ đặt ô trích dẫn');
  assert.ok(/<script src="js\/trich-dan-data\.js" defer><\/script>\s*<script src="js\/trich-dan\.js" defer><\/script>\s*<script src="js\/bizon-clay-i18n\.js" defer><\/script>/.test(h), t + ': nạp dữ liệu và script trích dẫn ngay trước bizon-clay-i18n.js');
  const d = DATA[t], canon = (h.match(/rel="canonical" href="([^"]+)"/) || [])[1];
  assert.ok(d && d.vi && d.en && /^\d{4}-\d{2}-\d{2}$/.test(d.capNhat), t + ': có tiêu đề VI/EN và ngày cập nhật');
  assert.equal(d.url, canon, t + ': URL trích dẫn là URL chuẩn của trang');
}
for (const f of ['js/trich-dan.js', 'js/trich-dan-data.js']) assert.ok(read('sw.js').includes("'./" + f + "'"), 'sw.js lưu sẵn ' + f);
assert.ok(!/innerHTML/.test(read('js/trich-dan.js')), 'trich-dan.js dựng bằng textContent, không dùng innerHTML');

(async () => {
  const b = await chromium.launch();
  const mo = async (t, { lang = 'vi', w = 1440 } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/' + t + '.html', { waitUntil: 'load' }); await p.waitForTimeout(500);
    await p.click('.trich-dan summary');
    return { ctx, p, errs };
  };
  try {
    {
      const { ctx, p, errs } = await mo('bang-chung');
      const apa = await p.$eval('.trich-dan .td-apa', e => e.textContent.trim());
      assert.equal(apa, 'Đỗ, T. H., & Phan, A. T. (2026, 5 tháng 12). Bằng chứng ban đầu từ lớp học thật. BizOn. https://bizonland.com/bang-chung.html', 'APA 7 đúng mẫu («' + apa + '»)');
      const bib = await p.$eval('.trich-dan .td-bib', e => e.textContent);
      assert.ok(/^@misc\{bizon-bang-chung-2026,/.test(bib.trim()) && /url = \{https:\/\/bizonland\.com\/bang-chung\.html\}/.test(bib) && /author = \{Đỗ, Thùy Hương and Phan, Anh Tú\}/.test(bib), 'BibTeX @misc có tác giả và url');
      await p.click('.trich-dan button[data-chep="apa"]'); await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => navigator.clipboard.readText()), apa, 'nút Chép đưa chuỗi APA vào bộ nhớ tạm');
      assert.ok(/Đã chép/.test(await p.$eval('.trich-dan [aria-live]', e => e.textContent)), 'báo «Đã chép» qua aria-live');
      const ghi = await p.$eval('.trich-dan .td-ghi', e => e.textContent);
      assert.ok(/Cập nhật/.test(ghi) && /©/.test(ghi), 'có ngày cập nhật và dòng bản quyền');
      assert.deepEqual(errs, [], 'không lỗi JS');
      await ctx.close();
    }
    for (const t of TRANG.slice(1)) {
      const { ctx, p, errs } = await mo(t, { lang: 'en', w: 390 });
      const apa = await p.$eval('.trich-dan .td-apa', e => e.textContent.trim());
      assert.ok(apa.startsWith('Đỗ, T. H., & Phan, A. T. (2026, December ') && apa.includes(DATA[t].en) && apa.endsWith(DATA[t].url), t + ' EN: APA tiếng Anh («' + apa + '»)');
      assert.ok(/Cite this page/.test(await p.$eval('.trich-dan summary', e => e.textContent)), t + ' EN: nhãn «Cite this page»');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), t + ' 390 px: không tràn ngang');
      assert.deepEqual(errs, [], t + ': không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ trich-dan đạt');
})().catch(e => { console.error(e); process.exit(1); });
