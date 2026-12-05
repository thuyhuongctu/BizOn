/* 05/12/2026 (chị giao: «đưa video pitching vào các nội dung có liên quan»).
 * Hoạt cảnh «Một vòng pitch mẫu» (assets/video/hoat-canh-pitch-{vi,en}-720p.mp4) trước chỉ có ở am-nhac.html và lab/pitch-goi-von.html.
 *  - lop-hoc.html: kịch bản «Đại hội Cổ đông & Pitch xin vốn» nhúng video (preload="none", có ảnh bìa, phụ đề); bản EN dùng video EN;
 *  - games.html (mục công cụ, cạnh Phòng luyện pitch) và bang-chung.html (khoảnh khắc «buổi pitch» ở mục 2a) có liên kết tới video;
 *  - lab/pitch-goi-von.html#hoat-canh tự mở khung video. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => path.join(__dirname, '..', f);
const read = f => fs.readFileSync(R(f), 'utf8');

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('js/lop-hoc-data.js'), ctx); vm.runInContext(read('js/lop-hoc-data-en.js'), ctx);
for (const l of ['vi', 'en']) {
  const d = ctx.window.BZ_LOP && ctx.window.BZ_LOP[l];
  assert.ok(d && d.sec, 'lop-hoc-data ' + l + ' có danh sách mục');
  const s = d.sec.find(x => /Đại hội Cổ đông|Shareholders/.test(x.h));
  assert.ok(s && s.video, l + ': mục Đại hội Cổ đông có video');
  assert.equal(s.video.src, 'assets/video/hoat-canh-pitch-' + l + '-720p.mp4', l + ': đúng bản video theo ngôn ngữ');
  for (const k of ['src', 'poster', 'vtt']) assert.ok(fs.existsSync(R(s.video[k])), l + ': tệp ' + s.video[k] + ' có thật');
  assert.ok(s.video.cap && s.video.link && s.video.link[1] === 'lab/pitch-goi-von.html', l + ': có chú thích và nút vào phòng luyện pitch');
}
assert.ok(/<a href="lab\/pitch-goi-von\.html#hoat-canh"[^>]*data-en="[^"]+"/.test(read('games.html')), 'games.html: liên kết pitch mẫu (VI/EN)');
const bc = read('bang-chung.html'), ml = (bc.match(/<section class="bc-sec" id="mot-lop"[\s\S]*?<\/section>/) || [''])[0];
assert.ok(/<a class="ml-xem" href="lab\/pitch-goi-von\.html#hoat-canh"/.test(ml), 'bang-chung mục 2a: liên kết xem hoạt cảnh pitch');
assert.ok(/mô phỏng/.test(ml.match(/<a class="ml-xem"[^>]*>([^<]*)</)[1]), 'bang-chung: ghi rõ đây là hoạt cảnh mô phỏng, không phải quay lớp thật');
assert.ok(+((read('sw.js').match(/bizon-v(\d+)/) || [])[1]) >= 1101, 'sw.js nâng CACHE (≥ v1101)');

(async () => {
  const b = await chromium.launch();
  const mo = async (trang, lang, w = 1280) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.mp4(\?|$)/, r => r.abort());
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/' + trang, { waitUntil: 'load' }); await p.waitForTimeout(700);
    return { c, p, errs };
  };
  try {
    for (const [lang, w] of [['vi', 1280], ['en', 390]]) {
      const { c, p, errs } = await mo('lop-hoc.html', lang, w);
      const r = await p.evaluate(() => { const v = document.querySelector('#lop-sections video'); if (!v) return null; return { src: v.querySelector('source').getAttribute('src'), pre: v.getAttribute('preload'), poster: v.getAttribute('poster'), track: !!v.querySelector('track'), rong: v.getBoundingClientRect().width, tran: document.documentElement.scrollWidth > innerWidth, bai: v.closest('article').querySelector('h2').textContent }; });
      assert.ok(r, lang + ': lop-hoc.html hiện video');
      assert.ok(/Đại hội Cổ đông|Shareholders/.test(r.bai), lang + ': video nằm trong mục Đại hội Cổ đông');
      assert.ok(r.src.includes('-' + lang + '-720p.mp4') && r.pre === 'none' && /poster\.webp$/.test(r.poster) && r.track, lang + ': đúng bản, chỉ tải khi bấm, có ảnh bìa và phụ đề');
      assert.ok(r.rong > 200 && !r.tran, lang + ' ' + w + ' px: video co theo khung, không tràn ngang');
      assert.deepEqual(errs, [], lang + ': không lỗi JS');
      await c.close();
    }
    {
      const { c, p, errs } = await mo('lab/pitch-goi-von.html#hoat-canh', 'vi');
      assert.ok(await p.$eval('#hoat-canh', d => d.open), 'pitch-goi-von.html#hoat-canh: khung video tự mở');
      assert.deepEqual(errs, [], 'pitch-goi-von: không lỗi JS');
      await c.close();
    }
  } finally { await b.close(); }
  console.log('✓ video-pitch-lien-quan đạt');
})().catch(e => { console.error(e); process.exit(1); });
