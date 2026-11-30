// 30/11/2026: thêm bài mới «The Symphony of Decisions» (BizOn Land Anthem, 4:03) vào máy hát Bến BizOn 3D (nhóm «Có lời»)
// và Kho Âm nhạc (máy hát chỉ phát ca khúc có trong Kho). Bản gốc 192 kbps để tải về; bản nghe trên web nén 128 kbps (-v2).
// Cùng ngày: MV 3D Việt – Anh trên YouTube (DHpSuNHmZEM) ở Kho âm nhạc (nút phát, chỉ tải YouTube khi bấm) và Thư viện Sáng tạo.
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
  assert.ok(b && b.nhom === 'loi' && b.ten.vi === 'The Symphony of Decisions' && /BizOn Land Anthem/.test(b.mo.vi) && /BizOn Land Anthem/.test(b.mo.en), 'máy hát Bến BizOn 3D có bài, nhóm «Có lời», có mô tả VI/EN');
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
    console.log('nhac-symphony-of-decisions: đạt');
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exit(1); });
