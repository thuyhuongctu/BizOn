/* Đặc tả 019 (03/12/2026): hoạt cảnh 3D «Một vòng pitch mẫu» kiểu MV «The Symphony of Decisions».
 * - hai bản VI/EN: 720p cho trang (1080p chỉ để đăng YouTube, không triển khai), 80–100 giây, có tiếng, ảnh bìa, phụ đề VI và EN;
 * - phòng luyện pitch có mục «Xem hoạt cảnh mẫu»: video tải khi bấm phát, đổi bản theo ngôn ngữ trang;
 * - Kho âm nhạc có mục hoạt cảnh cạnh MV «The Symphony of Decisions»;
 * - dựng từ Phòng Hội đồng 3D thật (lab/pitch-goi-von-3d.js có tùy chọn mayQuay chỉ dùng khi dựng). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), { spawnSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), co = f => fs.existsSync(path.join(ROOT, f));
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const probe = f => JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', path.join(ROOT, f)], { encoding: 'utf8' }).stdout);
for (const L of ['vi', 'en']) {
  const v = `assets/video/hoat-canh-pitch-${L}-720p.mp4`; assert.ok(co(v), 'có ' + v);
  const p = probe(v), d = +p.format.duration, vs = p.streams.find(s => s.codec_type === 'video');
  assert.ok(d >= 80 && d <= 100, v + ': dài 80–100 giây (' + d.toFixed(1) + ')');
  assert.ok(p.streams.some(s => s.codec_type === 'audio'), v + ': có tiếng');
  assert.ok(vs.width === 1280 && vs.height === 720, v + ': 1280×720');
  assert.ok(fs.statSync(path.join(ROOT, v)).size < 25e6, v + ': nhẹ hơn 25 MB');
  assert.ok(co(`assets/video/hoat-canh-pitch-${L}-poster.webp`), L + ': có ảnh bìa');
  for (const s of ['vi', 'en']) { const f = `assets/video/subs/hoat-canh-pitch-${L}.${s}.vtt`; assert.ok(co(f) && /^WEBVTT/.test(R(f)) && (R(f).match(/-->/g) || []).length >= 15, f + ': phụ đề đủ câu'); }
}
assert.ok(/Thầy Tu Phan: Nỗi đau khách hàng/.test(R('assets/video/subs/hoat-canh-pitch-vi.vi.vtt')), 'phụ đề VI có câu hỏi của thầy Tu Phan');
assert.ok(/Professor Tu Phan: The customer pain/.test(R('assets/video/subs/hoat-canh-pitch-en.en.vtt')), 'phụ đề EN có câu hỏi của thầy Tu Phan');
const khong = R('scripts/release/khong-deploy.txt').split('\n').map(x => x.trim());
assert.ok(khong.includes('assets/video/hoat-canh-pitch-vi.mp4') && khong.includes('assets/video/hoat-canh-pitch-en.mp4'), 'bản 1080p không triển khai');
assert.ok(!khong.some(x => /hoat-canh-pitch-(vi|en)-720p/.test(x)), 'bản 720p được triển khai');
assert.ok(co('scripts/video/dung-hoat-canh-pitch.mjs') && co('scripts/video/hoat-canh-pitch/canh.html'), 'có script và trang dựng hình');
assert.match(R('lab/pitch-goi-von-3d.js'), /if \(opts\.mayQuay\) opts\.mayQuay\(t, cam\); else/, 'phòng 3D có tùy chọn máy quay, mặc định giữ đung đưa cũ');
assert.ok(co('specs/019-hoat-canh-pitch/spec.md'), 'có đặc tả 019');
const am = R('am-nhac.html'); assert.ok(am.includes('id="hoat-canh-pitch"') && am.includes('assets/video/hoat-canh-pitch-vi-720p.mp4') && am.includes('href="assets/video/hoat-canh-pitch-en-720p.mp4"'), 'Kho âm nhạc có mục hoạt cảnh');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1078, 'sw.js ≥ v1078');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    const tai = []; p.on('request', r => { if (/hoat-canh-pitch.*\.mp4/.test(r.url())) tai.push(r.url()); });
    await p.goto(BASE + '/lab/pitch-goi-von.html', { waitUntil: 'load' }); await p.waitForTimeout(300);
    const vi = await p.evaluate(() => { const d = document.getElementById('hoat-canh'), v = document.getElementById('hc-video');
      return { tom: d.querySelector('summary').textContent, h: d.querySelector('summary').getBoundingClientRect().height, src: v.querySelector('source').getAttribute('src'), tr: v.querySelector('track').getAttribute('src'), poster: v.getAttribute('poster'), pre: v.preload }; });
    ok(/Xem hoạt cảnh mẫu/.test(vi.tom) && vi.h >= 44, w + ' px: mục «Xem hoạt cảnh mẫu», vùng bấm ≥ 44 px');
    ok(vi.src === '../assets/video/hoat-canh-pitch-vi-720p.mp4' && /hoat-canh-pitch-vi\.vi\.vtt$/.test(vi.tr) && /vi-poster\.webp$/.test(vi.poster) && vi.pre === 'none', w + ' px: bản tiếng Việt, phụ đề VI, ảnh bìa, chưa tải trước');
    await p.click('#hoat-canh summary'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const v = document.getElementById('hc-video').getBoundingClientRect(); return { w: v.width, sw: document.documentElement.scrollWidth - innerWidth }; });
    ok(r.w > 200 && r.sw <= 0, w + ' px: mở mục thì thấy video, không tràn ngang');
    ok(tai.length === 0, w + ' px: chưa bấm phát thì không tải video');
    await p.click('#nut-lang'); await p.waitForTimeout(300);
    const en = await p.evaluate(() => { const v = document.getElementById('hc-video'); return { tom: document.querySelector('#hoat-canh summary').textContent, src: v.querySelector('source').getAttribute('src'), tr: v.querySelector('track').getAttribute('src'), poster: v.getAttribute('poster') }; });
    ok(/Watch a sample/.test(en.tom) && en.src === '../assets/video/hoat-canh-pitch-en-720p.mp4' && /en\.en\.vtt$/.test(en.tr) && /en-poster\.webp$/.test(en.poster), w + ' px: đổi EN thì video, phụ đề, ảnh bìa đổi sang bản tiếng Anh');
    await ctx.close();
  }
  { const p = await b.newPage({ viewport: { width: 390, height: 860 } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/am-nhac.html', { waitUntil: 'load' }); await p.waitForTimeout(300);
    const a = await p.evaluate(() => { const s = document.getElementById('hoat-canh-pitch'), v = s && s.querySelector('video'); return s && { tr: v.querySelectorAll('track').length, w: v.getBoundingClientRect().width, sw: document.documentElement.scrollWidth - innerWidth }; });
    ok(a && a.tr === 2 && a.w > 300 && a.sw <= 0, 'Kho âm nhạc: video hoạt cảnh có phụ đề VI/EN, vừa màn 390 px');
    await p.close(); }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('hoat-canh-pitch: ' + fails + ' lỗi'); process.exit(1); }
  console.log('hoat-canh-pitch: đạt');
})().catch(e => { console.error(e); process.exit(1); });
