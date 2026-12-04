/* Trang giải thích bài Oh, Rivera & Oetzel (2026, JIBS) về khả năng chống chịu khí hậu và đầu tư của tập đoàn đa quốc gia.
 * Tĩnh: số liệu đúng Bảng 2 và phần Kiểm định giả thuyết của bài (bản truy cập mở CC BY 4.0, đọc ngày 04/12/2026);
 * canonical, sitemap, liên kết từ thẻ ND-GAIN ở global.html.
 * Trình duyệt: bốn thẻ giả thuyết đổi bảng đúng, câu hỏi tự kiểm có phản hồi, biểu đồ hệ số đủ 5 thanh,
 * VI/EN, sáng/tối, 360 px không tràn ngang, không lỗi JS. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const F = 'khi-hau-dau-tu.html';
const html = read(F);

assert.match(html, /<link rel="canonical" href="https:\/\/bizonland\.com\/khi-hau-dau-tu\.html">/, 'có canonical');
assert.ok(read('sitemap.xml').includes('https://bizonland.com/khi-hau-dau-tu.html'), 'có trong sitemap.xml');
assert.ok(/href="khi-hau-dau-tu\.html"/.test(read('global.html')), 'global.html (thẻ ND-GAIN) liên kết sang trang');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1086, 'sw.js ≥ bizon-v1086');
assert.ok(read('sw.js').includes("'./khi-hau-dau-tu.html'"), 'sw.js lưu trang để xem ngoại tuyến');
assert.ok(/href:'khi-hau-dau-tu\.html'[^}]*vi:'Khí hậu và đầu tư'/.test(read('js/bizon-clay-nav.js')), 'menu Nghiên cứu (và Sơ đồ trang) có trang');
assert.ok(/id:'khi-hau-dau-tu'[^}]*loai:'nghien-cuu'[^}]*href:'khi-hau-dau-tu\.html'/.test(read('js/tin-tuc-data.js')), 'Tin tức có tin về trang');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1087, 'sw.js ≥ bizon-v1087');
/* Số liệu gốc (Bảng 2, mô hình 2–5; phần Mẫu; phần Kiểm định) */
for (const s of ['0,0576', '0,0232', 'p = 0,013', '0,0453', '0,0379', '−0,0270', '0,33', '1,3', '0,08',
  '400', '136', '155', '2003–2017', '85.456', '10.1057/s41267-026-00912-4', 'CC BY 4.0'])
  assert.ok(html.includes(s), 'trang có số liệu gốc: ' + s);
for (const s of ['0.0576', '0.0232', 'p = 0.013', '0.0453', '0.0379', '−0.0270', '85,456'])
  assert.ok(html.includes(s), 'bản EN có số liệu gốc: ' + s);
assert.ok(!/nhân quả|causes/i.test(html.replace(/không phải quan hệ nhân quả|not a causal|does not show causation/gi, '')), 'không khẳng định nhân quả');

(async () => {
  const b = await chromium.launch();
  try {
    for (const w of [360, 1280]) for (const lang of ['vi', 'en']) for (const theme of ['light', 'dark']) {
      const tag = w + ' ' + lang + ' ' + theme;
      const p = await b.newPage({ viewport: { width: w, height: 860 }, colorScheme: theme }); const errs = [];
      p.on('pageerror', e => errs.push(e.message));
      await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
      await p.addInitScript(([l, t]) => { localStorage.setItem('bizon-lang', l); localStorage.setItem('bizon-theme', t); }, [lang, theme]);
      await p.goto(BASE + '/' + F, { waitUntil: 'load' }); await p.waitForTimeout(400);
      assert.equal(await p.$$eval('#kh-bars .kh-bar', a => a.length), 5, tag + ': biểu đồ hệ số đủ 5 thanh');
      /* bốn thẻ giả thuyết */
      for (const h of ['h1', 'h2', 'h3', 'h4']) {
        await p.click('#kh-tab-' + h);
        const r = await p.evaluate(h => ({ sel: document.getElementById('kh-tab-' + h).getAttribute('aria-selected'),
          vis: [...document.querySelectorAll('.kh-panel')].filter(x => !x.hidden).map(x => x.id) }), h);
        assert.equal(r.sel, 'true', tag + ': thẻ ' + h + ' được chọn');
        assert.deepEqual(r.vis, ['kh-panel-' + h], tag + ': chỉ bảng ' + h + ' hiện');
      }
      /* phím mũi tên chuyển thẻ */
      await p.focus('#kh-tab-h4'); await p.keyboard.press('ArrowRight');
      assert.equal(await p.evaluate(() => document.activeElement.id), 'kh-tab-h1', tag + ': mũi tên phải từ H4 về H1');
      /* câu hỏi tự kiểm */
      const qs = await p.$$('.kh-q');
      assert.equal(qs.length, 3, tag + ': 3 câu hỏi tự kiểm');
      for (const q of qs) {
        const sai = await q.$('button[data-dung="0"]'); await sai.click();
        assert.ok(await q.$eval('.kh-fb', e => !e.hidden && e.classList.contains('sai')), tag + ': chọn sai có phản hồi');
        const dung = await q.$('button[data-dung="1"]'); await dung.click();
        assert.ok(await q.$eval('.kh-fb', e => !e.hidden && e.classList.contains('dung')), tag + ': chọn đúng có phản hồi');
      }
      const txt = await p.evaluate(() => document.querySelector('main').innerText);
      if (lang === 'en') {
        assert.ok(/Climate resilience/i.test(txt) && !/Khả năng chống chịu khí hậu/.test(txt), tag + ': đã dịch');
        assert.ok(txt.includes('0.0576') && !txt.includes('0,0576'), tag + ': bản EN dùng dấu chấm thập phân');
      } else {
        assert.ok(txt.includes('0,0576') && !txt.includes('0.0576'), tag + ': bản VI dùng dấu phẩy thập phân');
      }
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w, tag + ': không tràn ngang');
      assert.deepEqual(errs, [], tag + ': không lỗi JS');
      await p.close();
    }
  } finally { await b.close(); }
  console.log('✓ khi-hau-dau-tu đạt');
})().catch(e => { console.error(e); process.exit(1); });
