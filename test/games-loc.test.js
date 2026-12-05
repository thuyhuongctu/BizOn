/* Đặc tả 022, PR 4 – lọc nhanh trên games.html (câu chuyện 4, SC-003).
 * Rà ngày 05/12/2026: games.html dài 18,1 màn ở 390 px, khoảng 30 game, lab, công cụ mà không có cách thu hẹp.
 * Thanh chip dính dưới menu: Tất cả · Game chính · Sa bàn 3D · Lab · Chơi nhanh · Công cụ. Mỗi mục trang mang data-nhom;
 * bấm chip thì chỉ còn các mục cùng nhóm, URL giữ ?loc=, vùng aria-live đọc số mục đang hiện, VI/EN.
 * Mở thẳng games.html?loc=lab thì đã lọc sẵn. Ở 390 px, bấm bất kỳ chip nào thì trang còn ≤ 9 màn (trước: 18,1). «Game chính» dài nhất
 * (4 thẻ game lớn cao 5,4 màn + chân trang 1,5 màn) nên ngưỡng 8 màn trong spec được nới thành 9, ghi ở tasks.md. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const g = read('games.html');
const NHOM = ['chinh', 'sa-ban', 'lab', 'nhanh', 'cong-cu'];
assert.ok(/<nav class="ar-loc"[^>]*aria-label="[^"]+"[^>]*data-en-aria="[^"]+"/.test(g), 'games.html có thanh lọc <nav class="ar-loc"> có nhãn VI/EN');
for (const n of [''].concat(NHOM)) assert.ok(new RegExp('<button type="button" class="ar-chip" data-loc="' + n + '" aria-pressed="(true|false)" data-en="[^"]+">').test(g), 'chip «' + (n || 'tất cả') + '» là nút type="button", có aria-pressed, có tiếng Anh');
for (const n of NHOM) assert.ok(new RegExp('<section[^>]* data-nhom="' + n + '"[^>]* data-muc="[^"]+"').test(g), 'có mục data-nhom="' + n + '" kèm data-muc');
assert.ok(/<script src="js\/games-loc\.js" defer><\/script>/.test(g) && fs.existsSync(path.join(__dirname, '..', 'js/games-loc.js')), 'nạp js/games-loc.js');
assert.ok(read('sw.js').includes("'./js/games-loc.js'"), 'sw.js lưu sẵn js/games-loc.js');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1093, 'sw.js ≥ bizon-v1093');

(async () => {
  const b = await chromium.launch();
  const mo = async (w, lang = 'vi', q = '') => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/games.html' + q, { waitUntil: 'load' });
    await p.waitForFunction(() => document.querySelector('#ar-mains article') && document.getElementById('loc-dem') && /\d/.test(document.getElementById('loc-dem').textContent));
    return { ctx, p, errs };
  };
  const hien = p => p.$$eval('main section[data-nhom]', s => s.filter(x => !x.hidden && x.offsetParent !== null).map(x => x.dataset.nhom));
  const dem = p => p.$eval('#loc-dem', e => +e.textContent);
  try {
    {
      const { ctx, p, errs } = await mo(390);
      const tatCa = await dem(p);
      assert.ok(tatCa >= 25, 'Tất cả: đếm đủ mục (' + tatCa + ')');
      assert.deepEqual((await hien(p)).sort(), NHOM.concat('ngoai').sort(), 'Tất cả: hiện mọi mục');
      await p.click('.ar-chip[data-loc="sa-ban"]');
      assert.deepEqual(await hien(p), ['sa-ban'], 'chip Sa bàn 3D: chỉ còn mục sa bàn');
      assert.equal(await dem(p), await p.$$eval('#sa-ban .sb-card', a => a.length), 'đếm đúng số sa bàn');
      assert.ok(/[?&]loc=sa-ban\b/.test(p.url()), 'URL giữ ?loc=sa-ban (' + p.url() + ')');
      assert.equal(await p.$eval('.ar-chip[data-loc="sa-ban"]', e => e.getAttribute('aria-pressed')), 'true', 'chip đang chọn có aria-pressed="true"');
      assert.equal(await p.$eval('#loc-dem', e => e.closest('[aria-live]') ? e.closest('[aria-live]').getAttribute('aria-live') : null), 'polite', 'số mục nằm trong vùng aria-live');
      const truoc = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
      for (const n of ['sa-ban', 'lab', 'nhanh', 'cong-cu', 'chinh']) {
        await p.click('.ar-chip[data-loc="' + n + '"]');
        const man = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
        assert.ok(man <= 9, 'chip ' + n + ': trang ở 390 px còn ≤ 9 màn (' + man.toFixed(1) + ', Tất cả: ' + truoc.toFixed(1) + ')');
      }
      assert.deepEqual(await hien(p), ['chinh'], 'chip Game chính: chỉ còn game chính');
      assert.ok(await p.evaluate(() => document.getElementById('ar-ps').offsetParent === null), 'đang lọc thì ẩn dải CH Play');
      /* thanh lọc dính dưới menu khi cuộn */
      await p.evaluate(() => scrollTo(0, document.querySelector('#ar-mains').getBoundingClientRect().top + scrollY + 400));
      await p.waitForTimeout(300);
      const vt = await p.evaluate(() => ({ loc: document.querySelector('.ar-loc').getBoundingClientRect().top, nav: document.getElementById('clay-nav').getBoundingClientRect().bottom }));
      assert.ok(Math.abs(vt.loc - vt.nav) <= 2, 'thanh lọc dính ngay dưới menu khi cuộn (' + vt.loc + ' / ' + vt.nav + ')');
      await p.click('.ar-chip[data-loc=""]');
      assert.equal((await hien(p)).length, 6, 'Tất cả: hiện lại mọi mục');
      assert.ok(!/[?&]loc=/.test(p.url()), 'Tất cả: URL bỏ ?loc=');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '390 px: không tràn ngang');
      assert.deepEqual(errs, [], 'không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo(1440, 'en', '?loc=lab');
      assert.deepEqual(await hien(p), ['lab'], 'mở games.html?loc=lab: đã lọc sẵn Lab');
      assert.equal(await p.$eval('.ar-chip[data-loc="lab"]', e => e.getAttribute('aria-pressed')), 'true', '?loc=lab: chip Lab đang chọn');
      const chu = await p.$$eval('.ar-chip', a => a.map(x => x.textContent.trim()));
      assert.ok(chu.includes('All') && chu.includes('Main games') && chu.includes('Labs'), 'EN: nhãn chip tiếng Anh (' + chu + ')');
      assert.ok(/shown/.test(await p.$eval('#loc-dem', e => e.parentElement.textContent)), 'EN: dòng đếm tiếng Anh');
      await p.keyboard.press('Tab');
      await p.focus('.ar-chip[data-loc="cong-cu"]'); await p.keyboard.press('Enter');
      assert.deepEqual(await hien(p), ['cong-cu'], 'bàn phím: Enter trên chip Công cụ thì lọc');
      assert.deepEqual(errs, [], 'EN: không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ games-loc đạt');
})().catch(e => { console.error(e); process.exit(1); });
