// 30/11/2026: thêm bài mới «The Symphony of Decisions» (BizOn Land Anthem, 4:03) vào máy hát Bến BizOn 3D (nhóm «Có lời»)
// và Kho Âm nhạc (máy hát chỉ phát ca khúc có trong Kho). Bản gốc 192 kbps để tải về; bản nghe trên web nén 128 kbps (-v2).
// Cùng ngày: MV 3D Việt – Anh trên YouTube (DHpSuNHmZEM) ở Kho âm nhạc (nút phát, chỉ tải YouTube khi bấm) và Thư viện Sáng tạo;
// lời bài hát Việt – Anh; thông báo động «Bài hát mới» trên trang chủ (30/11/2026 – 31/01/2027, cột sóng nhạc nhảy, tắt khi giảm chuyển động).
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const ROOT = path.join(__dirname, '..'), R = f => path.join(ROOT, f), read = f => fs.readFileSync(R(f), 'utf8'), size = f => fs.statSync(R(f)).size;
const ID = 'symphony-of-decisions', GOC = 'assets/audio/' + ID + '.mp3', NHE = 'assets/audio/' + ID + '-v2.mp3';

(async () => {
  assert.ok(fs.existsSync(R(GOC)) && fs.existsSync(R(NHE)), 'có bản gốc và bản nhẹ');
  assert.ok(size(NHE) < size(GOC) * 0.8 && size(NHE) > size(GOC) * 0.5, 'bản nhẹ nhỏ hơn bản gốc 20–50 %');
  for (const f of [GOC, NHE]) assert.equal(fs.readFileSync(R(f)).subarray(0, 3).toString('latin1'), 'ID3', 'MP3 hợp lệ ' + f);
  const { BAI } = await import(R('js/ben-bizon-may-hat.js'));
  const b = BAI.find(x => x.f === ID + '-v2.mp3');
  assert.ok(b && b.nhom === 'loi' && b.ten.vi === 'The Symphony of Decisions' && /BizOn Land/.test(b.mo.vi) && /BizOn Land/.test(b.mo.en), 'máy hát Bến BizOn 3D có bài, nhóm «Có lời», có mô tả VI/EN');
  global.window = {}; require(R('js/music-data.js'));
  const g = window.BZ_MUSIC.groups.find(x => x[3].some(t => t[2] === ID));
  assert.ok(g && /Symphony of Decisions/.test(g[0]) && fs.existsSync(R('assets/' + g[1])), 'có trong Kho Âm nhạc, ảnh bìa có thật');
  for (const p of ['js/am-nhac-clay.js', 'js/thu-vien-clay.js']) assert.ok(read(p).includes("'" + ID + "'"), p + ': phát bản nhẹ');
  assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(read('sw.js')) || [])[1] >= 1040, 'sw.js ≥ v1040');
  const am = read('am-nhac.html');
  assert.ok(am.includes('id="symphony-of-decisions"') && am.includes('data-yt="DHpSuNHmZEM"') && am.includes("assets/video/mv-symphony-of-decisions-poster.webp"), 'Kho âm nhạc có mục MV, nút phát YouTube DHpSuNHmZEM');
  assert.equal(fs.readFileSync(R('assets/video/mv-symphony-of-decisions-poster.webp')).subarray(8, 12).toString('latin1'), 'WEBP', 'ảnh bìa MV là WebP');
  assert.ok(size('assets/video/mv-symphony-of-decisions-poster.webp') < 150 * 1024, 'ảnh bìa MV nhẹ (< 150 KB)');
  assert.equal((read('js/thu-vien-clay.js').match(/'DHpSuNHmZEM','mv-symphony-of-decisions-poster\.webp'/g) || []).length, 2, 'Thư viện Sáng tạo có MV, cả VI và EN');
  global.window = global.window || {}; require(R('js/music-lyrics.js'));
  const Ly = window.BZ_LYRICS[ID];
  assert.ok(Array.isArray(Ly) && Ly.includes('Học kinh doanh là chơi thật') && Ly.includes('A diploma is just paper, darling.') && Ly.includes('[Breaking news]') && Ly.every(x => !/[<>]/.test(x)), 'có lời bài hát Việt – Anh, có nhãn đoạn, không lẫn thẻ HTML');
  const home = read('index.html');
  assert.equal(home, read('academia3d-v2.html'), 'index.html trùng từng byte academia3d-v2.html');
  const pill = (home.match(/<a class="hp-news hp-song hp-le"[^>]*>/) || [''])[0];
  assert.ok(/id="hp-song-symphony"/.test(pill) && /href="am-nhac\.html#symphony-of-decisions"/.test(pill) && /\bhidden\b/.test(pill) && /data-tu="2026-12-01"/.test(pill) && /data-den="2027-01-31"/.test(pill), 'trang chủ có thông báo «Bài hát mới», ẩn sẵn, có khoảng ngày, dẫn tới mục MV');
  assert.match(home, /@media \(prefers-reduced-motion:reduce\)\{\.hp-eq i,\.hp-news\.hp-song\{animation:none\}/, 'giảm chuyển động thì tắt hiệu ứng');

  const br = await chromium.launch();
  try {
    const p = await br.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem('bizon-lang', 'vi'));
    await p.route(/\.mp3(\?|$)/, r => r.abort());
    await p.goto(BASE + '/am-nhac.html', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(800);
    assert.ok(await p.evaluate(() => document.body.innerText.includes('The Symphony of Decisions')), 'Kho Âm nhạc hiện tên bài');
    assert.ok(await p.evaluate(() => { const b = document.querySelector('button[data-yt="DHpSuNHmZEM"]'); return !!b && b.getBoundingClientRect().height >= 44 && !document.querySelector('iframe[src*="DHpSuNHmZEM"]'); }), 'nút phát MV có mặt, chưa tải YouTube trước khi bấm');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'không tràn ngang');
    assert.deepEqual(errs, [], 'không lỗi JS');
    for (const [ngay, hien, rm] of [['2026-12-05T09:00:00', true, false], ['2026-11-30T09:00:00', false, false], ['2027-02-01T09:00:00', false, false], ['2026-12-05T09:00:00', true, true]]) {
      const c = await br.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: rm ? 'reduce' : 'no-preference' });
      const q = await c.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
      await q.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })); await q.route(/\.(mp3|mp4)(\?|$)/, r => r.abort());
      await q.clock.setFixedTime(new Date(ngay));
      await q.addInitScript(() => localStorage.setItem('bizon-lang', 'vi'));
      await q.goto(BASE + '/index.html', { waitUntil: 'load', timeout: 60000 }); await q.waitForTimeout(500);
      const st = await q.evaluate(() => { const a = document.getElementById('hp-song-symphony'); const r = a && a.getBoundingClientRect(); return { vis: !!a && !a.hidden && r.height > 0, h: r ? r.height : 0, anim: a ? getComputedStyle(a.querySelector('.hp-eq i')).animationName : '', sw: document.documentElement.scrollWidth, umk: [...document.querySelectorAll('.hp-hero .hp-news')].filter(x => !x.hidden && x.getBoundingClientRect().height > 0).length }; });
      assert.equal(st.vis, hien, ngay + ': thông báo bài hát mới ' + (hien ? 'hiện' : 'ẩn'));
      if (hien) { assert.ok(st.h >= 44, 'thông báo cao ≥ 44 px'); assert.equal(st.anim, rm ? 'none' : 'hpEq', rm ? 'giảm chuyển động: cột sóng đứng yên' : 'cột sóng nhạc nhảy'); assert.ok(st.umk <= 1, 'trang chủ hiện tối đa 1 viên tin (đặc tả 017): ' + st.umk); }
      assert.ok(st.sw <= 360, ngay + ': trang chủ 360 px không tràn ngang');
      assert.deepEqual(e2, [], ngay + ': trang chủ không lỗi JS');
      await c.close();
    }
    console.log('nhac-symphony-of-decisions: đạt');
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exit(1); });
