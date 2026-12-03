/* 03/12/2026: phòng luyện pitch (lab/pitch-goi-von.html) phát giọng thu thật, tiếng Việt và tiếng Anh, cho 40 câu hỏi của Hội đồng
 * và 10 lời phản ứng (tác giả thu theo docs/thu-am/thu-am-phong-pitch-vi.txt, -en.txt). Kiểm:
 * - D.GHI_AM.vi và .en có đủ mã 40 câu hỏi + 10 phản ứng, mỗi mã có tệp assets/audio/pitch/<lang>/<mã>.mp3 (mp3 nhẹ < 120 KB);
 * - vào hỏi đáp: phát lời phản ứng của người hỏi trước, rồi đến câu hỏi, lần lượt, không chồng; không gọi giọng máy;
 * - tệp tải hỏng: đọc bằng giọng máy câu đó, không lỗi JS; tắt giọng thì dừng ngay, câu sau không phát;
 * - bản tiếng Anh phát tệp en/; ?ghiam=0 thì dùng giọng máy (các ca giọng máy ở test/pitch-hoi-dong-phan-ung.test.js). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const D = require('../lab/pitch-goi-von-data.js');
const MA_PU = [];
D.PHAN_UNG.forEach(r => { if (r.loi.vi) MA_PU.push('R-' + r.tinHieu + '-' + r.ai); else Object.keys(r.loi).forEach(id => MA_PU.push('R-' + r.tinHieu + '-' + id)); });
const can = D.CAU_HOI.map(c => c.id).concat(MA_PU);
for (const L of ['vi', 'en']) {
  assert.equal(D.GHI_AM[L].length, 50, L + ': đủ 50 bản thu');
  assert.deepEqual(D.GHI_AM[L].slice().sort(), can.slice().sort(), L + ': mỗi câu hỏi và mỗi lời phản ứng có đúng một bản thu');
  for (const ma of D.GHI_AM[L]) {
    const f = path.join(ROOT, 'assets/audio/pitch', L, ma + '.mp3'); assert.ok(fs.existsSync(f), L + ': có tệp ' + ma + '.mp3');
    const b = fs.readFileSync(f); assert.ok(b.length > 4000 && b.length < 120000 && (b.subarray(0, 3).toString() === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)), L + '/' + ma + '.mp3 là mp3 nhẹ');
  }
}
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1077, 'sw.js ≥ v1077');

const { chromium } = require('playwright');
const MAY = () => { window.__may = []; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'vi-VN', name: 'VI' }], speak: u => { window.__may.push(u.text); setTimeout(() => u.onend && u.onend(), 30); }, cancel: () => {}, addEventListener: () => {} } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; this.onend = null; }; };
const LOA = () => {   // giả lập phát âm thanh: ghi đường dẫn, phát xong sau 120 ms; tệp hỏng thì báo lỗi
  window.__phat = []; window.__dang = 0; window.__chong = 0;
  HTMLMediaElement.prototype.play = function () { const a = this; window.__phat.push(a.getAttribute ? (a.src || '') : ''); window.__dang++; if (window.__dang > 1) window.__chong++;
    return fetch(a.src, { method: 'HEAD' }).then(r => { if (!r.ok) throw new Error('404'); a.__t = setTimeout(() => { window.__dang--; a.dispatchEvent(new Event('ended')); }, 120); })
      .catch(e => { window.__dang--; setTimeout(() => a.dispatchEvent(new Event('error')), 0); throw e; }); };
  HTMLMediaElement.prototype.pause = function () { if (this.__t) { clearTimeout(this.__t); this.__t = 0; window.__dang = Math.max(0, window.__dang - 1); } };
};
(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const mo = async (hong, lang = 'vi') => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await ctx.addInitScript(MAY); await ctx.addInitScript(LOA);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    if (hong) await p.route(/assets\/audio\/pitch\/vi\/.*\.mp3/, r => r.fulfill({ status: 404, body: '' }));
    await p.goto(BASE + '/lab/pitch-goi-von.html?ma=GT1&3d=0', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__pitchTest);
    await p.fill('#ten-doi', 'Team Sen'); await p.click('#nut-bat-dau'); await p.evaluate(() => __pitchTest.tua(400)); await p.click('#nut-ket-thuc');
    await p.waitForFunction(() => __pitchTest.trangThai().phase === 'hoi-dap' && document.getElementById('cau').textContent);
    return { ctx, p };
  };
  { const { ctx, p } = await mo(false);
    const c0 = await p.evaluate(() => { const s = __pitchTest.trangThai(); return s.cau[0]; });
    await p.waitForFunction(() => __pitchTest.giong().hang === 0 && __pitchTest.giong().daPhat.length >= 2, null, { timeout: 8000 });
    const g = await p.evaluate(() => Object.assign(__pitchTest.giong(), { phat: window.__phat, may: window.__may, chong: window.__chong }));
    const ng = (D.CAU_HOI.find(x => x.id === c0) || {}).hoi;
    ok(g.ghiAm && g.bat, 'tiếng Việt có giọng thu thật, bật sẵn trên màn rộng');
    ok(g.daPhat[0] === 'R-bat-dau-cau-' + ng && g.daPhat[1] === c0, 'phát lời mở của người hỏi rồi đến câu hỏi (' + g.daPhat.slice(0, 2).join(' → ') + ')');
    ok(g.phat.length >= 2 && g.phat.every(u => /\/assets\/audio\/pitch\/vi\/[A-Za-z0-9-]+\.mp3$/.test(u)), 'đúng đường dẫn tệp thu');
    ok(g.chong === 0, 'các câu phát lần lượt, không chồng lên nhau');
    ok(g.may.length === 0, 'không dùng giọng máy khi đã có bản thu');
    // câu tiếp theo cũng phát bản thu; tắt giọng thì dừng, câu sau không phát
    await p.click('#nut-cau-tiep'); await p.waitForTimeout(80);
    await p.click('#nut-giong'); const n = await p.evaluate(() => window.__phat.length); await p.waitForTimeout(500);
    const sau = await p.evaluate(() => ({ n: window.__phat.length, dang: window.__dang, bat: __pitchTest.giong().bat }));
    ok(!sau.bat && sau.n === n && sau.dang === 0, 'tắt giọng: dừng ngay, không phát tiếp');
    await p.click('#nut-cau-tiep'); await p.waitForTimeout(300);
    ok(await p.evaluate(n2 => window.__phat.length === n2, n), 'đã tắt thì câu sau không phát');
    await ctx.close(); }
  { const { ctx, p } = await mo(true);
    await p.waitForFunction(() => window.__may.length >= 2, null, { timeout: 8000 }).catch(() => {});
    const g = await p.evaluate(() => Object.assign(__pitchTest.giong(), { may: window.__may }));
    const cau = await p.textContent('#cau');
    ok(g.ghiAmHong >= 2 && g.may.includes(cau), 'tệp thu hỏng: đọc câu đó bằng giọng máy (' + g.ghiAmHong + ' tệp hỏng)');
    await ctx.close(); }
  { const { ctx, p } = await mo(false, 'en');
    const c0 = await p.evaluate(() => __pitchTest.trangThai().cau[0]);
    await p.waitForFunction(() => __pitchTest.giong().hang === 0 && __pitchTest.giong().daPhat.length >= 2, null, { timeout: 8000 });
    const g = await p.evaluate(() => Object.assign(__pitchTest.giong(), { phat: window.__phat, may: window.__may }));
    ok(g.ghiAm && g.daPhat[1] === c0 && g.phat.slice(0, 2).every(u => /\/assets\/audio\/pitch\/en\//.test(u)) && g.may.length === 0, 'tiếng Anh: phát bản thu tiếng Anh (' + g.daPhat.slice(0, 2).join(' → ') + ')');
    await ctx.close(); }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('pitch-giong-thu: ' + fails + ' lỗi'); process.exit(1); }
  console.log('pitch-giong-thu: đạt');
})().catch(e => { console.error(e); process.exit(1); });
