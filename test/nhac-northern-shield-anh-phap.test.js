// 30/11/2026: thêm bản Anh – Pháp của «BizOnland · The Northern Shield» (4:37) vào Kho Âm nhạc, chung nhóm
// «Ngọn hải đăng soi đường» với bản tiếng Việt 4:23. Bản gốc 192 kbps để nút tải về; bản nghe trên web nén 128 kbps (-v2).
// Có lời bài hát song ngữ Anh – Pháp hiện theo đoạn.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(R(f), 'utf8'), size = f => fs.statSync(R(f)).size;
const ID = 'bizonland-northern-shield-anh-phap', GOC = 'assets/audio/' + ID + '.mp3', NHE = 'assets/audio/' + ID + '-v2.mp3';
assert.ok(fs.existsSync(R(GOC)) && fs.existsSync(R(NHE)), 'có bản gốc và bản nhẹ');
assert.ok(size(NHE) < size(GOC) * 0.8 && size(NHE) > size(GOC) * 0.5, 'bản nhẹ nhỏ hơn bản gốc 20–50 %');
for (const f of [GOC, NHE]) { const b = fs.readFileSync(R(f)).subarray(0, 3).toString('latin1'); assert.equal(b, 'ID3', 'MP3 hợp lệ ' + f); }
assert.ok(fs.existsSync(R('assets/audio/bizonland-the-northern-shield.mp3')), 'bản tiếng Việt cũ vẫn giữ nguyên tệp');
global.window = {}; require(R('js/music-data.js')); require(R('js/music-lyrics.js'));
const g = window.BZ_MUSIC.groups.find(x => x[3].some(t => t[2] === ID));
assert.ok(g, 'có trong Kho Âm nhạc'); assert.match(g[0], /Northern Shield/); assert.ok(g[3].some(t => t[2] === 'bizonland-the-northern-shield'), 'cùng nhóm với bản tiếng Việt');
const t = g[3].find(x => x[2] === ID); assert.equal(t[0], "BizOnland'The Northern Shield ⭐"); assert.equal(t[3], t[0]); assert.match(t[1], /Anh – Pháp.*4:37/); assert.match(t[4], /English–French/);
const L = window.BZ_LYRICS[ID]; assert.ok(Array.isArray(L) && L.length > 60, 'có lời bài hát');
assert.ok(L.includes('De Bến Phù Sa vers les terres du Nord,') && L.includes('I STAND AS YOUR SHIELD BENEATH THE NORTHERN SKY!'), 'lời có đoạn Pháp và điệp khúc Anh');
for (const p of ['js/am-nhac-clay.js', 'js/thu-vien-clay.js']) assert.ok(read(p).includes("'" + ID + "'"), p + ': phát bản nhẹ');
assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(read('sw.js')) || [])[1] >= 1038, 'sw.js ≥ v1038');

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem('bizon-lang', 'vi'));
    await p.route(/\.mp3(\?|$)/, r => r.abort());
    await p.goto(BASE + '/am-nhac.html', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(800);
    const gi = await p.evaluate(id => window.BZ_MUSIC.groups.findIndex(g => g[3].some(t => t[2] === id)), ID);
    await p.click('button[data-gi="' + gi + '"]'); await p.waitForTimeout(400);
    const q = await p.evaluate(id => { const b = document.querySelector('#am-queue button[data-qf="' + id + '"]'); return b ? b.innerText : ''; }, ID);
    assert.match(q, /BizOnland'The Northern Shield/, 'đặt đĩa «Ngọn hải đăng» thì hàng chờ có bản Anh – Pháp');
    await p.click('#am-queue button[data-qf="' + ID + '"]'); await p.waitForTimeout(400);
    assert.match(await p.evaluate(() => document.getElementById('am-title').textContent), /BizOnland'The Northern Shield/, 'bấm bài thì bàn xoay hiện đúng tên bài');
    assert.ok(await p.evaluate(() => (document.getElementById('am-dl').getAttribute('href') || '').endsWith('bizonland-northern-shield-anh-phap.mp3')), 'nút tải trỏ bản gốc');
    assert.equal(await p.evaluate(() => !document.getElementById('am-lyr').hidden), true, 'có nút «Lời bài hát»');
    await p.click('#am-lyr'); await p.waitForTimeout(300);
    assert.ok(await p.evaluate(() => /De Bến Phù Sa vers les terres du Nord/.test(document.getElementById('am-lyrics').innerText)), 'mở được lời Anh – Pháp');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'không tràn ngang');
    assert.deepEqual(errs, [], 'không lỗi JS');
    console.log('nhac-northern-shield-anh-phap: đạt');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
